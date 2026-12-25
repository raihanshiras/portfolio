(function () {
  "use strict";

  const section = document.getElementById("technologyBlueprint");
  const board = document.getElementById("blueprintBoard");
  const canvas = document.getElementById("blueprintDepthCanvas");
  if (!section || !board || !canvas) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const compact = window.matchMedia("(max-width: 680px)");
  const CDN = "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
  let THREE = null;
  let renderer = null;
  let scene = null;
  let camera = null;
  let resizeObserver = null;
  let visibilityObserver = null;
  let initialized = false;
  let failed = false;
  let active = false;
  let raf = 0;
  let targetX = 0, targetY = 0, currentX = 0, currentY = 0;
  const cameraHome = { x: 0, y: 0, z: compact.matches ? 19 : 13.5 };

  function stopAnimation() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  function render() {
    if (renderer && active && !document.hidden) renderer.render(scene, camera);
  }

  function disposeScene() {
    if (!scene) return;
    scene.traverse((object) => {
      if (object.geometry) object.geometry.dispose();
      if (object.material) {
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => material.dispose());
      }
    });
  }

  function fallback() {
    failed = true;
    stopAnimation();
    canvas.hidden = true;
    canvas.classList.remove("is-ready");
    if (resizeObserver) resizeObserver.disconnect();
    disposeScene();
    if (renderer) {
      renderer.dispose();
      renderer = null;
    }
  }

  function resize() {
    if (!renderer || !camera) return;
    const rect = board.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    render();
  }

  function addFrame(x, y, width, height, color) {
    const geometry = new THREE.BoxGeometry(width, height, 0.34);
    const edges = new THREE.EdgesGeometry(geometry);
    const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({
      color: color, transparent: true, opacity: compact.matches ? 0.13 : 0.25
    }));
    line.position.set(x, y, 0);
    scene.add(line);

    const plate = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.97, height * 0.97, 0.22),
      new THREE.MeshBasicMaterial({
        color: color, transparent: true,
        opacity: compact.matches ? 0.008 : 0.018,
        depthWrite: false
      })
    );
    plate.position.set(x, y, -0.08);
    scene.add(plate);
  }

  function addRoute(points, color) {
    const curve = new THREE.CatmullRomCurve3(points.map((point) =>
      new THREE.Vector3(point[0], point[1], point[2])
    ));
    const geometry = new THREE.BufferGeometry().setFromPoints(curve.getPoints(40));
    scene.add(new THREE.Line(geometry, new THREE.LineBasicMaterial({
      color: color, transparent: true, opacity: 0.32
    })));
  }

  function addNode(x, y, color, radius) {
    const node = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 12, 10),
      new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.76 })
    );
    node.position.set(x, y, 0.18);
    scene.add(node);
  }

  function buildScene() {
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: false,
        powerPreference: "low-power",
        stencil: false,
        depth: true
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setClearColor(0x000000, 0);
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60);
      camera.position.set(cameraHome.x, cameraHome.y, cameraHome.z);
      camera.lookAt(0, 0, 0);
      scene.add(new THREE.AmbientLight(0x91adbd, 0.65));

      // Dimensional frames align with the four existing SVG/CSS system groups.
      if (compact.matches) {
        addFrame(0, 4.5, 5.15, 2.25, 0xc4a574);
        addFrame(0, 1.5, 5.15, 2.25, 0x90b5c5);
        addFrame(0, -1.5, 5.15, 2.25, 0xa6b99f);
        addFrame(0, -4.5, 5.15, 2.25, 0xb7a5cc);
        addRoute([[0, 4.4, 0.2], [0, 0, 0.1], [0, -4.4, 0.2]], 0xc2a574);
      } else {
        addFrame(-3.25, 1.72, 5.25, 2.65, 0xc4a574);
        addFrame(3.25, 1.72, 5.25, 2.65, 0x90b5c5);
        addFrame(-3.25, -1.72, 5.25, 2.65, 0xa6b99f);
        addFrame(3.25, -1.72, 5.25, 2.65, 0xb7a5cc);
        addRoute([[-3.2, 1.65, 0.2], [0, 0, 0.1], [3.2, 1.65, 0.2]], 0xc2a574);
        addRoute([[-3.2, -1.65, 0.2], [0, 0, 0.1], [3.2, -1.65, 0.2]], 0x91aebb);
      }
      // Fine connector geometry is intentionally subordinate to the SVG routes.
      addNode(0, 0, 0xc2a574, 0.06);
      addNode(compact.matches ? 0 : -3.2, compact.matches ? 4.4 : 1.65, 0xc4a574, 0.035);
      addNode(compact.matches ? 0 : 3.2, compact.matches ? 1.45 : 1.65, 0x90b5c5, 0.035);
      addNode(compact.matches ? 0 : -3.2, compact.matches ? -1.45 : -1.65, 0xa6b99f, 0.035);
      addNode(compact.matches ? 0 : 3.2, compact.matches ? -4.4 : -1.65, 0xb7a5cc, 0.035);

      if ("ResizeObserver" in window) {
        resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(board);
      } else {
        window.addEventListener("resize", resize, { passive: true });
      }
      resize();
      canvas.classList.add("is-ready");
      render();
    } catch (error) {
      fallback();
    }
  }

  function animateCamera() {
    if (!renderer || !active || document.hidden || reducedMotion.matches) {
      stopAnimation();
      return;
    }
    currentX += (targetX - currentX) * 0.055;
    currentY += (targetY - currentY) * 0.055;
    camera.position.x = currentX * 0.72;
    camera.position.y = -currentY * 0.48;
    camera.position.z = cameraHome.z - Math.min(0.16, Math.abs(currentX) * 0.035 + Math.abs(currentY) * 0.025);
    camera.lookAt(0, 0, 0);
    render();
    if (Math.abs(targetX - currentX) > 0.001 || Math.abs(targetY - currentY) > 0.001) {
      raf = requestAnimationFrame(animateCamera);
    } else {
      raf = 0;
    }
  }

  function onPointerMove(event) {
    if (!active || reducedMotion.matches || !finePointer.matches || !camera) return;
    const rect = board.getBoundingClientRect();
    targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    if (!raf) raf = requestAnimationFrame(animateCamera);
  }

  function onPointerLeave() {
    targetX = 0;
    targetY = 0;
    if (active && !reducedMotion.matches && camera && !raf) raf = requestAnimationFrame(animateCamera);
  }

  async function initialize() {
    if (initialized || failed) return;
    initialized = true;
    try {
      const module = await import(CDN);
      THREE = module;
      buildScene();
    } catch (error) {
      fallback();
    }
  }

  function activate() {
    active = true;
    if (!initialized) initialize();
    else render();
  }

  function deactivate() {
    active = false;
    stopAnimation();
  }

  visibilityObserver = new IntersectionObserver((entries) => {
    const entry = entries[0];
    if (entry && entry.isIntersecting) activate();
    else deactivate();
  }, { threshold: 0.08 });
  visibilityObserver.observe(section);

  board.addEventListener("pointermove", onPointerMove, { passive: true });
  board.addEventListener("pointerleave", onPointerLeave, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAnimation();
    else if (active) render();
  });

  function handleMotionPreference(event) {
    if (!event.matches) return;
    targetX = targetY = currentX = currentY = 0;
    stopAnimation();
    if (camera) {
      camera.position.set(cameraHome.x, cameraHome.y, cameraHome.z);
      camera.lookAt(0, 0, 0);
      render();
    }
  }
  if (typeof reducedMotion.addEventListener === "function") reducedMotion.addEventListener("change", handleMotionPreference);
  else if (typeof reducedMotion.addListener === "function") reducedMotion.addListener(handleMotionPreference);
})();
