import * as THREE from "three";

export function createTriadMaterials() {
  const shared = {
    metalness: 0.08,
    roughness: 0.17,
    transmission: 0.76,
    thickness: 1.05,
    ior: 1.32,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    attenuationDistance: 2.8,
    transparent: false,
    vertexColors: true,
    side: THREE.DoubleSide
  };

  return {
    structure: new THREE.MeshPhysicalMaterial({
      ...shared,
      color: "#d4e6c1",
      attenuationColor: "#b3d28a",
      envMapIntensity: 1.65
    }),
    flow: new THREE.MeshPhysicalMaterial({
      ...shared,
      color: "#dce7d3",
      roughness: 0.205,
      attenuationColor: "#a5c58b",
      envMapIntensity: 1.5
    }),
    expression: new THREE.MeshPhysicalMaterial({
      ...shared,
      color: "#e7f1df",
      roughness: 0.15,
      attenuationColor: "#d3e7b9",
      envMapIntensity: 1.8
    })
  };
}
