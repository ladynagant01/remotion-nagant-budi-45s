// Salin Teks dari Foto — 3D bridge (45 s, Part 2). Naskah + voiceover dipakai ulang
// dari versi 2D (10 baris). Shot plan di work/PLAN.md. Kamera & DOF mengikuti
// story.ts 60 detik (sudah teruji di stills60). Semua reaksi mendarat 0-3 frame
// SEBELUM kata yang dimaksud.
//
// TIMING — SATU SUMBER DATA: semua angka frame di bawah berasal dari
// src/salinTeksData.ts (digenerate dari assets/voice-salinteks/words.json —
// VO edge-tts, SEMENTARA sampai VO ElevenLabs Lady masuk). Shot n mulai saat
// baris n mulai (lineStart); key kamera di dalam shot = awal shot + offset;
// reaksi berjangkar kata (wordFrame/wordSec). Re-timing = regenerate words.json
// via Whisper dari VO baru + jalankan words_to_ts.py — tidak ada literal frame
// yang perlu diburu di banyak tempat. TOTAL mengikuti durasi VO (SALIN_DURATION).
import { SALIN_LINES, SALIN_WORDS, SALIN_DURATION } from "../../salinTeksData";
export const FPS = 30;
export const TOTAL = Math.round(SALIN_DURATION * FPS); // 1350 frame @ 45,00 dtk
/** Frame awal baris n (1-10): shot n mulai di sini. */
export const lineStart = (n: number) => SALIN_LINES[n - 1].startFrame;
const word = (line: number, text: string) => {
  // Whisper keeps punctuation on words ("Lens.", "Salin,", "Beres!") and casing
  // varies between runs — match on the stripped lowercase form so a
  // re-transcription never breaks an anchor (old data had no punctuation).
  const norm = (s: string) => s.toLowerCase().replace(/[.,!?;:…"”'"]/g, "");
  const w = SALIN_WORDS.find((x) => x.line === line && norm(x.text) === norm(text));
  if (!w) throw new Error(`salinTeksData: kata "${text}" tidak ada di baris ${line}`);
  return w;
};
/** Frame onset kata (dibulatkan) — jangkar reaksi visual & tap ring. */
export const wordFrame = (line: number, text: string) => Math.round(word(line, text).start * FPS);
/** Detik onset kata — jangkar ekspresi di cast.ts (t dalam detik). */
export const wordSec = (line: number, text: string) => word(line, text).start;
export const D0 = 0; // floor y = 0
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- blocking ----------------
// Budi stands at the origin the whole video. Nagan walks in from screen-left 6 f
// before her line starts ("Ngapain diketik manual?") and stops at x -0.95.
// Entrance is 60 f (profile march, then front + wave until ENTER_END + 48).
export const BUDI_AT: V3 = [0, 0, 0];
export const NAGAN_HOME: V3 = [-0.95, 0, 0.25];
export const NAGAN_ENTER_START = lineStart(3) - 6; // 222
export const NAGAN_ENTER_END = NAGAN_ENTER_START + 60; // 282, front-facing from here
export const naganX = (f: number) => {
  if (f < NAGAN_ENTER_START) return -2.6; // off-frame left
  return -2.6 + (-0.95 + 2.6) * easeOut((f - NAGAN_ENTER_START) / (NAGAN_ENTER_END - NAGAN_ENTER_START));
};
export const naganAt = (f: number): V3 => [naganX(f), 0, 0.25];

// Phone on the low table (world.ts): screen texture swaps by tutorial state.
export const PHONE_AT: V3 = [1.75, 0.64, 1.35];
export const LENS_TAP = wordFrame(4, "Lens"); // 579 — tap ring 3 f sebelum sampai 17 f sesudah
export const SALIN_TAP = wordFrame(5, "Salin"); // 681

// Phone screen states. Boundaries land 2 f before the word that triggers them —
// except livetext/check, which switch 2 f after their word starts (the word must
// be heard first: "iPhone..." -> Live Text UI, "Cek..." -> angka dicek).
export type PhoneState = "photo" | "lens" | "select" | "salin" | "paste" | "livetext" | "check";
export const phoneStateAt = (f: number): PhoneState => {
  if (f < wordFrame(4, "ketuk") - 2) return "photo";
  if (f < wordFrame(5, "blok") - 2) return "lens";
  if (f < wordFrame(5, "Salin") - 2) return "select";
  if (f < wordFrame(5, "tempel") - 2) return "salin";
  if (f < wordFrame(7, "iPhone") + 2) return "paste";
  if (f < wordFrame(8, "Cek") + 2) return "livetext";
  if (f < wordFrame(9, "Gue") + 2) return "check";
  return "paste";
};

// ---------------- shots ----------------
export type Light = "night";
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: lineStart(1), b: lineStart(2), light: "night", tau: (t) => t },    // Budi hook MCU: "Capek banget! Foto tulisan segini..."
  { id: 2, a: lineStart(2), b: lineStart(3), light: "night", tau: (t) => t },  // Budi MS ribet: "Setengah jam, baru separuh halaman!"
  { id: 3, a: lineStart(3), b: lineStart(4), light: "night", tau: (t) => t },  // Nagan masuk (jalan 60 f, hadap depan + wave), two-shot
  { id: 4, a: lineStart(4), b: lineStart(5), light: "night", tau: (t) => t },  // two-shot -> PHONE INSERT: buka Google Foto, ketuk Lens
  { id: 5, a: lineStart(5), b: lineStart(6), light: "night", tau: (t) => t },  // PHONE INSERT: blok -> Salin -> tempel -> two-shot "Beres!"
  { id: 6, a: lineStart(6), b: lineStart(7), light: "night", tau: (t) => t },  // Budi CU shock: "Lah, segampang itu?!"
  { id: 7, a: lineStart(7), b: lineStart(8), light: "night", tau: (t) => t }, // two-shot -> PHONE INSERT: Live Text iPhone
  { id: 8, a: lineStart(8), b: lineStart(9), light: "night", tau: (t) => t }, // PHONE INSERT: cek angka -> two-shot
  { id: 9, a: lineStart(9), b: lineStart(10), light: "night", tau: (t) => t },// two-shot: Budi coba sendiri "langsung kesalin semua!"
  { id: 10, a: lineStart(10), b: TOTAL, light: "night", tau: (t) => t }, // two-shot CTA: "Coba sekarang, tag teman..."
];
export const XFADE: Record<number, number> = {};
export const FLASH_AT = -1; // no flash in this video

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

// shot 1: Budi MCU, head + shoulders, slight push-in; punch on "banget" (~f 6)
const S1a = (f: number) => dolly([0.35, 1.62, -2.3], [0, 1.5, 0], pushK(f, lineStart(1), 0.002, 0.005, 30), { fov: 38, roll: -0.02 });
// shot 2: MS, Budi full upper body. Look y 1.05 so his feet (y 0) stay in frame.
const S2a = (f: number) => dolly([0.55, 1.45, -3.3], [0, 1.05, 0], pushK(f, lineStart(2), 0.002), { fov: 40 });
// shot 3: two-shot — Nagan right, Budi left (the camera looks +z, so -x is screen-right); the lens
// already favours -x so she is fully in frame while she walks in, then holds
const S3a = (f: number) => dolly([-0.15, 1.55, -4.8], [-0.45, 1.15, 0.1], pushK(f, lineStart(3), 0.0015), { fov: 44 });
const S3b = (f: number) => dolly([-0.35, 1.55, -4.6], [-0.5, 1.15, 0.1], pushK(f, lineStart(3) + 30, 0.002), { fov: 43 });
// S3c: pull back to a wide once Nagan's wave ends — the two-shot frame cannot fit
// the phone table (x 1.75), so shot 3 ends on a wide holding BOTH characters AND
// the table. Frame math must use BODY edges, not centers: Nagan's card is 1.3 m
// wide (body edge x -1.6) and the table's right edge is x 2.15 — a 3.75 m span,
// so fov 58 at z -5.6. (fov 52, look x 0.45 still sliced Nagan at the right edge
// — s3d-370 QA round 1; fov 46 pan to look x 0.9 was worse: Nagan out entirely.)
// Glide starts 24 f after the entrance ends (was +48: under the 38 s VO, shot 3
// ends at lineStart(4) and the +48 glide was cut off mid-flight by the shot change).
const S3c = (f: number) => dolly([0.1, 1.7, -5.6], [0.1, 1.1, 0.6], pushK(f, NAGAN_ENTER_END + 24, 0.0015), { fov: 58 });
// shot 4: two-shot favouring Nagan, then glide to the phone insert for the Lens step.
// Insert/pull-back glides anchor to the WORD they serve (not line starts), so a
// re-timed VO keeps them: Lens glide lands 59 f before "Lens", Beres pull-back
// 11 f before "Beres", Live glide 43 f before "Live", salah pull-back 12 f before
// "salah". (Line-start offsets broke under the 38 s VO: the S5b key fell outside
// shot 5 and the S4b glide started after the Lens word.)
const S4a = (f: number) => dolly([-0.5, 1.5, -4.7], [-0.55, 1.15, 0.1], pushK(f, lineStart(4), 0.0015), { fov: 43 });
const S4b = (f: number) => dolly([1.75, 1.25, 0.65], [1.75, 0.62, 1.35], pushK(f, wordFrame(4, "Lens") - 59, 0.002), { fov: 38 });
// shot 5: phone insert (blok -> Salin -> tempel), then pull back to two-shot on "Beres!"
const S5a = (f: number) => dolly([1.75, 1.2, 0.7], [1.75, 0.62, 1.35], pushK(f, lineStart(5), 0.0012), { fov: 38 });
const S5b = (f: number) => dolly([-0.45, 1.5, -4.7], [-0.5, 1.15, 0.1], pushK(f, wordFrame(5, "Beres") - 11, 0.0015), { fov: 43 });
// shot 6: Budi CU shock — "Lah, segampang itu?!"
const S6a = (f: number) => dolly([0.3, 1.6, -2.5], [0, 1.5, 0], pushK(f, lineStart(6), 0.002, 0.005, 28), { fov: 38, roll: -0.02 });
// shot 7: two-shot, then glide to the phone for the Live Text insert
const S7a = (f: number) => dolly([-0.45, 1.5, -4.7], [-0.5, 1.15, 0.1], pushK(f, lineStart(7), 0.0015), { fov: 43 });
const S7b = (f: number) => dolly([1.75, 1.22, 0.68], [1.75, 0.62, 1.35], pushK(f, wordFrame(7, "Live") - 43, 0.002), { fov: 38 });
// shot 8: phone check insert, then pull back to two-shot on "kadang salah baca"
const S8a = (f: number) => dolly([1.75, 1.2, 0.7], [1.75, 0.62, 1.35], pushK(f, lineStart(8), 0.0015), { fov: 38 });
const S8b = (f: number) => dolly([-0.4, 1.52, -4.65], [-0.45, 1.15, 0.1], pushK(f, wordFrame(8, "salah") - 12, 0.0015), { fov: 43 });
// shot 9: two-shot, Budi tries it himself — "langsung kesalin semua!"
const S9a = (f: number) => dolly([-0.35, 1.55, -4.7], [-0.45, 1.15, 0.1], pushK(f, lineStart(9), 0.0015), { fov: 43 });
// shot 10: two-shot CTA — "Coba sekarang, tag teman..." hold to the end
const S10a = (f: number) => dolly([-0.3, 1.52, -4.6], [-0.45, 1.15, 0.1], pushK(f, lineStart(10), 0.0015), { fov: 43 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: lineStart(1), s: S1a }],
  2: [{ f: lineStart(2), s: S2a }],
  3: [
    { f: lineStart(3), s: S3a },
    { f: lineStart(3) + 30, dur: 24, s: S3b },
    { f: NAGAN_ENTER_END + 24, dur: 30, s: S3c },
  ],
  4: [
    { f: lineStart(4), s: S4a },
    { f: wordFrame(4, "Lens") - 59, dur: 30, s: S4b },
  ],
  5: [
    { f: lineStart(5), s: S5a },
    { f: wordFrame(5, "Beres") - 11, dur: 30, s: S5b },
  ],
  6: [{ f: lineStart(6), s: S6a }],
  7: [
    { f: lineStart(7), s: S7a },
    { f: wordFrame(7, "Live") - 43, dur: 28, s: S7b },
  ],
  8: [
    { f: lineStart(8), s: S8a },
    { f: wordFrame(8, "salah") - 12, dur: 28, s: S8b },
  ],
  9: [{ f: lineStart(9), s: S9a }],
  10: [{ f: lineStart(10), s: S10a }],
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
const naganLead = (): V3 => [-0.6, 1.3, 0.15];
const phoneFocus = (): V3 => [1.75, 0.64, 1.35];
export const DOF: Dof[] = [
  { f: lineStart(1), cInf: 12, focus: budiEyes },     // hook MCU: Budi sharp, room soft
  { f: lineStart(2), cInf: 8, focus: budiEyes },     // MS ribet
  { f: lineStart(3), cInf: 6, focus: twoShot },      // two-shot: entrance
  { f: lineStart(4), cInf: 6, focus: naganLead },    // two-shot, Nagan leads
  { f: wordFrame(4, "Lens") - 59, cInf: 4, focus: phoneFocus },  // phone insert: screen sharp
  { f: lineStart(5), cInf: 4, focus: phoneFocus },   // phone insert: blok/Salin/tempel
  { f: wordFrame(5, "Beres") - 11, cInf: 6, focus: twoShot },     // pull back: "Beres!"
  { f: lineStart(6), cInf: 10, focus: budiEyes },    // Budi shock CU
  { f: lineStart(7), cInf: 6, focus: twoShot },      // two-shot: iPhone
  { f: wordFrame(7, "Live") - 43, cInf: 4, focus: phoneFocus },   // phone insert: Live Text
  { f: lineStart(8), cInf: 4, focus: phoneFocus },   // phone insert: cek angka
  { f: wordFrame(8, "salah") - 12, cInf: 6, focus: twoShot },      // pull back: "kadang salah baca"
  { f: lineStart(9), cInf: 6, focus: twoShot },      // two-shot: Budi coba
  { f: lineStart(10), cInf: 6, focus: twoShot },     // two-shot CTA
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

// no foreground props in this video; tap rings for the Lens/Salin steps are placed in cast.ts
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
