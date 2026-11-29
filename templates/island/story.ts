// Case #001 "The Crew Who Turned Their Warship Into an Island": shots timed to the voice
// (stories/case-001-island-ship/voice/words.json, 56.3 s). One world (world.ts) posed per frame from this timeline.
export const FPS = 30;
export const TOTAL = 1716; // 57.2 s: voice ends at 56.27 s, ~1 s tail on the last look to camera
export type V3 = [number, number, number];
export type Light = "day" | "golden" | "night";
export type ShotDef = { id: number; a: number; b: number; light: Light; note: string };

const F = (s: number) => Math.round(s * FPS);
// shot boundaries a few frames before the first word of each beat (reaction and cut land with the word)
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: F(4.1), light: "night", note: "HOOK: jungle island sliding at night, Witness drops notebook" },
  { id: 2, a: F(4.1), b: F(11.4), light: "day", note: "Java 1942, harbour emptying, smoke on the horizon" },
  { id: 3, a: F(11.4), b: F(18.73), light: "day", note: "the tiny minesweeper at the quay, alone" },
  { id: 4, a: F(18.73), b: F(22.85), light: "day", note: "enemy planes, no chance, Witness doubt" },
  { id: 5, a: F(22.85), b: F(25.73), light: "day", note: "the crew grabs axes" },
  { id: 6, a: F(25.73), b: F(31.43), light: "day", note: "foliage covers the ship, Witness sigh" },
  { id: 7, a: F(31.43), b: F(35.1), light: "day", note: "anchored among islands, planes pass" },
  { id: 8, a: F(35.1), b: F(37.33), light: "night", note: "at night the island sails, Witness side glance" },
  { id: 9, a: F(37.33), b: F(48.93), light: "day", note: "THE NOTEBOOK (2D overlay)" },
  { id: 10, a: F(48.93), b: TOTAL, light: "day", note: "Geraldton: an island parks at the quay" },
];
export const NOTEBOOK = 9;
/** crossfades (frames) at place/time changes; white flash after the hook */
export const XFADE: Record<number, number> = { 8: 6, 10: 8 };
export const FLASH_AT = F(4.1);

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- places (world layout, metres; sea level y = 0) ----------------
export const QUAY_Y = 1.6;
export const JAVA: V3 = [0, 0, 0];          // harbour quay along x, edge at z = -4, ship moored at z = 0
export const ARCHI: V3 = [600, 0, 0];       // archipelago: three real islands + the ship-island
export const GERALDTON: V3 = [-600, 0, 0];  // the Australian quay at dawn
export const ISLANDS: { at: V3; r: number; seed: number }[] = [
  { at: [ARCHI[0] - 46, 0, ARCHI[2] - 40], r: 15, seed: 1 },
  { at: [ARCHI[0] + 40, 0, ARCHI[2] - 55], r: 20, seed: 2 },
  { at: [ARCHI[0] - 95, 0, ARCHI[2] - 70], r: 13, seed: 3 },
  { at: [ARCHI[0] + 120, 0, ARCHI[2] - 90], r: 24, seed: 4 },
];

// ---------------- story state per shot ----------------
/** where the ship is, its heading (rad about y, 0 = bow toward +x) and how much foliage covers it (0..1) */
export const shipAt = (id: number, t: number): { pos: V3; yaw: number; cover: number } => {
  const s = SHOTS[id - 1], u = (t * FPS - s.a) / (s.b - s.a);
  switch (id) {
    case 1: return { pos: [ARCHI[0] - 20 + 2.2 * t, 0, ARCHI[2] + 20], yaw: 0, cover: 1 };
    case 2: case 3: case 4: case 5: return { pos: [JAVA[0], 0, JAVA[2]], yaw: 0, cover: 0 };
    case 6: return { pos: [ARCHI[0], 0, ARCHI[2] - 5], yaw: 0.25, cover: smooth((u - 0.05) / 0.85) };
    case 7: return { pos: [ARCHI[0], 0, ARCHI[2] - 5], yaw: 0.25, cover: 1 };
    case 8: return { pos: [ARCHI[0] - 30 + 2.4 * (t - 35.1), 0, ARCHI[2] + 30], yaw: 0, cover: 1 };
    case 10: return { pos: [GERALDTON[0] - 90 + 90 * smooth(u / 0.48), 0, GERALDTON[2]], yaw: 0, cover: 1 };
    default: return { pos: [ARCHI[0], 0, ARCHI[2] - 5], yaw: 0.25, cover: 1 };
  }
};

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Key = { at: number; cam: Partial<Cam> & { pos: V3; look: V3 } };
const full = (c: Partial<Cam> & { pos: V3; look: V3 }): Cam => ({ fov: 40, roll: 0, ...c });
const lerpCam = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const add = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
const J = JAVA, A = ARCHI, G = GERALDTON;
/** per shot: keys at fractions of the shot (0..1); the camera glides between them (slow push-ins, no hand-held float) */
const CAMS: Record<number, Key[]> = {
  1: [{ at: 0, cam: { pos: add(A, [-33, 2.8, 96]), look: add(A, [-11, 3.6, 20]), fov: 44 } },
      { at: 1, cam: { pos: add(A, [-32.4, 2.7, 94]), look: add(A, [-10, 3.6, 20]), fov: 42 } }],
  2: [{ at: 0, cam: { pos: add(J, [-30, 16, 40]), look: add(J, [10, 2, -10]), fov: 50 } },
      { at: 1, cam: { pos: add(J, [-24, 12, 34]), look: add(J, [10, 2, -10]), fov: 46 } }],
  3: [{ at: 0, cam: { pos: add(J, [44, 8, 36]), look: add(J, [4, 3.5, 0]), fov: 46 } },
      { at: 0.55, cam: { pos: add(J, [38, 7, 31]), look: add(J, [4, 3.5, 0]), fov: 44 } },
      { at: 0.7, cam: { pos: add(J, [-10, 46, 80]), look: add(J, [0, 0, -4]), fov: 44 } },
      { at: 1, cam: { pos: add(J, [-10, 52, 90]), look: add(J, [0, 0, -4]), fov: 44 } }],
  4: [{ at: 0, cam: { pos: add(J, [-26, 3.6, 7]), look: add(J, [-12, 8.5, -6]), fov: 52 } },
      { at: 1, cam: { pos: add(J, [-25, 3.5, 6.2]), look: add(J, [-12, 9.5, -6]), fov: 50 } }],
  5: [{ at: 0, cam: { pos: add(J, [-12, 3.6, -16]), look: add(J, [2, 2.6, -7]), fov: 44 } },
      { at: 1, cam: { pos: add(J, [-10.5, 3.4, -15]), look: add(J, [2, 2.6, -7]), fov: 42 } }],
  6: [{ at: 0, cam: { pos: add(A, [40, 5, 52]), look: add(A, [0, 3.5, -5]), fov: 46 } },
      { at: 1, cam: { pos: add(A, [37, 4.7, 48]), look: add(A, [0, 3.5, -5]), fov: 44 } }],
  7: [{ at: 0, cam: { pos: add(A, [-20, 26, 90]), look: add(A, [5, 2, -40]), fov: 44 } },
      { at: 1, cam: { pos: add(A, [-16, 24, 82]), look: add(A, [5, 2, -40]), fov: 42 } }],
  8: [{ at: 0, cam: { pos: add(A, [-21, 3, 96]), look: add(A, [-8, 4, 25]), fov: 44, roll: 0 } },
      { at: 1, cam: { pos: add(A, [-20.6, 2.9, 94.5]), look: add(A, [-8, 4, 25]), fov: 42, roll: 0.04 } }],
  9: [{ at: 0, cam: { pos: add(A, [0, 120, 30]), look: add(A, [0, 0, -30]), fov: 40 } }],
  10: [{ at: 0, cam: { pos: add(G, [40, 9, 80]), look: add(G, [-48, 4, -4]), fov: 46 } },
       { at: 0.5, cam: { pos: add(G, [36, 8, 70]), look: add(G, [-6, 4, -4]), fov: 44 } },
       { at: 0.55, cam: { pos: add(G, [-32, 3.6, -9]), look: add(G, [0, 3.0, -4]), fov: 48 } },
       { at: 0.78, cam: { pos: add(G, [17.6, 3.0, -14]), look: add(G, [15, 2.8, -5]), fov: 40 } },
       { at: 1, cam: { pos: add(G, [17.2, 2.95, -12.6]), look: add(G, [15, 2.8, -5]), fov: 38 } }],
};
/** cuts inside a shot (key index that starts with a hard cut instead of a glide) */
const CUTS: Record<number, number[]> = { 3: [2], 10: [2, 3] };
export const camAt = (id: number, f: number): Cam => {
  const s = SHOTS[id - 1], keys = CAMS[id], u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  let i = 0; while (i + 1 < keys.length && u >= keys[i + 1].at) i++;
  if (i + 1 >= keys.length) return full(keys[i].cam);
  const nxt = keys[i + 1];
  const span = nxt.at - keys[i].at, k = (u - keys[i].at) / span;
  if (CUTS[id]?.includes(i + 1)) return lerpCam(full(keys[i].cam), full(keys[i].cam), 0); // hold until the cut
  return lerpCam(full(keys[i].cam), full(nxt.cam), glide(k));
};
/** focus on the Witness where he is the foreground subject (hook, night glance); else on the camera look point */
const WITNESS_AT: Record<number, V3> = { 1: [ARCHI[0] - 30.2, 2.2, ARCHI[2] + 86], 8: [ARCHI[0] - 18.2, 2.2, ARCHI[2] + 86.5] };
export const dofAt = (f: number) => {
  const id = shotAt(f).id, w = WITNESS_AT[id];
  return { cInf: id === 3 || id === 5 ? 10 : id === 10 ? 4 : id === 1 || id === 8 ? 3 : 0, focus: w ? ((_f: number) => w) : undefined };
};
