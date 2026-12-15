import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { clamp, journeyAt, smooth, stationValue } from './journeyMath';
import { skillCategories } from '../data/skillCategories';
import { workProjects, type ColorScheme } from '../data/workProject';
import { branchColors, careerTags, filterCounts, learning, projectCategories } from './sceneStory';

/* ───────────────────────── Layout of the world (pure maths, shared with Journey) ───────────────────────── */

/** Where the camera looks (y) at each station: root, main, feature, release, beyond. */
export const stationY = [0.6, 11, 20.5, 31, 40];
/** Horizontal angle of the trunk side facing the camera. */
export const FRONT = Math.atan2(14, 11);
export const cameraDir = new THREE.Vector3(11, 9, 14).normalize();
export const screenRight = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), cameraDir).normalize();
const frontDir = new THREE.Vector3(Math.cos(FRONT), 0, Math.sin(FRONT));
export const TRUNK_TOP = 30;

/** Trunk radius at height y, with a flared base. */
export const trunkRadius = (y: number) => (1.25 - 0.024 * clamp(y, 0, TRUNK_TOP)) * (1 + 0.38 * Math.exp(-Math.max(0, y) * 1.3));
/** The commit staircase zig-zags across the visible face of the trunk, so the climber never goes behind it. */
export const trailAngle = (y: number) => FRONT + 0.95 * Math.sin(y * 0.6);
export function trailPoint(y: number, out = new THREE.Vector3(), offset = 0.32) {
  const angle = trailAngle(y);
  const radius = trunkRadius(y) + offset;
  return out.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
}
const polar = (angle: number, radius: number, y: number) => new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
/** A spot on the ground: `right` along the screen's right, `front` toward the camera. */
export const place = (right: number, front: number, y = 0) => new THREE.Vector3().addScaledVector(screenRight, right).addScaledVector(frontDir, front).setY(y);

export const targetY = (c: number) => stationValue(stationY, c);
/** Height of the climber: a steady distance below the camera target, so the chapter's objects show above them. */
export const climbY = (c: number) => clamp(targetY(c) - 2.6, 0, TRUNK_TOP);

const deskStand = place(2.1, 2.3);
const trailStart = trailPoint(0);
/** Where the developer stands for camera-space progress `c`: at the desk, then up the commit staircase. */
export function travelerGoal(c: number, out: THREE.Vector3) {
  if (c < 0.2) return out.lerpVectors(deskStand, trailStart, smooth(c / 0.2));
  return trailPoint(climbY(c), out);
}

/** Skill cards pop in pairs during the climb; each pair has two commit nodes reached at the same moment. */
export const cardProgress = skillCategories.map((_, index) => 0.705 + Math.floor(index / 2) * 0.035 + (index % 2) * 0.006);
export const nodeHeights = cardProgress.map(progress => climbY(journeyAt(progress)));

const schemeColors: Record<ColorScheme, string> = {
  orange: '#f0883e', orangeLight: '#ffa657', blue: '#58a6ff', yellow: '#e3b341', red: '#ff7b72',
  green: '#3fb950', purple: '#a371f7', indigo: '#7c8cf8', cyan: '#39c5cf', pink: '#db61a2',
};

/* ───────────────────────── Geometry helpers ───────────────────────── */

const rand = (seed: number) => { const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return value - Math.floor(value); };
const barkNoise = (angle: number, y: number) => Math.sin(angle * 5 + y * 0.7) * 0.5 + Math.sin(angle * 11 - y * 1.3) * 0.3 + Math.sin(y * 2.1 + angle * 3) * 0.2;
const scratchColor = new THREE.Color();
const center = new THREE.Vector3();
type Paint = THREE.ColorRepresentation | ((center: THREE.Vector3, face: number) => THREE.ColorRepresentation);

/** Flat-shaded, vertex-coloured copy of a geometry (uv dropped so every part merges with every other). */
function paint(geometry: THREE.BufferGeometry, color: Paint) {
  const flat = geometry.index ? geometry.toNonIndexed() : geometry;
  if (flat !== geometry) geometry.dispose();
  flat.deleteAttribute('uv');
  flat.computeVertexNormals();
  const position = flat.attributes.position;
  const colors = new Float32Array(position.count * 3);
  for (let face = 0; face < position.count / 3; face++) {
    center.set(0, 0, 0);
    for (let k = 0; k < 3; k++) center.add(new THREE.Vector3().fromBufferAttribute(position, face * 3 + k));
    center.divideScalar(3);
    scratchColor.set(typeof color === 'function' ? color(center, face) : color);
    for (let k = 0; k < 3; k++) colors.set([scratchColor.r, scratchColor.g, scratchColor.b], (face * 3 + k) * 3);
  }
  flat.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return flat;
}
function at<T extends THREE.BufferGeometry>(geometry: T, x: number, y: number, z: number, rotationY = 0, rotationX = 0, rotationZ = 0): T {
  geometry.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rotationX, rotationY, rotationZ)), new THREE.Vector3(1, 1, 1)));
  return geometry;
}
const merge = (parts: THREE.BufferGeometry[]) => { const geometry = mergeGeometries(parts)!; parts.forEach(part => part.dispose()); return geometry; };

/** A tube along a curve whose radius tapers from r0 to r1. */
function taperedTube(points: THREE.Vector3[], r0: number, r1: number, segments = 20, radial = 6) {
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal');
  const geometry = new THREE.TubeGeometry(curve, segments, 1, radial, false);
  const position = geometry.attributes.position;
  const vertex = new THREE.Vector3();
  const middle = new THREE.Vector3();
  for (let index = 0; index < position.count; index++) {
    const t = Math.floor(index / (radial + 1)) / segments;
    curve.getPointAt(t, middle);
    vertex.fromBufferAttribute(position, index).sub(middle).multiplyScalar(r0 + (r1 - r0) * t).add(middle);
    position.setXYZ(index, vertex.x, vertex.y, vertex.z);
  }
  return geometry;
}

/** Canvas text, e.g. a version on a tag or "HEAD" above it. */
function textTexture(text: string, background: string | null, foreground: string, width = 256, height = 128, size = 58) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d')!;
  if (background) { context.fillStyle = background; context.fillRect(0, 0, width, height); }
  context.fillStyle = foreground;
  context.font = `600 ${size}px "JetBrains Mono", ui-monospace, monospace`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(text, width / 2, height / 2 + 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** The monitor on the desk: a few lines of syntax-coloured "code". */
function codeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 150;
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#0d1117';
  context.fillRect(0, 0, 256, 150);
  const palette = ['#ff7b72', '#79c0ff', '#d2a8ff', '#7ee787', '#e6edf3', '#ffa657'];
  for (let line = 0; line < 11; line++) {
    let x = 14 + [0, 1, 2, 2, 1, 2, 3, 3, 2, 1, 0][line] * 14;
    context.fillStyle = '#3b434d';
    context.fillRect(4, 10 + line * 12, 6, 6);
    for (let token = 0; token < 2 + Math.floor(rand(line * 7.3) * 4) && x < 240; token++) {
      const width = 12 + rand(line * 13.1 + token) * 40;
      context.fillStyle = palette[Math.floor(rand(line * 3.7 + token * 1.9) * palette.length)];
      context.fillRect(x, 10 + line * 12, width, 6);
      x += width + 6;
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/* ───────────────────────── The tree ───────────────────────── */

export interface Spot { object: THREE.Object3D; anchor: THREE.Vector3 }

export function createCommitTree(mobile: boolean) {
  const root = new THREE.Group();
  const spots = new Map<string, Spot>();
  const animated = new Set<THREE.Object3D>();

  const vc = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.86, metalness: 0 });
  const glowVc = new THREE.MeshBasicMaterial({ vertexColors: true });
  const rootMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.8, emissive: '#1f7a3a', emissiveIntensity: 0.55 });
  const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material, parent: THREE.Object3D = root, shadow = true) => {
    const item = new THREE.Mesh(geometry, material);
    item.castShadow = shadow;
    item.receiveShadow = shadow;
    parent.add(item);
    return item;
  };
  const group = (position: THREE.Vector3, parent: THREE.Object3D = root) => { const item = new THREE.Group(); item.position.copy(position); parent.add(item); return item; };

  /* Chapter 01 · root ─ the floating island, the desk where it started, glowing roots (the git graph) and the seed. */
  const soils = ['#7a5a3c', '#8b6b47', '#6c4e33', '#5e4430'];
  const grass = ['#8cb368', '#97bd72', '#83aa60', '#90b76c'];
  const islandTop = at(new THREE.CylinderGeometry(6, 6.25, 0.7, 20, 1), 0, -0.35, 0);
  const islandBody = new THREE.ConeGeometry(6.25, 4.6, 20, 5, true);
  islandBody.rotateX(Math.PI);
  islandBody.translate(0, -0.7 - 2.3, 0);
  {
    const position = islandBody.attributes.position;
    for (let index = 0; index < position.count; index++) {
      const y = position.getY(index);
      if (y > -0.75) continue;
      const angle = Math.atan2(position.getZ(index), position.getX(index));
      const scale = 1 + 0.09 * barkNoise(angle * 1.3, y * 2);
      position.setXYZ(index, position.getX(index) * scale, y, position.getZ(index) * scale);
    }
  }
  mesh(merge([
    paint(islandTop, (point, face) => point.y > -0.05 ? grass[face % grass.length] : '#7a9a55'),
    paint(islandBody, point => soils[Math.abs(Math.floor((point.y + 0.7) / 0.85 + barkNoise(point.x, point.z) * 0.3)) % soils.length]),
  ]), vc);

  // Roots hang out of the island's tip: seven tapered roots with a glowing commit at each end.
  const rootGroup = group(new THREE.Vector3(0, -4.6, 0));
  const rootParts: THREE.BufferGeometry[] = [];
  const rootTips: THREE.BufferGeometry[] = [];
  for (let index = 0; index < 7; index++) {
    const angle = (index / 7) * Math.PI * 2 + 0.3;
    const reach = 2.4 + rand(index) * 0.9;
    const points = [polar(angle, 0.6, 0.4), polar(angle + 0.1, 1.5, -0.5), polar(angle + 0.25, reach * 0.8, -1.2 - rand(index + 3) * 0.4), polar(angle + 0.35, reach, -2.1 - rand(index + 9) * 0.7)];
    rootParts.push(paint(taperedTube(points, 0.13, 0.03, 18, 5), '#5a3f2a'));
    rootTips.push(paint(at(new THREE.IcosahedronGeometry(0.1, 0), points[3].x, points[3].y, points[3].z), '#7ee787'));
    const fork = points[1].clone().lerp(points[2], 0.5);
    const twig = [fork, polar(angle - 0.35, reach * 0.62, fork.y - 0.7), polar(angle - 0.5, reach * 0.7, fork.y - 1.3)];
    rootParts.push(paint(taperedTube(twig, 0.06, 0.02, 10, 4), '#5a3f2a'));
    rootTips.push(paint(at(new THREE.IcosahedronGeometry(0.07, 0), twig[2].x, twig[2].y, twig[2].z), '#a5f3a0'));
  }
  mesh(merge(rootParts), rootMaterial, rootGroup);
  mesh(merge(rootTips), glowVc, rootGroup, false);
  spots.set('roots', { object: rootGroup, anchor: polar(FRONT + 0.9, 2.2, -1.5) });

  const seed = group(new THREE.Vector3(0, -5.6, 0));
  mesh(paint(new THREE.IcosahedronGeometry(0.26, 1), '#b6ffb0'), glowVc, seed, false);
  const seedRing = mesh(paint(new THREE.TorusGeometry(0.42, 0.03, 6, 32), '#3fb950'), glowVc, seed, false);
  seedRing.rotation.x = Math.PI / 2;
  spots.set('seed', { object: seed, anchor: new THREE.Vector3(0, 0, 0) });

  // The desk: monitor with code, keyboard, mug, plant and chair — merged into one mesh, the screen on its own.
  const facing = Math.atan2(frontDir.x, frontDir.z);
  const desk = group(place(3.2, 0.2));
  desk.rotation.y = facing;
  const deskParts = [
    paint(at(new THREE.BoxGeometry(1.5, 0.08, 0.75), 0, 0.74, 0), '#c9a27a'),
    ...[[-0.68, -0.3], [0.68, -0.3], [-0.68, 0.3], [0.68, 0.3]].map(([x, z]) => paint(at(new THREE.BoxGeometry(0.07, 0.72, 0.07), x, 0.36, z), '#8a6a4a')),
    paint(at(new THREE.BoxGeometry(0.08, 0.25, 0.08), 0, 0.9, -0.17), '#2d333b'),
    paint(at(new THREE.BoxGeometry(0.98, 0.6, 0.06), 0, 1.28, -0.19), '#22272e'),
    paint(at(new THREE.BoxGeometry(0.62, 0.03, 0.2), 0, 0.795, 0.12), '#d0d4da'),
    paint(at(new THREE.CylinderGeometry(0.06, 0.055, 0.13, 8), 0.56, 0.845, 0.14), '#e06c4f'),
    paint(at(new THREE.CylinderGeometry(0.08, 0.06, 0.14, 7), -0.58, 0.85, -0.1), '#b46a45'),
    paint(at(new THREE.IcosahedronGeometry(0.15, 0), -0.58, 1.02, -0.1), '#5fae68'),
    paint(at(new THREE.BoxGeometry(0.5, 0.07, 0.48), 0, 0.46, 0.72), '#2d333b'),
    paint(at(new THREE.BoxGeometry(0.5, 0.55, 0.07), 0, 0.78, 0.97), '#2d333b'),
    paint(at(new THREE.CylinderGeometry(0.04, 0.04, 0.42, 6), 0, 0.21, 0.72), '#57606a'),
  ];
  mesh(merge(deskParts), vc, desk);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.5), new THREE.MeshBasicMaterial({ map: codeTexture() }));
  screen.position.set(0, 1.28, -0.155);
  desk.add(screen);
  spots.set('desk', { object: desk, anchor: new THREE.Vector3(0, 1.4, 0) });

  // Home-lab rack, README signpost, bushes, rocks and a few pines around the rim.
  const propParts: THREE.BufferGeometry[] = [];
  const propGlow: THREE.BufferGeometry[] = [];
  const rack = place(-3.4, 0.6);
  propParts.push(paint(at(new THREE.BoxGeometry(0.8, 1.6, 0.7), rack.x, 0.8, rack.z, facing), '#2d333b'));
  for (let row = 0; row < 5; row++) {
    const led = place(-3.4, 0.6 + 0.36).add(screenRight.clone().multiplyScalar(-0.22 + (row % 2) * 0.08));
    propGlow.push(paint(at(new THREE.BoxGeometry(0.06, 0.05, 0.02), led.x, 0.35 + row * 0.27, led.z, facing), row % 2 ? '#58a6ff' : '#7ee787'));
  }
  const sign = place(-1.6, 3.4);
  propParts.push(paint(at(new THREE.BoxGeometry(0.08, 0.9, 0.08), sign.x, 0.45, sign.z), '#8a6a4a'));
  propParts.push(paint(at(new THREE.BoxGeometry(0.85, 0.34, 0.06), sign.x, 0.85, sign.z, facing), '#e8d3ad'));
  for (let index = 0; index < 16; index++) {
    const angle = FRONT + 0.7 + (index / 16) * Math.PI * 1.7;
    const radius = 4.4 + rand(index * 3.1) * 1.1;
    const spot = polar(angle, radius, 0);
    if (index % 3 === 0) propParts.push(paint(at(new THREE.DodecahedronGeometry(0.25 + rand(index) * 0.25, 0), spot.x, 0.12, spot.z), '#9aa0a6'));
    else propParts.push(paint(at(new THREE.IcosahedronGeometry(0.4 + rand(index + 1) * 0.3, 0), spot.x, 0.3, spot.z), index % 2 ? '#5fae68' : '#4f9a5b'));
  }
  for (let index = 0; index < 5; index++) {
    const spot = polar(FRONT + Math.PI + (index - 2) * 0.45, 3.6 + (index % 2) * 1.2, 0);
    const height = 1.6 + rand(index * 5) * 0.8;
    propParts.push(paint(at(new THREE.CylinderGeometry(0.07, 0.09, 0.5, 5), spot.x, 0.25, spot.z), '#6b4a32'));
    propParts.push(paint(at(new THREE.ConeGeometry(0.6, height, 6), spot.x, 0.5 + height / 2, spot.z), index % 2 ? '#3f7d4a' : '#4a8c55'));
  }
  mesh(merge(propParts), vc);
  mesh(merge(propGlow), glowVc, root, false);

  /* The trunk (main) with its commit staircase. */
  const trunk = new THREE.CylinderGeometry(1, 1, TRUNK_TOP + 0.4, 11, 64, true);
  trunk.translate(0, (TRUNK_TOP + 0.4) / 2 - 0.4, 0);
  {
    const position = trunk.attributes.position;
    for (let index = 0; index < position.count; index++) {
      const y = position.getY(index);
      const angle = Math.atan2(position.getZ(index), position.getX(index));
      const radius = trunkRadius(y) * (1 + 0.07 * barkNoise(angle, y));
      position.setXYZ(index, Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    }
  }
  mesh(paint(trunk, point => {
    const groove = barkNoise(Math.atan2(point.z, point.x) * 2, point.y * 1.7);
    return groove > 0.45 ? '#553a27' : groove < -0.4 ? '#80603f' : '#6b4a32';
  }), vc);

  const steps: THREE.BufferGeometry[] = [];
  const stepDots: THREE.BufferGeometry[] = [];
  for (let index = 1, y = 0.26; y < TRUNK_TOP - 0.1; index++, y += 0.26) {
    const angle = trailAngle(y);
    const radius = trunkRadius(y);
    const middle = polar(angle, radius + 0.24, y - 0.03);
    steps.push(paint(at(new THREE.BoxGeometry(0.56, 0.06, 0.34), middle.x, middle.y, middle.z, -angle), index % 2 ? '#c9a27a' : '#b8916b'));
    if (index % 2 === 0) {
      const dot = polar(angle, radius + 0.55, y + 0.02);
      stepDots.push(paint(at(new THREE.IcosahedronGeometry(0.045, 0), dot.x, dot.y, dot.z), '#7ee787'));
    }
  }
  mesh(merge(steps), vc);
  mesh(merge(stepDots), glowVc, root, false);
  spots.set('trail', { object: group(new THREE.Vector3()), anchor: trailPoint(1.2, new THREE.Vector3(), 0.6) });

  // Eight skill commits beside the staircase (one per skill category, met in pairs during the climb).
  const nodeGeometry = paint(new THREE.IcosahedronGeometry(0.13, 1), '#7ee787');
  const ringGeometry = paint(new THREE.TorusGeometry(0.22, 0.025, 5, 24), '#2ea043');
  const skillNodes = nodeHeights.map((height, index) => {
    const y = height + 0.4;
    const angle = trailAngle(y) + (index % 2 ? 0.55 : -0.55);
    const node = group(polar(angle, trunkRadius(y) + 0.1, y));
    mesh(nodeGeometry, glowVc, node, false);
    const ring = mesh(ringGeometry, glowVc, node, false);
    ring.rotation.y = Math.PI / 2 - angle;
    animated.add(node);
    return node;
  });

  /* Chapter 02 · main ─ release tags on the trunk (career), HEAD, and merge loops (work projects). */
  const tagHeights = [8.8, 10.7, 12.6];
  const tagAngles = [FRONT - 1.55, FRONT + 1.5, FRONT - 1.45];
  const tagPlates: THREE.Object3D[] = [];
  let headPointer: THREE.Object3D | null = null;
  careerTags.forEach((tag, index) => {
    const y = tagHeights[index];
    const angle = tagAngles[index];
    const holder = group(polar(angle, trunkRadius(y) - 0.05, y));
    holder.rotation.y = -angle;
    mesh(paint(at(new THREE.CylinderGeometry(0.05, 0.06, 0.85, 6), 0.42, 0, 0, 0, 0, Math.PI / 2), '#8a6a4a'), vc, holder);
    const pivot = group(new THREE.Vector3(0.82, 0, 0), holder);
    mesh(merge([
      paint(at(new THREE.BoxGeometry(0.02, 0.2, 0.02), 0, -0.1, 0), '#e6edf3'),
      paint(at(new THREE.BoxGeometry(1.0, 0.48, 0.06), 0, -0.44, 0), tag.color),
      paint(at(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 8), -0.38, -0.3, 0, 0, Math.PI / 2), '#22272e'),
    ]), vc, pivot);
    const label = textTexture(tag.version, null, '#0d1117', 256, 112, 64);
    const face = new THREE.MeshBasicMaterial({ map: label, transparent: true });
    const front = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.36), face);
    front.position.set(0.06, -0.46, 0.032);
    pivot.add(front);
    const back = front.clone();
    back.position.z = -0.032;
    back.position.x = 0.06;
    back.rotation.y = Math.PI;
    pivot.add(back);
    tagPlates.push(pivot);
    animated.add(holder).add(pivot);
    spots.set(`tag-${index}`, { object: holder, anchor: new THREE.Vector3(0.82, -0.44, 0) });
    if (tag.head) {
      const head = group(new THREE.Vector3(0.82, 0.42, 0), holder);
      mesh(paint(at(new THREE.ConeGeometry(0.13, 0.28, 6), 0, 0, 0, 0, Math.PI), '#7ee787'), glowVc, head, false);
      const word = new THREE.Sprite(new THREE.SpriteMaterial({ map: textTexture('HEAD', null, '#7ee787', 256, 96, 64), transparent: true, depthWrite: false }));
      word.scale.set(0.8, 0.3, 1);
      word.position.y = 0.38;
      head.add(word);
      headPointer = head;
      animated.add(head);
      spots.set('head', { object: head, anchor: new THREE.Vector3(0, 0.1, 0) });
    }
  });

  // Each work project: a short branch that leaves main and merges back, with its commit at the bulge.
  const mergeCount = Math.max(1, workProjects.length);
  workProjects.forEach((project, index) => {
    const y = 7.6 + index * (6.8 / mergeCount);
    const side = index % 2 ? 1 : -1;
    const angle = FRONT + side * (2.05 + (index % 3) * 0.28);
    const radius = trunkRadius(y);
    const fork = polar(angle, radius * 0.9, y);
    const holder = group(fork);
    const local = (point: THREE.Vector3) => point.sub(fork);
    const points = [
      local(polar(angle, radius * 0.9, y)), local(polar(angle + side * 0.05, radius + 0.8, y + 0.35)),
      local(polar(angle + side * 0.1, radius + 1.3, y + 0.85)), local(polar(angle + side * 0.12, radius + 0.85, y + 1.4)),
      local(polar(angle + side * 0.14, radius * 0.9, y + 1.75)),
    ];
    mesh(paint(taperedTube(points, 0.075, 0.06, 26, 5), '#7b583c'), vc, holder);
    mesh(merge([
      paint(at(new THREE.IcosahedronGeometry(0.15, 1), points[2].x, points[2].y, points[2].z), schemeColors[project.colorScheme] ?? '#7ee787'),
      paint(at(new THREE.IcosahedronGeometry(0.07, 0), points[0].x, points[0].y, points[0].z), '#e6edf3'),
      paint(at(new THREE.IcosahedronGeometry(0.07, 0), points[4].x, points[4].y, points[4].z), '#e6edf3'),
    ]), glowVc, holder, false);
    animated.add(holder);
    spots.set(`work-${index}`, { object: holder, anchor: points[2].clone() });
  });

  /* Chapter 03 · feature/* ─ four big branches, each a project category, its fruits the projects. */
  const branchHeights = [15.4, 16.8, 18.2, 19.6];
  const branchAngles = [FRONT - 1.55, FRONT + 1.6, FRONT - 2.55, FRONT + 2.5];
  const canopies: THREE.Group[] = [];
  const greens = ['#4f9a5b', '#5fae68', '#468a52', '#6bb874'];
  projectCategories.forEach((name, index) => {
    const y = branchHeights[index];
    const angle = branchAngles[index];
    const radius = trunkRadius(y);
    const points = [polar(angle, radius * 0.4, y), polar(angle + 0.08, radius + 1.5, y + 0.5), polar(angle + 0.12, radius + 2.9, y + 1.4), polar(angle + 0.15, radius + 4.2, y + 2.4)];
    mesh(paint(taperedTube(points, 0.3, 0.12, 22, 7), '#6b4a32'), vc);
    const canopy = group(points[3].clone().add(new THREE.Vector3(0, 0.55, 0)));
    const tint = new THREE.Color(branchColors[index]);
    const blobs: [number, number, number, number][] = [[0, 0, 0, 1.25], [0.95, 0.25, 0.2, 0.85], [-0.75, 0.35, -0.3, 0.95], [0.1, 0.9, 0.35, 0.8], [-0.2, -0.3, 0.85, 0.75], [0.35, 0.2, -0.85, 0.8]];
    mesh(merge(blobs.map(([x, by, z, size], blob) => paint(at(new THREE.IcosahedronGeometry(size, 1), x, by, z), new THREE.Color(greens[blob % greens.length]).lerp(tint, 0.16)))), vc, canopy);
    const fruitCount = Math.max(1, filterCounts[name] ?? 1);
    const fruits: THREE.BufferGeometry[] = [];
    for (let fruit = 0; fruit < fruitCount; fruit++) {
      const blob = blobs[fruit % blobs.length];
      const theta = fruit * 2.399963 + index;
      const phi = Math.acos(1 - 2 * ((fruit + 0.5) / fruitCount) * 0.8);
      const direction = new THREE.Vector3(Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta));
      const point = direction.multiplyScalar(blob[3] * 0.98).add(new THREE.Vector3(blob[0], blob[1], blob[2]));
      fruits.push(paint(at(new THREE.IcosahedronGeometry(0.11, 0), point.x, point.y, point.z), branchColors[index]));
    }
    mesh(merge(fruits), glowVc, canopy, false);
    canopies.push(canopy);
    animated.add(canopy);
    spots.set(`branch-${index}`, { object: canopy, anchor: new THREE.Vector3(0, 1.4, 0) });
  });

  // Upper crown: smaller leaf clusters towards the back so they never hide the climber.
  const crown: THREE.BufferGeometry[] = [];
  for (let index = 0; index < 9; index++) {
    const y = 21.5 + index * 0.85;
    const angle = FRONT + Math.PI + (index % 2 ? 1 : -1) * (0.4 + rand(index * 2.7) * 1.1);
    const radius = trunkRadius(y);
    const end = polar(angle, radius + 1.2 + rand(index) * 0.9, y + 0.7);
    crown.push(paint(taperedTube([polar(angle, radius * 0.5, y), polar(angle, radius + 0.6, y + 0.4), end], 0.1, 0.05, 8, 5), '#6b4a32'));
    crown.push(paint(at(new THREE.IcosahedronGeometry(0.7 + rand(index * 4.1) * 0.5, 1), end.x, end.y + 0.4, end.z), greens[index % greens.length]));
  }
  mesh(merge(crown), vc);

  /* Chapter 04 · release ─ a platform on top, the release signal, and three learning nodes in orbit. */
  mesh(merge([
    paint(at(new THREE.CylinderGeometry(2.2, 1.5, 0.36, 8), 0, TRUNK_TOP - 0.18, 0), '#30363d'),
    paint(at(new THREE.CylinderGeometry(2.25, 2.25, 0.06, 8), 0, TRUNK_TOP + 0.01, 0), '#3d444d'),
  ]), vc);
  const rim = mesh(paint(new THREE.TorusGeometry(2.22, 0.04, 5, 8), '#3fb950'), glowVc, root, false);
  rim.rotation.x = Math.PI / 2;
  rim.rotation.z = Math.PI / 8;
  rim.position.y = TRUNK_TOP + 0.05;

  const beacon = group(new THREE.Vector3(-0.4, TRUNK_TOP + 2.3, -0.5));
  const core = mesh(paint(new THREE.OctahedronGeometry(0.6, 0), '#7ee787'), glowVc, beacon, false);
  mesh(paint(new THREE.CylinderGeometry(0.05, 0.12, 2.2, 6), '#57606a'), vc, group(new THREE.Vector3(0, -1.2, 0), beacon));
  const rings = [1.15, 1.6, 2.05].map((size, index) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(size, 0.025, 5, 64), new THREE.MeshBasicMaterial({ color: index === 1 ? '#58a6ff' : '#7ee787', transparent: true, opacity: 0.75 }));
    ring.rotation.set(Math.PI / 2 + index * 0.5, index * 0.8, 0);
    beacon.add(ring);
    return ring;
  });
  const wave = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 5, 64), new THREE.MeshBasicMaterial({ color: '#7ee787', transparent: true, opacity: 0, depthWrite: false }));
  wave.rotation.x = Math.PI / 2;
  beacon.add(wave);
  animated.add(beacon);
  spots.set('beacon', { object: beacon, anchor: new THREE.Vector3(0, 0, 0) });

  const learnColors = ['#a371f7', '#58a6ff', '#f0883e'];
  const orbits = learning.map((_, index) => {
    const pivot = group(new THREE.Vector3(), beacon);
    pivot.rotation.set(0.35 * (index - 1), index * 2.1, 0.25 * index);
    const planet = group(new THREE.Vector3(2.9, 0, 0), pivot);
    mesh(paint(new THREE.IcosahedronGeometry(0.22, 1), learnColors[index]), glowVc, planet, false);
    spots.set(`learn-${index}`, { object: planet, anchor: new THREE.Vector3(0, 0, 0) });
    return { pivot, speed: 0.35 + index * 0.12 };
  });

  /* Sky: clouds around the canopy, fireflies (stray commits) around the crown, stars behind the release. */
  const cloudMaterial = vc.clone();
  const cloudGeometry = merge([[0, 0, 0, 0.9], [0.95, -0.1, 0.1, 0.65], [-0.9, -0.15, 0, 0.6], [0.35, 0.35, -0.2, 0.6]].map(([x, y, z, size]) => paint(at(new THREE.IcosahedronGeometry(size, 1), x, y, z), '#ffffff')));
  const clouds = ([[-8.5, -3, 13.5], [8.5, -5, 16.5], [-9.5, -6, 20], [9, -2, 23], [-7.5, -4, 26], [7.5, -7, 28]] as const)
    .slice(0, mobile ? 3 : 6)
    .map(([right, front, y], index) => {
      const cloud = mesh(cloudGeometry, cloudMaterial, root, false);
      cloud.position.copy(place(right, front, y));
      cloud.scale.setScalar(1 + rand(index) * 0.6);
      animated.add(cloud);
      return { cloud, base: cloud.position.clone(), phase: index * 1.7 };
    });

  const fireflyCount = mobile ? 40 : 80;
  const fireflyBase = new Float32Array(fireflyCount * 3);
  for (let index = 0; index < fireflyCount; index++) {
    const point = polar(rand(index * 1.3) * Math.PI * 2, 2 + rand(index * 2.9) * 4.5, 6 + rand(index * 4.7) * 26);
    fireflyBase.set([point.x, point.y, point.z], index * 3);
  }
  const fireflyGeometry = new THREE.BufferGeometry();
  fireflyGeometry.setAttribute('position', new THREE.BufferAttribute(fireflyBase.slice(), 3));
  const fireflyMaterial = new THREE.PointsMaterial({ color: '#e6ff9e', size: 4, sizeAttenuation: false, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false });
  const fireflies = new THREE.Points(fireflyGeometry, fireflyMaterial);
  fireflies.frustumCulled = false;
  root.add(fireflies);

  const starCount = mobile ? 360 : 720;
  const starPositions = new Float32Array(starCount * 3);
  const behind = cameraDir.clone().multiplyScalar(-26);
  for (let index = 0; index < starCount; index++) {
    const point = new THREE.Vector3(0, 18 + rand(index * 3.3) * 52, 0).addScaledVector(screenRight, (rand(index * 7.1) - 0.5) * 80).add(behind).addScaledVector(cameraDir, -rand(index * 5.9) * 12);
    starPositions.set([point.x, point.y, point.z], index * 3);
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMaterial = new THREE.PointsMaterial({ color: '#ffffff', size: 2, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false });
  const stars = new THREE.Points(starGeometry, starMaterial);
  stars.frustumCulled = false;
  root.add(stars);

  let wavePhase = 1;
  let waveSpeed = 0.4;

  return {
    root,
    spots,
    skillNodes,
    tagPlates,
    headPointer: headPointer as THREE.Object3D | null,
    canopies,
    beacon,
    seedRing,
    /** Decorative motion; `night` (0–1) brightens fireflies and stars. */
    update(time: number, delta: number, night: number, moving: boolean) {
      starMaterial.opacity = night * 0.9;
      cloudMaterial.color.setRGB(1 - night * 0.55, 1 - night * 0.5, 1 - night * 0.35);
      fireflyMaterial.opacity = 0.35 + night * 0.55;
      if (!moving) return;
      const seconds = delta / 1000;
      core.rotation.y += seconds * 0.9;
      core.rotation.x = Math.sin(time * 0.0007) * 0.3;
      rings.forEach((ring, index) => { ring.rotation.z += seconds * (0.4 + index * 0.25) * (index % 2 ? -1 : 1); });
      orbits.forEach(orbit => { orbit.pivot.rotation.y += seconds * orbit.speed; });
      wavePhase += seconds * waveSpeed;
      if (wavePhase > 1) { wavePhase = 0; waveSpeed = 0.4; }
      wave.scale.setScalar(1 + wavePhase * 3.2);
      (wave.material as THREE.MeshBasicMaterial).opacity = (1 - wavePhase) * 0.7;
      seedRing.rotation.z += seconds * 0.6;
      canopies.forEach((canopy, index) => { canopy.rotation.z = Math.sin(time * 0.0008 + index * 1.3) * 0.035; });
      clouds.forEach(({ cloud, base, phase }) => { cloud.position.copy(base).addScaledVector(screenRight, Math.sin(time * 0.00012 + phase) * 0.9); });
      const position = fireflyGeometry.attributes.position as THREE.BufferAttribute;
      for (let index = 0; index < fireflyCount; index++) {
        const t = time * 0.0006 + index * 1.7;
        position.setXYZ(index, fireflyBase[index * 3] + Math.sin(t) * 0.45, fireflyBase[index * 3 + 1] + Math.sin(t * 1.3) * 0.3, fireflyBase[index * 3 + 2] + Math.cos(t * 0.9) * 0.45);
      }
      position.needsUpdate = true;
    },
    /** A fast signal wave from the release beacon (someone pressed "contact"). */
    emitWave() { wavePhase = 0; waveSpeed = 1.1; },
  };
}

export type CommitTree = ReturnType<typeof createCommitTree>;
