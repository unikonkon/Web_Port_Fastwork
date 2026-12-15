/** Scroll → journey progress → the numbers the visitor sees (version + commits). Free of three.js so App can use it
 *  before the 3D bundle loads. Change the chapter list here and every other module follows. */
export const chapterIds = ['init', 'main', 'feature', 'release'] as const;
export type ChapterId = typeof chapterIds[number];
export const lastChapter = chapterIds.length - 1;
/** Progress after the last chapter's section: it never travels past this. */
export const lastProgress = chapterIds.length - 0.3;

/** Semantic version shown at each station (N chapters + "beyond"). */
export const versions = [0.1, 1.0, 2.0, 3.0, 4.0];
/** Commit count shown at each station — the shared unit that times events across modules. */
export const commits = [1, 320, 980, 1720, 2600];

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
export const smooth = (t: number) => { const x = clamp(t, 0, 1); return x * x * (3 - 2 * x); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Inside a chapter the camera drifts (first 70% of its scroll); the real travel happens in the gap before the next one. */
export const travel = (f: number) => (f < 0.7 ? (f / 0.7) * 0.2 : 0.2 + 0.8 * smooth((f - 0.7) / 0.3));
/** Backdrop colour blend: hold the chapter colour, then cross-fade during the last 40%. */
export const blend = (f: number) => (f < 0.6 ? 0 : smooth((f - 0.6) / 0.4));

/** Raw progress → camera-space progress (`c`): chapter index + travelled fraction. */
export function journeyAt(progress: number) {
  const q = clamp(progress, 0, versions.length - 1);
  const index = Math.min(Math.floor(q), versions.length - 2);
  return index + travel(q - index);
}
/** Value of a per-station table at camera-space progress `c`. */
export function stationValue(table: readonly number[], c: number) {
  const q = clamp(c, 0, table.length - 1);
  const index = Math.min(Math.floor(q), table.length - 2);
  return lerp(table[index], table[index + 1], q - index);
}

export const versionAt = (progress: number) => stationValue(versions, journeyAt(progress));
export const commitsAt = (progress: number) => stationValue(commits, journeyAt(progress));

export function formatVersion(value: number) {
  const tenths = Math.floor(value * 100 + 1e-6);
  return `v${Math.floor(tenths / 100)}.${Math.floor(tenths / 10) % 10}.${tenths % 10}`;
}
export const formatCommits = (count: number) => `${Math.round(count).toLocaleString('en-US')}`;

/** Walk cadence follows the distance actually covered, capped at two gait cycles per second. */
export function advanceStride(stride: number, distance: number, seconds: number, paused: boolean) {
  if (paused) return stride;
  return stride + Math.min(Math.max(0, distance) * 9, Math.max(0, seconds) * Math.PI * 4);
}

export type ChapterBounds = ({ top: number; bottom: number } | null)[];
export function readChapterBounds(): ChapterBounds {
  return chapterIds.map(id => {
    const element = document.getElementById(id);
    if (!element) return null;
    const rect = element.getBoundingClientRect();
    return { top: rect.top + window.scrollY, bottom: rect.bottom + window.scrollY };
  });
}

/** Same mapping as the GSAP scroll driver, for code that needs the value without it. */
export function measureProgress(bounds = readChapterBounds(), anchor = window.scrollY + window.innerHeight * 0.38) {
  for (let index = 0; index < bounds.length; index++) {
    const section = bounds[index];
    if (!section) continue;
    if (anchor < section.top) return index === 0 ? 0 : index;
    if (anchor < section.bottom) return index + (0.7 * (anchor - section.top)) / Math.max(1, section.bottom - section.top);
    const next = bounds[index + 1];
    if (next && anchor < next.top) return index + 0.7 + (0.3 * (anchor - section.bottom)) / Math.max(1, next.top - section.bottom);
  }
  return lastProgress;
}
