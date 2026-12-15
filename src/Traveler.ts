import * as THREE from 'three';

/** The developer who climbs the commit tree: a jointed low-poly figure (hips, shoulders) with glasses and a hoodie.
 *  Four outfits follow the career — intern, junior (backpack), senior (headphones), release (green jacket + badge).
 *  Switching an outfit only recolours materials and toggles accessories; nothing is built while playing. */
export const travelerStages = [
  { commits: 0, name: 'intern', hoodie: '#8a9a7a' },
  { commits: 320, name: 'junior', hoodie: '#3b6fa8' },
  { commits: 980, name: 'senior', hoodie: '#30363d' },
  { commits: 1720, name: 'release', hoodie: '#238636' },
] as const;

export function stageAt(commitCount: number) {
  let index = 0;
  while (index < travelerStages.length - 1 && commitCount >= travelerStages[index + 1].commits) index++;
  return index;
}

export function createTraveler() {
  const mats = {
    hoodie: new THREE.MeshStandardMaterial({ color: travelerStages[0].hoodie, roughness: 0.8, flatShading: true }),
    pants: new THREE.MeshStandardMaterial({ color: '#3a3f4b', roughness: 0.9, flatShading: true }),
    skin: new THREE.MeshStandardMaterial({ color: '#e8b98f', roughness: 0.7, flatShading: true }),
    hair: new THREE.MeshStandardMaterial({ color: '#2b2420', roughness: 0.9, flatShading: true }),
    dark: new THREE.MeshStandardMaterial({ color: '#15181d', roughness: 0.5, flatShading: true }),
    pack: new THREE.MeshStandardMaterial({ color: '#c2703d', roughness: 0.85, flatShading: true }),
    shoe: new THREE.MeshStandardMaterial({ color: '#e9e4d8', roughness: 0.8, flatShading: true }),
    glow: new THREE.MeshBasicMaterial({ color: '#7ee787' }),
  };
  const geometries: THREE.BufferGeometry[] = [];
  const box = (w: number, h: number, d: number, material: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D) => {
    const geometry = new THREE.BoxGeometry(w, h, d);
    geometries.push(geometry);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  };

  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  root.scale.setScalar(0.9);

  const legs = [-1, 1].map(side => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.09, 0.46, 0);
    body.add(hip);
    box(0.12, 0.44, 0.14, mats.pants, 0, -0.22, 0, hip);
    box(0.13, 0.07, 0.2, mats.shoe, 0, -0.43, 0.03, hip);
    return hip;
  });
  box(0.36, 0.42, 0.22, mats.hoodie, 0, 0.67, 0, body);
  box(0.3, 0.12, 0.08, mats.hoodie, 0, 0.86, -0.13, body);
  box(0.27, 0.27, 0.26, mats.skin, 0, 1.03, 0, body);
  box(0.29, 0.09, 0.28, mats.hair, 0, 1.19, -0.01, body);
  box(0.29, 0.14, 0.06, mats.hair, 0, 1.1, -0.12, body);
  // Glasses: two lenses and a bridge.
  box(0.09, 0.06, 0.02, mats.dark, -0.065, 1.05, 0.135, body);
  box(0.09, 0.06, 0.02, mats.dark, 0.065, 1.05, 0.135, body);
  box(0.06, 0.015, 0.02, mats.dark, 0, 1.065, 0.135, body);
  const arms = [-1, 1].map(side => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.235, 0.85, 0);
    body.add(shoulder);
    box(0.1, 0.36, 0.12, mats.hoodie, 0, -0.18, 0, shoulder);
    box(0.09, 0.08, 0.09, mats.skin, 0, -0.39, 0, shoulder);
    return shoulder;
  });

  const backpack = box(0.28, 0.3, 0.12, mats.pack, 0, 0.68, -0.17, body);
  const headphones = new THREE.Group();
  body.add(headphones);
  const band = new THREE.TorusGeometry(0.16, 0.022, 6, 16, Math.PI);
  geometries.push(band);
  const bandMesh = new THREE.Mesh(band, mats.dark);
  bandMesh.position.y = 1.08;
  headphones.add(bandMesh);
  box(0.05, 0.1, 0.1, mats.dark, -0.155, 1.05, 0, headphones);
  box(0.05, 0.1, 0.1, mats.dark, 0.155, 1.05, 0, headphones);
  const badge = box(0.08, 0.08, 0.02, mats.glow, 0.09, 0.74, 0.115, body);
  badge.castShadow = false;

  let stage = -1;
  const setStage = (index: number) => {
    if (index === stage) return;
    stage = index;
    mats.hoodie.color.set(travelerStages[index].hoodie);
    backpack.visible = index === 1;
    headphones.visible = index >= 2;
    badge.visible = index === 3;
  };
  setStage(0);

  return {
    root,
    setStage,
    /** Walk pose from the stride phase; `lift`/`stretch` come from a hop (0 when standing). */
    pose(stride: number, moving: number, lift: number, stretch: number) {
      const swing = Math.sin(stride) * 0.75 * moving;
      legs[0].rotation.x = swing;
      legs[1].rotation.x = -swing;
      arms[0].rotation.x = -swing * 0.7;
      arms[1].rotation.x = swing * 0.7;
      body.position.y = Math.abs(Math.sin(stride)) * 0.04 * moving + lift;
      body.scale.set(1 - stretch * 0.05, 1 + stretch * 0.08, 1 - stretch * 0.05);
    },
    dispose() {
      geometries.forEach(geometry => geometry.dispose());
      Object.values(mats).forEach(material => material.dispose());
    },
  };
}
