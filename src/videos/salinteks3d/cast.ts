// Nagan & Budi as lit flat sprites in the night room. Same machinery as the bridge cast.ts
// (canvas pool, Actor/Fx billboards on the NOINK layer, cardShade lighting, contact blobs),
// trimmed to two characters and ten shots. Reactions land 0-3 f before their word.
// Word onsets from src/salinTeksData.ts (generated from words.json — VO edge-tts
// sementara); thresholds below anchor to words via wordSec(), so re-timing to the
// new ElevenLabs VO follows automatically. Offsets are in frames (≤1 f rounding
// vs the old hand-tuned literals, except "Wah" shot 9: grin lands 1 f later).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, NAGAN, BUDI, fxContact, fxShadow,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import { FPS, clamp01, smooth, naganAt, BUDI_AT, NAGAN_ENTER_START, NAGAN_ENTER_END, wordSec } from "./story";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

// ---------------- sprite meshes ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
const ROOTS = new Set<THREE.Object3D>();

export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false;
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false;
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    } else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0; }
  }
}

// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body" | "swing"; roll?: number; size?: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const seedOf = (i: number) => ((i * 5 + 3) % 7) + 1;
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
const sunOf = (root: THREE.Object3D) => {
  let s: THREE.DirectionalLight | null = null;
  root.traverse((o) => { if (!s && o instanceof THREE.DirectionalLight && o.castShadow) s = o; });
  return s as THREE.DirectionalLight | null;
};
const findSun = (cam: CamInfo, out: THREE.Vector3) => {
  if (cam.sun) return out.copy(cam.sun).normalize();
  let best: THREE.DirectionalLight | null = null, err = Infinity;
  for (const r of ROOTS) {
    if (!r.parent) continue;
    const s = sunOf(r);
    if (!s) continue;
    const d = tmp.copy(s.target.position).sub(cam.pos), e = Math.abs(d.dot(cam.right)) / (d.length() || 1);
    if (e < err) { err = e; best = s; }
  }
  return best ? out.copy(best.position).sub(best.target.position).normalize() : out;
};
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};
// ---------------- life: blinks and reaction timing ----------------
const LEAD = 2 / FPS;
const LID = [0.5, 1, 1, 0.5];
const lidAt = (t: number, i: number, swaps: number[] = []) => {
  const f = Math.round(t * FPS);
  for (const ts of swaps) { const k = f - Math.round((ts - LEAD) * FPS) + 1; if (k >= 0 && k < 4) return LID[k]; }
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13));
  }
  return 0;
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

type Who = { i: number; o: Outfit; okey: string };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  return {
    key, x, y, z, scale, mirror, tierKey: `${w}`,
    draw: (p) => (view.side ? bodySide(p, who.o, s2) : bodyFront(p, who.o, f2)),
    size: [w, h, k],
  };
};

// night contact blob: tight pool under the feet + soft tail away from the moon
const CONTACT: [number, number, number] = [0.1, 0.12, 0.25];
const TAIL: [number, number, number] = [0.3, 0.33, 0.5];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
  const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h;
  const tc = hexOf(TAIL, k);
  out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c,
    w: 0.72 * sc, h, flat: true, rot });
  const cc = hexOf(CONTACT, k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc,
    w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};

// ---------------- the two characters ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };

/** Budi's expression + pose per shot (t = seconds). Word onsets from words.json. */
const budi = (id: number, t: number): { expr: Expr; prop: FrontOpts["prop"]; look: number; tilt: number; facing: 0 | -1 | 1 } => {
  const L = LEAD;
  // smooth 0.3 s blend around a switch instant (head tilt eases instead of snapping)
  const blendAt = (at: number) => smooth((t - (at - 0.15)) / 0.3);
  switch (id) {
    case 1: { // hook: "Capek banget! Foto tulisan segini..." (0.00-4.60) — holds his phone while typing
      const sw = wordSec(1, "Foto") + 5 / FPS;
      return { expr: t < sw - L ? "shock" : "nervous", prop: "phone", look: 0, tilt: -3 + blendAt(sw), facing: 0 };
    }
    case 2: { // ribet: "Setengah jam, baru separuh halaman!" (5.06-7.14) — phone in hand, head sinks
      const sw = wordSec(2, "baru") - 1 / FPS;
      return { expr: t < sw - L ? "nervous" : "pained", prop: "phone", look: 0, tilt: -3 * blendAt(sw), facing: 0 };
    }
    case 3: // listening to Nagan: "Ngapain diketik manual?..." (7.60-13.07)
      if (t < wordSec(3, "tulisannya") - 2 / FPS - L) return { expr: "relief", prop: null, look: -1, tilt: 0, facing: -1 };
      return { expr: "smile", prop: null, look: -1, tilt: 0, facing: -1 }; // "tulisannya" lands: he gets it
    case 4: // listening: "Satu, buka fotonya di Google Foto. Dua, ketuk ikon Lens." (13.53-19.90)
      if (t < wordSec(4, "Lens") - 3 / FPS - L) return { expr: "relief", prop: null, look: -1, tilt: 0, facing: -1 };
      return { expr: "smile", prop: null, look: -1, tilt: 0, facing: -1 }; // "Lens" lands
    case 5: // phone insert — Budi off-frame; listening, then "Beres!" (20.36-26.59)
      if (t < wordSec(5, "Beres") - 6 / FPS - L) return { expr: "relief", prop: null, look: -1, tilt: 0, facing: -1 };
      return { expr: "grin", prop: null, look: -1, tilt: 0, facing: -1 };
    case 6: // shock CU: "Lah, segampang itu?!" (27.05-28.52)
      return { expr: "shock", prop: "handsFace", look: 0, tilt: -2, facing: 0 };
    case 7: // listening: "iPhone beda dikit: tekan tulisannya, itu Live Text." (28.98-33.25)
      if (t < wordSec(7, "Live") - 1 / FPS - L) return { expr: "relief", prop: null, look: -1, tilt: 0, facing: -1 };
      return { expr: "smile", prop: null, look: -1, tilt: 0, facing: -1 }; // "Live Text" lands
    case 8: // listening: "Cek dulu angkanya, kadang salah baca." (33.71-36.61)
      if (t < wordSec(8, "salah") - 1 / FPS - L) return { expr: "relief", prop: null, look: -1, tilt: 0, facing: -1 };
      return { expr: "smile", prop: null, look: -1, tilt: 0, facing: -1 }; // "salah" lands: he nods along
    case 9: // Budi tries it: "Gue coba sekarang. Wah, langsung kesalin semua!" (37.07-40.81) — phone in hand
      if (t < wordSec(9, "Wah") - L) return { expr: "smile", prop: "phone", look: 0, tilt: 0, facing: 0 };
      return { expr: "grin", prop: "phone", look: 0, tilt: 0, facing: 0 }; // "Wah" lands
    default: // shot 10: CTA "Coba sekarang, tag teman..." (41.27-44.70) — nodding along
      if (t < wordSec(10, "tag") - 2 / FPS - L) return { expr: "smile", prop: null, look: -1, tilt: 0, facing: -1 };
      return { expr: "grin", prop: null, look: -1, tilt: 0, facing: -1 }; // "tag" lands
  }
};

/** Nagan: walks in profile f 222-282 (60 f), then turns front, smile + wave.
 *  Her line starts f 224 ("Ngapain diketik manual?"). In later two-shots
 *  (4, 5, 7, 8, 9, 10) she stands at home, leading. */
const nagan = (id: number, f: number, t: number, cam: CamInfo): { place: Place; walking: boolean } => {
  const [x, y, z] = naganAt(f);
  const who: Who = { i: 7, o: NAGAN, okey: "nagan" };
  const L = LEAD;
  // talking beats: grin on the punchline of each of her blocks
  const expr: Expr =
    id === 4 && t >= wordSec(4, "Lens") - 3 / FPS - L ? "grin" : // "ketuk ikon Lens"
    id === 5 && t >= wordSec(5, "Beres") - 6 / FPS - L ? "grin" : // "Beres!"
    id === 7 && t >= wordSec(7, "Live") - 1 / FPS - L ? "grin" : // "Live Text"
    id === 10 && t >= wordSec(10, "tag") - 2 / FPS - L ? "grin" : // "tag teman"
    "smile";
  if (id === 3 && f < NAGAN_ENTER_END) {
    const phase = ((f - NAGAN_ENTER_START) / 15) % 1;
    const so: SideOpts = { mode: "march", phase, expr, blink: lidAt(t, 7), stride: 0.9 };
    // she walks toward +x = screen-left, so mirror the (screen-right-facing) side view
    return { place: person(cam, who, x, y, z, { side: true, mirror: true }, {}, so), walking: true };
  }
  const waving = id === 3 && f >= NAGAN_ENTER_END && f < NAGAN_ENTER_END + 48;
  // wave arm ramps up over 12 f so it doesn't snap from rest to full wave
  const waveK = waving ? smooth((f - NAGAN_ENTER_END) / 12) : 0;
  const fo: FrontOpts = { mode: "stand", expr, blink: lidAt(t, 7), facing: 1, look: 1, wave: waving ? q(Math.sin(t * 9) * waveK, 30) : undefined };
  return { place: person(cam, who, x, y, z, { side: false, mirror: false }, fo, {}), walking: false };
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const f = Math.round(t * FPS);
  findSun(cam, SUN);
  // gentle breathing bob (±1 cm, 0.3 Hz) so standing characters are never frozen —
  // applied to the card position, not the drawing, so it costs no canvas redraw
  const idleBob = 0.01 * Math.sin(t * 2 * Math.PI * 0.3);
  // Budi
  const b = budi(id, t);
  const fo: FrontOpts = { mode: "stand", expr: b.expr, prop: b.prop, look: b.look, tilt: b.tilt, facing: b.facing,
    blink: lidAt(t, 3, id === 1 ? [wordSec(1, "Capek"), wordSec(1, "Foto") + 5 / FPS] : id === 2 ? [wordSec(2, "baru") - 1 / FPS] : id === 6 ? [wordSec(6, "Lah")] : id === 9 ? [wordSec(9, "Wah")] : []) };
  const bp = person(cam, { i: 3, o: BUDI, okey: "budi" }, BUDI_AT[0], BUDI_AT[1], BUDI_AT[2], { side: false, mirror: false }, fo, {});
  bp.y += idleBob;
  out.places.push(bp);
  blob(out, BUDI_AT[0], BUDI_AT[1], BUDI_AT[2]);
  // Nagan (two-shots: 3 entrance, 4, 5, 7, 8, 9, 10)
  if ([3, 4, 5, 7, 8, 9, 10].includes(id)) {
    const n = nagan(id, f, t, cam);
    if (!n.walking) n.place.y += 0.01 * Math.sin((t + 1.3) * 2 * Math.PI * 0.3); // offset phase: not in sync with Budi
    out.places.push(n.place);
    blob(out, naganAt(f)[0], 0, naganAt(f)[2]);
  }
  // Tap ripples now live ON the phone screen (world.ts drawOne) — they land exactly
  // on the Lens/Salin buttons by construction; the old 3D billboard ring at the
  // phone centre was removed (it floated mid-phone and never touched a button).
  return out;
};
export { FPS };
