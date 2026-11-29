import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { createTriadForms } from "./geometry.js";
import { createTriadMaterials } from "./materials.js";

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, value) => {
  const t = clamp((value - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

const cameraStops=[
{x:.15,y:.05,z:9.8,lookX:.18,lookY:.02,scale:.88,rotation:-.10,tilt:.04},
{x:-.85,y:.34,z:7.2,lookX:-.45,lookY:.16,scale:1.22,rotation:.52,tilt:-.18},
{x:.92,y:-.32,z:6.6,lookX:.38,lookY:-.08,scale:1.28,rotation:1.78,tilt:.22},
{x:.12,y:.72,z:7,lookX:.10,lookY:.28,scale:1.30,rotation:3.10,tilt:-.24},
{x:.28,y:.02,z:10.4,lookX:.12,lookY:.02,scale:.98,rotation:Math.PI*2,tilt:0}
];
const formStops=[
[[-.35,.04,.32],[.28,-.08,-.16],[.02,.12,.42]],
[[-1.12,.02,.82],[.52,-.18,-.42],[1.02,-.18,.18]],
[[-.94,.04,.18],[.98,-.04,.88],[.18,-.08,-.58]],
[[-.68,.12,-.28],[.22,-.22,-.62],[1.02,.48,.92]],
[[-.35,.04,.32],[.28,-.08,-.16],[.02,.12,.42]]
];
const formRotations=[
[[.08,.18,-.18],[-.32,.82,.16],[.48,-.64,.54]],
[[.02,-.42,-.36],[.22,1.42,.62],[-.54,.22,1.18]],
[[.38,.48,-.82],[-.62,2.18,.28],[.92,-1.22,.42]],
[[-.22,1.14,.42],[.48,2.86,-.42],[.18,-2.04,1.42]],
[[.08,.18,-.18],[-.32,.82,.16],[.48,-.64,.54]]
];

export async function createExperience() {
  const canvas = document.getElementById("triadCanvas");
  const viewport = document.getElementById("sceneViewport");
  if (!canvas || !viewport || !window.WebGLRenderingContext) throw new Error("WebGL is unavailable");

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance"
  });
  let isMobile = window.matchMedia("(max-width: 700px)").matches;
  const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.15 : 1.5);
  renderer.setPixelRatio(dpr);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2("#090c08", 0.024);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = new RoomEnvironment();
  const envTexture = pmrem.fromScene(environment, 0.04).texture;
  scene.environment = envTexture;
  environment.dispose();
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 70);
  camera.position.set(0.15, 0.02, 9.6);

  scene.add(new THREE.HemisphereLight("#dcebd1", "#141a11", 1.05));

  const key = new THREE.PointLight("#efffe0", 31, 18);
  key.position.set(1.8, 3.2, 5.5);
  scene.add(key);
  const rim = new THREE.PointLight("#c7f58b", 18, 16);
  rim.position.set(-4.2, 1.4, -2.7);
  scene.add(rim);
  const fill = new THREE.PointLight("#dbe7d3", 9, 18);
  fill.position.set(4.3, -2.8, 3.2);
  scene.add(fill);
  const lowAccent = new THREE.PointLight("#8fae68", 8, 12);
  lowAccent.position.set(-1.2, -3.3, 1.5);
  scene.add(lowAccent);

  const focusLights = [
    new THREE.PointLight("#d8f6ac", 4, 8),
    new THREE.PointLight("#e6f0df", 4, 8),
    new THREE.PointLight("#b8e68b", 4, 8)
  ];
  focusLights[0].position.set(-1.8, 1.8, 2.8);
  focusLights[1].position.set(1.6, 1.7, 2.6);
  focusLights[2].position.set(0.1, -2.0, 2.8);
  focusLights.forEach((light) => scene.add(light));

  const storyRig = new THREE.Group();
  const pointerRig = new THREE.Group();
  const introRig = new THREE.Group();
  const sculpture = new THREE.Group();
  storyRig.add(pointerRig);
  pointerRig.add(introRig);
  introRig.add(sculpture);
  introRig.scale.setScalar(0.82);
  introRig.position.y = 0.22;
  introRig.rotation.set(-0.12, -0.28, -0.06);
  scene.add(storyRig);

  const materials = createTriadMaterials();
  const forms = createTriadForms(THREE, materials);
  forms.forEach((form) => sculpture.add(form));
  storyRig.position.set(isMobile ? 0.08 : 1.58, isMobile ? -0.12 : 0.05, 0);
  sculpture.scale.setScalar(isMobile ? 0.62 : 0.92);

  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(2.65, 0.004, 6, 240),
    new THREE.MeshBasicMaterial({ color: "#b7d68b", transparent: true, opacity: 0.16 })
  );
  halo.rotation.set(1.18, 0.32, -0.4);
  halo.position.z = -1.25;
  sculpture.add(halo);

  const dustCount = isMobile ? 95 : 170;
  const dustPositions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i += 1) {
    dustPositions[i * 3] = (Math.random() - 0.5) * 12;
    dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 8;
    dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 5 - 2;
  }
  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
  const dustMaterial = new THREE.PointsMaterial({
    color: "#d9efb6",
    size: 0.018,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
    sizeAttenuation: true
  });
  const dust = new THREE.Points(dustGeometry, dustMaterial);
  scene.add(dust);

  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  let progress = 0;
  let active = true;
  let visible = true;
  let lastTime = 0;
  let frame = 0;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function setStoryProgress(value) {
    progress = clamp(value, 0, 1);
    const scaled = progress * 4;
    const index = Math.min(3, Math.floor(scaled));
    const t = smooth(0, 1, scaled - index);
    const from = cameraStops[index];
    const to = cameraStops[index + 1];
    camera.position.set(
      lerp(from.x, to.x, t),
      lerp(from.y, to.y, t),
      lerp(from.z, to.z, t)
    );
    camera.lookAt(lerp(from.lookX, to.lookX, t), lerp(from.lookY, to.lookY, t), 0);
    storyRig.rotation.y = lerp(from.rotation, to.rotation, t);
    storyRig.rotation.x = lerp(from.tilt, to.tilt, t);
    sculpture.scale.setScalar(lerp(from.scale, to.scale, t) * (isMobile ? 0.62 : 0.92));
    const narrativePosition = progress * 4;
    focusLights.forEach((light, lightIndex) => {
      const focus = clamp(1 - Math.abs(narrativePosition - (lightIndex + 1)), 0, 1);
      const unityLift = smooth(3.65, 4, narrativePosition) * 0.48;
      light.intensity = 4 + focus * 17 + unityLift * 9;
    });
    key.position.x = lerp(2.2, -1.8, progress);
    rim.position.x = lerp(-4.2, 3.2, progress);

    forms.forEach((form, formIndex) => {
      const a = formStops[index][formIndex];
      const b = formStops[index + 1][formIndex];
      form.position.set(lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t));
      const ra=formRotations[index][formIndex], rb=formRotations[index+1][formIndex];
      form.rotation.set(lerp(ra[0],rb[0],t),lerp(ra[1],rb[1],t),lerp(ra[2],rb[2],t));
    });
  }

  function resize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.matchMedia("(max-width: 700px)").matches ? 1.15 : 1.5));
    camera.aspect = width / height;
    camera.fov = width < 700 ? 43 : 34;
    camera.updateProjectionMatrix();
    isMobile = width < 700;
    storyRig.position.x = isMobile ? 0.08 : 1.58;
    setStoryProgress(progress);
  }

  function tick(time) {
    if (!active || !visible || document.hidden) {
      frame = 0;
      return;
    }
    const delta = Math.min((time - (lastTime || time)) / 1000, 0.05);
    lastTime = time;
    pointer.x += (pointer.targetX - pointer.x) * Math.min(1, delta * 5.5);
    pointer.y += (pointer.targetY - pointer.y) * Math.min(1, delta * 5.5);
    pointerRig.rotation.y = pointer.x * 0.14;
    pointerRig.rotation.x = -pointer.y * 0.09;
    pointerRig.position.x = pointer.x * 0.14;
    pointerRig.position.y = pointer.y * 0.09 + Math.sin(time * 0.00042) * 0.035;
    halo.rotation.z += delta * 0.025;
    dust.rotation.y += delta * 0.006;
    dust.rotation.x = Math.sin(time * 0.00012) * 0.018;
    renderer.render(scene, camera);
    frame = requestAnimationFrame(tick);
  }

  function onVisibility() {
    if (document.hidden) {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
    } else if (visible && !reducedMotion && !frame) {
      frame = requestAnimationFrame(tick);
    }
  }

  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  const observer = new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
    if (!visible && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else if (visible && !reducedMotion && !frame && !document.hidden) {
      frame = requestAnimationFrame(tick);
    }
  }, { threshold: 0 });
  observer.observe(document.getElementById("experience"));

  resize();
  setStoryProgress(0);
  renderer.render(scene, camera);
  if (!reducedMotion) frame = requestAnimationFrame(tick);

  return {
    renderer,
    introRig,
    setStoryProgress,
    setPointer(x, y) {
      pointer.targetX = clamp(x, -1, 1);
      pointer.targetY = clamp(y, -1, 1);
    },
    destroy() {
      active = false;
      if (frame) cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      forms.forEach((form) => {
        form.geometry.dispose();
        form.material.dispose();
        form.children.forEach((child) => {
          child.geometry?.dispose();
          child.material?.dispose();
        });
      });
      materials.structure.dispose();
      materials.flow.dispose();
      materials.expression.dispose();
      halo.geometry.dispose();
      halo.material.dispose();
      dustGeometry.dispose();
      dustMaterial.dispose();
      envTexture.dispose();
      renderer.dispose();
    }
  };
}
