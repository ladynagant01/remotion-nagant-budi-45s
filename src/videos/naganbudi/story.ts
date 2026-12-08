// Nagan & Budi — 15 s bridge test (0-15 s of the WA Tanpa Simpan Nomor voiceover).
// Same camera grammar as the bridge short: smootherstep glides 18-40 f, hard cuts on big reframes,
// every hold creeps (push-in), reactions land 0-3 f before their word. Night room, one light: "night".
export const FPS = 30;
export const TOTAL = 450;
export const D0 = 0; // floor y = 0
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- blocking ----------------
// Budi stands at the origin the whole test. Nagan walks in from screen-left at f 394 (13.13 s, her line
// "Eh, ngapain sih repot-repot disimpen?" starts 13.15 s) and stops at x -0.95.
export const BUDI_AT: V3 = [0, 0, 0];
export const NAGAN_HOME: V3 = [-0.95, 0, 0.25];
export const naganX = (f: number) => {
  if (f < 394) return -2.6; // off-frame left
  return -2.6 + (-0.95 + 2.6) * easeOut((f - 394) / 30);
};
export const naganAt = (f: number): V3 => [naganX(f), 0, 0.25];

// ---------------- shots ----------------
export type Light = "night";
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 168, light: "night", tau: (t) => t },   // Budi hook MCU: "kontak hape gue penuh..."
  { id: 2, a: 168, b: 300, light: "night", tau: (t) => t }, // Budi MS ribet: "Harus simpan nomor dulu... Ribet banget."
  { id: 3, a: 300, b: 394, light: "night", tau: (t) => t }, // Budi tanya, closer: "Lah, emang bisa chat tanpa simpan nomor?"
  { id: 4, a: 394, b: TOTAL, light: "night", tau: (t) => t }, // Nagan masuk, two-shot: "Eh, ngapain sih repot-repot disimpen?"
];
export const XFADE: Record<number, number> = {};
export const FLASH_AT = -1; // no flash in this test

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });

// shot 1: Budi MCU, head + shoulders, slight push-in; punch on "penuh" (~f 60)
const S1a = (f: number) => dolly([0.35, 1.62, -2.3], [0, 1.5, 0], pushK(f, 0, 0.002, 0.005, 30), { fov: 38, roll: -0.02 });
// shot 2: MS, Budi full upper body, closer than the first pass (was 4.3 m: he read tiny on a huge rug).
// Look y 1.05 so his feet (y 0) stay in frame.
const S2a = (f: number) => dolly([0.55, 1.45, -3.3], [0, 1.05, 0], pushK(f, 168, 0.002), { fov: 40 });
// shot 3: closer on the question, roll 3 deg; look y 1.15 keeps the feet in frame
const S3a = (f: number) => dolly([0.25, 1.58, -3.1], [0, 1.15, 0], pushK(f, 300, 0.0025, 0.005, 28), { fov: 38, roll: 0.03 });
// shot 4: two-shot — Nagan right, Budi left (the camera looks +z, so -x is screen-right); the lens
// already favours -x so she is fully in frame while she walks in, then holds
const S4a = (f: number) => dolly([-0.15, 1.55, -4.8], [-0.45, 1.15, 0.1], pushK(f, 394, 0.0015), { fov: 44 });
const S4b = (f: number) => dolly([-0.35, 1.55, -4.6], [-0.5, 1.15, 0.1], pushK(f, 410, 0.002), { fov: 43 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 168, s: S2a }],
  3: [{ f: 300, s: S3a }],
  4: [
    { f: 394, s: S4a },
    { f: 410, dur: 24, s: S4b },
  ],
};

export const camAt = (id: number, f: number): Cam => run(CAMS[id], f);
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};

// ---------------- lens: depth of field ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
const budiEyes = (): V3 => [0, 1.52, 0];
const twoShot = (): V3 => [-0.35, 1.3, 0.1];
export const DOF: Dof[] = [
  { f: 0, cInf: 12, focus: budiEyes },   // hook MCU: Budi sharp, room soft
  { f: 168, cInf: 8, focus: budiEyes },  // MS ribet
  { f: 300, cInf: 10, focus: budiEyes }, // question CU
  { f: 394, cInf: 6, focus: twoShot },   // two-shot: both readable
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f);
  return d.focus ? d.focus(f) : camAt(id, f).look;
};

// no foreground props in this test
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
