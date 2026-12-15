import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createFlourishes, createPopTriggers } from './Flourish';
import { advanceStride, blend, clamp, commitsAt, journeyAt, lastChapter, smooth } from './journeyMath';
import { cameraDir, cardProgress, climbY, createCommitTree, nodeHeights, screenRight, targetY, travelerGoal, TRUNK_TOP } from './CommitTree';
import { createTraveler, stageAt } from './Traveler';
import { sceneLabels, spotGroups } from './sceneStory';
import { skillCategories } from '../data/skillCategories';

interface Props {
  paused: boolean;
  spot: string | null;
  pulse: { id: string; count: number };
  onChapter: (index: number) => void;
  onProgress: (progress: number) => void;
  onFallback: () => void;
}

// Sky gradient (CSS, behind the transparent canvas) and light per station: root, main, feature, release, beyond.
const palette = [
  { top: '#f4efe2', bottom: '#dfe7cf', night: 0 },
  { top: '#f7e2c0', bottom: '#efc28c', night: 0 },
  { top: '#cfeee8', bottom: '#eef7ea', night: 0.15 },
  { top: '#060a15', bottom: '#14233d', night: 1 },
  { top: '#02040a', bottom: '#0b1428', night: 1 },
].map(item => ({ top: new THREE.Color(item.top), bottom: new THREE.Color(item.bottom), night: item.night }));
const ambience = [
  { sky: '#fff7e8', ground: '#6b5a45', hemi: 1.25, sun: '#fff1d6', sunI: 2.3 },
  { sky: '#ffe9cc', ground: '#7a5a3a', hemi: 1.15, sun: '#ffd9a8', sunI: 2.5 },
  { sky: '#e6fbff', ground: '#4f6b55', hemi: 1.25, sun: '#ffffff', sunI: 2.2 },
  { sky: '#9fb3e6', ground: '#1b2236', hemi: 0.85, sun: '#c4d1ff', sunI: 1.15 },
  { sky: '#9fb3e6', ground: '#1b2236', hemi: 0.8, sun: '#c4d1ff', sunI: 1.0 },
].map(item => ({ sky: new THREE.Color(item.sky), ground: new THREE.Color(item.ground), hemi: item.hemi, sun: new THREE.Color(item.sun), sunI: item.sunI }));

// What passes between chapters (in front of the scene, behind the page): raw-progress windows.
const veils = [
  { selector: '.veil-merge', from: 0.84, to: 1.0 },
  { selector: '.veil-branch', from: 1.82, to: 2.0 },
  { selector: '.veil-tag', from: 2.76, to: 2.99 },
];
// Page panels a scene label must never sit under.
const cover = '.hero-copy, .hero-portrait, .hero-bottom, .climb-note, .chapter-intro > *, .chapter-content > *, .project-card, .site-header, .journey-status, .chapter-mark, .chapter-rail';

/** A stable short "commit hash" for a skill card. */
const hashOf = (text: string) => { let value = 2166136261; for (const char of text) value = Math.imul(value ^ char.charCodeAt(0), 16777619); return (value >>> 0).toString(16).padStart(8, '0').slice(0, 7); };

export default function Journey({ paused, spot, pulse, onChapter, onProgress, onFallback }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const labels = useRef<(HTMLDivElement | null)[]>([]);
  const pausedRef = useRef(paused);
  const spotRef = useRef(spot);
  const pulseRef = useRef(pulse);
  const callbacks = useRef({ onChapter, onProgress, onFallback });
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  pausedRef.current = paused;
  spotRef.current = spot;
  pulseRef.current = pulse;
  callbacks.current = { onChapter, onProgress, onFallback };

  useEffect(() => {
    let cancelled = false;
    let cleanup = () => {};
    // Wait one frame so StrictMode's throw-away mount is cancelled before any GPU work.
    const start = requestAnimationFrame(() => { if (!cancelled) cleanup = setup(); });

    function setup() {
      const canvas = canvasRef.current!;
      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
      } catch {
        setFailed(true);
        callbacks.current.onFallback();
        return () => {};
      }
      const mobile = window.matchMedia('(max-width: 800px), (pointer: coarse)').matches;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 1.75));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = mobile ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = environment;
      scene.environmentIntensity = 0.3;

      const camera = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 220);
      const hemi = new THREE.HemisphereLight('#fff7e8', '#6b5a45', 1.2);
      const sun = new THREE.DirectionalLight('#fff1d6', 2.3);
      sun.castShadow = true;
      sun.shadow.mapSize.setScalar(mobile ? 512 : 1024);
      Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 60 });
      sun.shadow.bias = -0.0006;
      scene.add(hemi, sun, sun.target);
      const sunOffset = new THREE.Vector3(-9, 16, 8);

      const world = new THREE.Group();
      scene.add(world);
      const tree = createCommitTree(mobile);
      world.add(tree.root);
      const traveler = createTraveler();
      world.add(traveler.root);

      const flourish = createFlourishes();
      flourish.flutter(tree.tagPlates);
      if (tree.headPointer) flourish.drift([{ object: tree.headPointer, base: tree.headPointer.position.y, amplitude: 0.08 }], 1.4);
      const hop = flourish.createHop(0.35);

      // Pops by the climber's height: each skill commit as it is reached, each release tag, and the top.
      const popByHeight = createPopTriggers([
        ...tree.skillNodes.map((node, index) => ({ key: nodeHeights[index], fire: () => { flourish.pop(node); hop.play(0.7); } })),
        ...[0, 1, 2].map(index => ({ key: (tree.spots.get(`tag-${index}`)?.object.position.y ?? 0) - 1.4, fire: () => { const tag = tree.spots.get(`tag-${index}`); if (tag) flourish.pop(tag.object, 0.6); } })),
        { key: TRUNK_TOP - 0.05, fire: () => { hop.play(1.4); tree.emitWave(); flourish.pop(tree.beacon, 0.7); } },
      ]);

      // ───── Layout ─────
      let width = window.innerWidth;
      let height = window.innerHeight;
      let sideShift = 0;
      let cardSizes: { w: number; h: number }[] = [];
      let dirty = true;
      const measureCards = () => { cardSizes = cards.current.map(card => ({ w: card?.offsetWidth ?? 0, h: card?.offsetHeight ?? 0 })); };
      const resize = () => {
        width = window.innerWidth;
        height = window.innerHeight;
        renderer.setSize(width, height, false);
        const aspect = width / height;
        const half = Math.max(width <= 800 ? 8.2 : 7.4, Math.min(11, 6.4 / aspect));
        Object.assign(camera, { left: -half * aspect, right: half * aspect, top: half * 1.2, bottom: -half * 0.8 });
        camera.updateProjectionMatrix();
        // On wide screens the main chapter reads in a left column: slide the tree into the space on its right.
        const column = document.querySelector('#main .chapter-content');
        if (width > 1100 && column) {
          const right = column.getBoundingClientRect().right;
          sideShift = (((right + width) / 2 - width / 2) * (camera.right - camera.left)) / width;
        } else sideShift = 0;
        measureCards();
        dirty = true;
      };
      resize();
      document.fonts?.ready.then(() => { measureCards(); dirty = true; });

      // ───── Progress → page (CSS variables, chapter, veils) ─────
      const rootStyle = document.documentElement.style;
      const atmos = Array.from(document.querySelectorAll<HTMLElement>('.atmo'));
      const veilNodes = veils.map(veil => ({ ...veil, node: document.querySelector<HTMLElement>(veil.selector) }));
      const skyTop = new THREE.Color();
      const skyBottom = new THREE.Color();
      let night = 0;
      let chapter = -1;
      const applyProgress = (progress: number) => {
        const index = Math.min(lastChapter, Math.floor(clamp(progress, 0, lastChapter + 0.999)));
        const mix = blend(clamp(progress - index, 0, 1));
        const from = palette[index];
        const to = palette[index + 1];
        rootStyle.setProperty('--sky-top', `#${skyTop.copy(from.top).lerp(to.top, mix).getHexString()}`);
        rootStyle.setProperty('--sky-bottom', `#${skyBottom.copy(from.bottom).lerp(to.bottom, mix).getHexString()}`);
        night = from.night + (to.night - from.night) * mix;
        rootStyle.setProperty('--stars', night.toFixed(3));
        rootStyle.setProperty('--climb-fade', (1 - smooth((progress - 0.69) / 0.025)).toFixed(3));
        const light = ambience[index];
        const next = ambience[index + 1];
        hemi.color.copy(light.sky).lerp(next.sky, mix);
        hemi.groundColor.copy(light.ground).lerp(next.ground, mix);
        hemi.intensity = light.hemi + (next.hemi - light.hemi) * mix;
        sun.color.copy(light.sun).lerp(next.sun, mix);
        sun.intensity = light.sunI + (next.sunI - light.sunI) * mix;
        atmos.forEach((atmo, layer) => {
          const weight = layer === index ? (index + 1 < atmos.length ? 1 - mix : 1) : layer === index + 1 ? mix : 0;
          atmo.style.opacity = weight.toFixed(3);
          atmo.style.visibility = weight > 0.002 ? 'visible' : 'hidden';
        });
        for (const veil of veilNodes) {
          if (!veil.node) continue;
          const local = (progress - veil.from) / (veil.to - veil.from);
          const inside = local > 0 && local < 1;
          veil.node.style.visibility = inside ? 'visible' : 'hidden';
          if (inside) veil.node.style.setProperty('--v', local.toFixed(4));
        }
        const nextChapter = clamp(Math.floor(progress + 0.15), 0, lastChapter);
        if (nextChapter !== chapter) { chapter = nextChapter; callbacks.current.onChapter(chapter); }
        callbacks.current.onProgress(progress);
      };
      const driver = flourish.createScrollDriver(() => { applyProgress(driver.progress); dirty = true; });
      applyProgress(driver.progress);

      const layoutObserver = new ResizeObserver(() => { driver.refresh(); resize(); });
      [document.body, document.querySelector('main'), ...['init', 'main', 'feature', 'release'].map(id => document.getElementById(id))].forEach(element => element && layoutObserver.observe(element));
      window.addEventListener('resize', resize);
      let pointerX = 0;
      const onPointer = (event: PointerEvent) => { pointerX = (event.clientX / width - 0.5) * 2; };
      window.addEventListener('pointermove', onPointer, { passive: true });
      const onLost = (event: Event) => { event.preventDefault(); setFailed(true); callbacks.current.onFallback(); };
      canvas.addEventListener('webglcontextlost', onLost);

      // ───── State that follows the scroll ─────
      const camTarget = new THREE.Vector3();
      const goal = new THREE.Vector3();
      const runner = new THREE.Vector3();
      const runnerGoal = new THREE.Vector3();
      const previous = new THREE.Vector3();
      const projected = new THREE.Vector3();
      let stride = 0;
      let walk = 0;
      let yaw = 0;
      const startC = journeyAt(driver.progress);
      camTarget.set(0, targetY(startC), 0);
      travelerGoal(startC, runner);

      const cardShown = skillCategories.map(() => 0);
      const labelState = sceneLabels.map(label => ({ side: label.side as string, visible: false, width: 0 }));
      let activeIds = new Set<string>();
      let lastSpot: string | null = null;
      let lastPulse = pulseRef.current.count;
      let frameCount = 0;
      const covered = (x: number, y: number) => {
        if (x < 0 || y < 0 || x > width || y > height) return true;
        return !!document.elementFromPoint(x, y)?.closest(cover);
      };

      const updateCards = (progress: number, delta: number, still: boolean) => {
        const fade = 1 - smooth((progress - 0.86) / 0.06);
        const ease = still ? 1 : 1 - Math.exp(-delta / 180);
        const narrow = width < 700;
        const columns: number[][] = narrow ? [[]] : [[], []];
        cardShown.forEach((value, index) => {
          const target = progress >= cardProgress[index] && progress < 0.93 ? 1 : 0;
          let next = value + (target - value) * ease;
          if (Math.abs(target - next) < 0.002) next = target;
          cardShown[index] = next;
          if (next > 0.002) columns[narrow ? 0 : index % 2].push(index);
          else { const card = cards.current[index]; if (card) card.style.visibility = 'hidden'; }
        });
        // Wide: two columns from the top, newest first, older cards pushed down. Narrow: the newest pair stacks up
        // from the bottom edge, under the climber, so the scene above stays clear.
        const top = 88;
        const bottom = height - (narrow ? 64 : 96);
        columns.forEach((list, column) => {
          let y = narrow ? bottom : top;
          list.sort((a, b) => b - a).forEach((index, order) => {
            const card = cards.current[index];
            if (!card) return;
            const size = cardSizes[index] ?? { w: 280, h: 140 };
            const shown = cardShown[index];
            const limit = narrow && order > 1 ? 0 : 1;
            let room = 1;
            if (narrow) y -= (size.h + 10) * shown * limit;
            else room = Math.max(0, Math.min(1, 1 - (y + size.h - bottom) / (size.h * 0.6)));
            const x = narrow ? 16 : column === 0 ? 24 : width - size.w - (width > 760 ? 72 : 24);
            card.style.transform = `translate3d(${x.toFixed(1)}px, ${(y + (1 - shown) * 18).toFixed(1)}px, 0)`;
            card.style.opacity = (shown * fade * room * limit).toFixed(3);
            card.style.visibility = shown * fade * room * limit > 0.01 ? 'visible' : 'hidden';
            if (!narrow) y += (size.h + 12) * shown;
          });
        });
      };

      const updateLabels = (progress: number) => {
        const narrow = width < 700;
        sceneLabels.forEach((label, index) => {
          const node = labels.current[index];
          const state = labelState[index];
          const item = tree.spots.get(label.id);
          if (!node) return;
          const want = !!item && activeIds.has(label.id) && progress >= label.from && progress <= label.until;
          if (!want || !item) {
            if (state.visible) { node.style.visibility = 'hidden'; node.style.opacity = '0'; state.visible = false; }
            return;
          }
          projected.copy(item.anchor).applyMatrix4(item.object.matrixWorld).project(camera);
          const x = ((projected.x + 1) / 2) * width;
          const y = ((1 - projected.y) / 2) * height;
          if (!state.visible) { state.width = (node.querySelector('.label-text') as HTMLElement | null)?.offsetWidth ?? 160; }
          if (!state.visible || frameCount % 5 === 0) {
            let side: string | null = narrow ? 'top' : label.side;
            if (covered(x, y)) side = null;
            else if (!narrow) {
              const offset = 18 + state.width / 2;
              const right = !covered(x + offset, y) && x + offset * 2 < width;
              const left = !covered(x - offset, y) && x - offset * 2 > 0;
              side = label.side === 'right' ? (right ? 'right' : left ? 'left' : null) : (left ? 'left' : right ? 'right' : null);
            }
            if (!side) { node.style.visibility = 'hidden'; node.style.opacity = '0'; state.visible = false; return; }
            if (side !== state.side) { node.dataset.side = side; state.side = side; }
          }
          node.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
          node.style.visibility = 'visible';
          node.style.opacity = '1';
          state.visible = true;
        });
      };

      // ───── Frame loop (the page's only rAF; GSAP is ticked from here) ─────
      let raf = 0;
      let last = performance.now();
      let lastProgressSeen = -1;
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        if (document.hidden) { last = now; return; }
        const still = pausedRef.current;
        const progress = driver.progress;
        const c = journeyAt(progress);
        goal.set(0, targetY(c), 0);
        const weight = smooth((c - 0.55) / 0.35) * (1 - smooth((c - 1.45) / 0.4));
        goal.addScaledVector(screenRight, -sideShift * weight);
        travelerGoal(c, runnerGoal);
        const moving = camTarget.distanceToSquared(goal) > 1e-5 || runner.distanceToSquared(runnerGoal) > 1e-5 || walk > 0.01;
        // ~60 fps while something travels, ~30 fps otherwise; nothing at all when paused and settled.
        if (now - last < (moving || hop.pose.lift > 0 ? 14 : 30)) return;
        const delta = Math.min(100, now - last);
        last = now;

        const ease = still ? 1 : 1 - Math.exp(-delta / 250);
        camTarget.lerp(goal, ease);
        previous.copy(runner);
        runner.lerp(runnerGoal, ease);
        const moved = previous.distanceTo(runner);
        stride = advanceStride(stride, moved, delta / 1000, still);
        walk += ((moved > 0.0015 && !still ? 1 : 0) - walk) * (1 - Math.exp(-delta / 120));
        const dx = runner.x - previous.x;
        const dz = runner.z - previous.z;
        if (dx * dx + dz * dz > 1e-7) {
          const want = Math.atan2(dx, dz);
          const turn = Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw));
          yaw += turn * (still ? 1 : 1 - Math.exp(-delta / 90));
        }
        popByHeight(climbY(c));
        traveler.setStage(stageAt(commitsAt(progress)));
        traveler.root.position.copy(runner);
        traveler.root.rotation.y = yaw;
        traveler.pose(stride, walk, hop.pose.lift * 0.6, hop.pose.stretch);

        if (!still) {
          flourish.tick(delta);
          world.rotation.y += (pointerX * 0.035 - world.rotation.y) * (1 - Math.exp(-delta / 600));
        }
        tree.update(now, delta, night, !still);

        // What the page points at.
        const currentSpot = spotRef.current;
        if (currentSpot !== lastSpot) {
          lastSpot = currentSpot;
          const ids = currentSpot ? spotGroups[currentSpot] ?? [currentSpot] : [];
          activeIds = new Set(ids);
          if (!still) ids.forEach(id => { const item = tree.spots.get(id); if (item) flourish.pop(item.object, 0.8); });
          dirty = true;
        }
        if (pulseRef.current.count !== lastPulse) {
          lastPulse = pulseRef.current.count;
          const id = pulseRef.current.id;
          if (id === 'contact') { tree.emitWave(); flourish.pop(tree.beacon, 0.7); }
          if (id === 'fruits') tree.canopies.forEach(canopy => flourish.pop(canopy, 0.75));
          dirty = true;
        }

        if (progress !== lastProgressSeen) { lastProgressSeen = progress; dirty = true; }
        if (!(dirty || moving || !still)) return;
        dirty = false;
        frameCount++;

        camera.position.copy(camTarget).addScaledVector(cameraDir, 40);
        camera.lookAt(camTarget);
        sun.position.copy(camTarget).add(sunOffset);
        sun.target.position.copy(camTarget);
        renderer.render(scene, camera);
        updateCards(progress, delta, still);
        updateLabels(progress);
        (canvas as HTMLCanvasElement & { journeyDiagnostics?: object }).journeyDiagnostics = { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, frames: frameCount, progress };
      };

      // Upload every chapter's buffers and shaders before showing the canvas.
      let disposed = false;
      let compiled = false;
      camera.position.copy(camTarget).addScaledVector(cameraDir, 40);
      camera.lookAt(camTarget);
      renderer.compileAsync(scene, camera).catch(() => undefined).then(() => {
        compiled = true;
        if (disposed) { release(); return; }
        renderer.render(scene, camera);
        setReady(true);
        raf = requestAnimationFrame(frame);
      });

      function release() {
        const geometries = new Set<THREE.BufferGeometry>();
        const materials = new Set<THREE.Material>();
        scene.traverse(object => {
          const item = object as THREE.Mesh;
          if (item.geometry) geometries.add(item.geometry);
          if (item.material) (Array.isArray(item.material) ? item.material : [item.material]).forEach(material => materials.add(material));
        });
        geometries.forEach(geometry => geometry.dispose());
        materials.forEach(material => {
          const map = (material as THREE.MeshBasicMaterial).map;
          map?.dispose();
          material.dispose();
        });
        traveler.dispose();
        environment.dispose();
        pmrem.dispose();
        sun.shadow.map?.dispose();
        renderer.dispose();
      }

      return () => {
        disposed = true;
        cancelAnimationFrame(raf);
        layoutObserver.disconnect();
        window.removeEventListener('resize', resize);
        window.removeEventListener('pointermove', onPointer);
        canvas.removeEventListener('webglcontextlost', onLost);
        flourish.dispose();
        if (compiled) release();
      };
    }

    return () => { cancelled = true; cancelAnimationFrame(start); cleanup(); };
  }, []);

  if (failed) return null;
  return <>
    <div className={`journey-stage ${ready ? 'ready' : ''}`} role="img" aria-label="ต้นไม้ commit 3D: รากเรืองแสงใต้เกาะลอย ลำต้น main ที่มีบันได commit ป้าย tag และวง merge กิ่ง feature ที่ออกผลเป็นโปรเจกต์ และสัญญาณ release บนยอด">
      <canvas ref={canvasRef} />
    </div>
    <div className="skill-overlay" aria-hidden="true">
      {skillCategories.map((item, index) => <div key={item.name} className="skill-card" ref={node => { cards.current[index] = node; }}>
        <div className="skill-card-head">
          <span className="group-icon">{item.icon}</span>
          <div><strong>{item.name}</strong><code>{item.path}</code></div>
          <span className="commit-hash">{hashOf(item.name)}</span>
        </div>
        <ul className="skill-chips">{item.skills.map(skill => <li key={skill}>{skill}</li>)}</ul>
      </div>)}
      {sceneLabels.map((label, index) => <div key={label.id} className="scene-label" data-side={label.side} ref={node => { labels.current[index] = node; }}>
        <i className="label-dot" />
        <span className="label-text"><strong>{label.title}</strong><small>{label.note}</small></span>
      </div>)}
    </div>
  </>;
}
