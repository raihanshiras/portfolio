import * as THREE from "three";

function makeOrganicPath(points) {
  return new THREE.CatmullRomCurve3(
    points.map((point) => new THREE.Vector3(...point)),
    true,
    "catmullrom",
    0.42
  );
}

function makeVariableRibbon(curve, options = {}) {
  const tubularSegments = options.tubularSegments || 420;
  const radialSegments = options.radialSegments || 18;
  const frames = curve.computeFrenetFrames(tubularSegments, true);
  const positions = [];
  const colors = [];
  const indices = [];
  const colorA = new THREE.Color(options.colorA || "#d9f5b0");
  const colorB = new THREE.Color(options.colorB || "#75856a");
  const colorC = new THREE.Color(options.colorC || "#edf4e3");

  for (let i = 0; i <= tubularSegments; i += 1) {
    const u = i / tubularSegments;
    const center = curve.getPointAt(u);
    const tangent = frames.tangents[i];
    const normal = frames.normals[i];
    const binormal = frames.binormals[i];
    const swell = 0.78 + 0.18 * Math.sin(u * Math.PI * 2 + (options.phase || 0)) +
      0.09 * Math.sin(u * Math.PI * 6 + 0.8);
    const taper = 0.82 + 0.18 * Math.pow(Math.sin(Math.PI * u), 0.45);
    const width = (options.radius || 0.16) * swell * taper;
    const depth = width * (options.depthRatio || 0.58);

    for (let j = 0; j <= radialSegments; j += 1) {
      const v = j / radialSegments;
      const angle = v * Math.PI * 2;
      const ripple = 1 + 0.035 * Math.sin(angle * 3 + u * 9);
      const point = center.clone()
        .addScaledVector(normal, Math.cos(angle) * width * ripple)
        .addScaledVector(binormal, Math.sin(angle) * depth * ripple);
      positions.push(point.x, point.y, point.z);

      const shade = Math.max(0, Math.min(1, 0.5 + 0.35 * Math.sin(u * Math.PI * 2 + v * 3)));
      const color = colorA.clone().lerp(colorB, shade).lerp(colorC, Math.pow(Math.max(0, Math.sin(angle)), 8) * 0.22);
      colors.push(color.r, color.g, color.b);
    }
  }

  for (let i = 0; i < tubularSegments; i += 1) {
    for (let j = 0; j < radialSegments; j += 1) {
      const a = i * (radialSegments + 1) + j;
      const b = a + radialSegments + 1;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

function makeAccentCurve(curve, color, radius = 0.009) {
  const geometry = new THREE.TubeGeometry(curve, 360, radius, 8, true);
  const material = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.48,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  return new THREE.Mesh(geometry, material);
}

export function createTriadForms(THREERef, materials) {
  const paths = [
    makeOrganicPath([
      [-1.18, -0.95, 0.18], [-1.56, -0.22, -0.10], [-1.08, 0.72, -0.34],
      [-0.16, 1.22, -0.18], [0.82, 0.72, 0.26], [1.20, -0.18, 0.44],
      [0.58, -1.03, 0.28], [-0.34, -1.20, 0.02]
    ]),
    makeOrganicPath([
      [-1.20, 0.55, -0.30], [-0.72, 1.18, -0.12], [0.22, 1.03, 0.30],
      [1.14, 0.48, 0.46], [1.10, -0.42, 0.20], [0.34, -1.12, -0.22],
      [-0.62, -0.88, -0.42], [-1.30, -0.10, -0.26]
    ]),
    makeOrganicPath([
      [-0.78, -1.10, -0.42], [-0.22, -0.72, -0.12], [0.08, -0.02, 0.32],
      [0.72, 0.62, 0.46], [1.34, 0.68, 0.22], [1.18, -0.12, -0.18],
      [0.52, -0.86, -0.48], [-0.12, -1.24, -0.40]
    ])
  ];

  const specs = [
    { material: materials.structure, radius: 0.19, depthRatio: 0.58, phase: 0.2, colorA: "#d8f1b0", colorB: "#66755b", colorC: "#efffe1" },
    { material: materials.flow, radius: 0.175, depthRatio: 0.68, phase: 2.1, colorA: "#c2d3b2", colorB: "#6d826a", colorC: "#ffffff" },
    { material: materials.expression, radius: 0.145, depthRatio: 0.52, phase: 4.3, colorA: "#edf4e7", colorB: "#829b73", colorC: "#f6ffe9" }
  ];

  const forms = paths.map((path, index) => {
    const geometry = makeVariableRibbon(path, specs[index]);
    const mesh = new THREERef.Mesh(geometry, specs[index].material);
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.userData.basePosition = [
      [-0.35, 0.12, 0.18],
      [0.34, -0.12, -0.12],
      [0.02, 0.12, 0.36]
    ][index];
    mesh.position.set(...mesh.userData.basePosition);
    mesh.rotation.set(
      [0.10, -0.26, 0.18][index],
      [0.12, 0.68, -0.54][index],
      [-0.25, 0.20, 0.64][index]
    );
    mesh.add(makeAccentCurve(path, ["#d3f99c", "#dcead1", "#c6e2a6"][index]));
    return mesh;
  });

  return forms;
}
