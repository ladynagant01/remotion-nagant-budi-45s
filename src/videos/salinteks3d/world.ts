// The night room as one three.js scene: indigo-teal sky, moonlit window, warm practical lamp,
// dark floor + rug, a low table with a glowing phone, and the Nagan/Budi cast.
// update(id, f, camera) poses everything for shot `id` at frame f (pure function of id + f).
// Reuses the bridge post chain (ink -> lens DOF -> bloom -> neutral tone map -> grade) and the
// cast pool (Pool/Actor/Fx); the bridge/town/river geometry is NOT used here.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, Kit } from "./build";
import { ctex, stoneHD } from "./paint";
import { LIGHTS, LOOK } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, camAt, phoneStateAt, wordFrame, clamp01, type PhoneState } from "./story";

export const loadKit = (): Promise<Kit> => Promise.resolve({}); // no Kenney GLBs in the room

/** window glass: indigo night sky + moon + stars, painted once (unlit, so it stays readable) */
const windowTex = () => ctex("nightWindow", 512, 640, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 640);
  gr.addColorStop(0, "#0a1230"); gr.addColorStop(0.55, "#16294e"); gr.addColorStop(1, "#1d3a4d");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 640);
  g.fillStyle = "#e8f0ff";
  g.beginPath(); g.arc(350, 150, 52, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#c9d8f2";
  g.beginPath(); g.arc(332, 138, 12, 0, Math.PI * 2); g.arc(368, 168, 9, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#ffffff";
  for (const [x, y, r] of [[80, 90, 3], [150, 200, 2.5], [230, 80, 2], [420, 300, 3], [90, 330, 2], [300, 420, 2.5], [460, 120, 2], [180, 480, 3]] as const) {
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  // distant rooftops silhouette
  g.fillStyle = "#0a1428";
  g.beginPath(); g.moveTo(0, 640); g.lineTo(0, 520); g.lineTo(120, 470); g.lineTo(200, 520); g.lineTo(320, 460); g.lineTo(420, 520); g.lineTo(512, 480); g.lineTo(512, 640); g.closePath(); g.fill();
});

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private lamp: THREE.PointLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#16283d", 8, 60);
  private phoneCv: HTMLCanvasElement; private phoneCtx: CanvasRenderingContext2D; private phoneTex: THREE.CanvasTexture;
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor(_kit: Kit) {
    const R = this.root;
    // ---- sky (same 5-stop shader as the bridge) ----
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);
    this.hemi = new THREE.HemisphereLight("#2a3f66", "#1a2a33", 0.6);
    this.sun = new THREE.DirectionalLight("#bcd2ff", 1.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);
    // warm practical lamp (right side of the room)
    this.lamp = new THREE.PointLight("#ffb36b", 14, 9, 1.8);
    this.lamp.position.set(2.6, 1.9, 0.6);
    R.add(this.lamp);

    // ---- room (static batch) ----
    const b = new Batch();
    const M = {
      floor: lam("roomFloor", () => ({ map: stoneHD("roomFloor", ["#1d3a44", "#1a343e", "#22424c", "#18303a"], "#101f26") })),
      wall: lam("roomWall", () => ({ map: stoneHD("roomWall", ["#232c4a", "#202842", "#283052", "#1e2540"], "#141a30") })),
      wood: lam("roomWood", () => ({ color: "#4a3226" })),
      woodDark: lam("roomWoodDark", () => ({ color: "#2e2018" })),
      rug: lam("roomRug", () => ({ color: "#33222c" })),
      frame: lam("roomFrame", () => ({ color: "#3a2a1c" })),
    };
    const quadUp = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = D0) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
      g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
      return g;
    };
    // floor 16 x 12 m
    b.add(quadUp(-8, 8, -6, 6, 8, 6), M.floor);
    // back wall (z = +3.2) + side walls, 5.5 m high (3.4 m showed a hard sky edge over the wall top)
    b.add(boxGeo(V(-8, 0, 3.2), V(8, 5.5, 3.35), 2), M.wall);
    b.add(boxGeo(V(-8, 0, -6), V(-7.85, 5.5, 3.2), 2), M.wall);
    b.add(boxGeo(V(7.85, 0, -6), V(8, 5.5, 3.2), 2), M.wall);
    // rug under the characters (was r 2.2, then 1.4: still swallowed the lower
    // frame in the two-shot — 1.05 keeps it under their feet only)
    const rug = new THREE.CircleGeometry(1.05, 40); rug.rotateX(-Math.PI / 2);
    b.add(rug, M.rug, new THREE.Matrix4().makeTranslation(-0.1, 0.012, 0.3));
    // low table right of Budi (phone lives here)
    b.add(boxGeo(V(1.35, 0.55, 1.05), V(2.15, 0.62, 1.65), 0), M.wood);
    for (const [lx, lz] of [[1.4, 1.1], [2.1, 1.1], [1.4, 1.6], [2.1, 1.6]] as const)
      b.add(boxGeo(V(lx, 0, lz), V(lx + 0.06, 0.55, lz + 0.06), 0), M.woodDark);
    // lamp stand right side: pole + shade
    b.add(boxGeo(V(2.55, 0, 0.55), V(2.65, 1.7, 0.65), 0), M.woodDark);
    const shade = new THREE.ConeGeometry(0.32, 0.3, 20, 1, true); shade.translate(0, 0.15, 0);
    b.add(shade, lam("roomShade", () => ({ color: "#c98a4b", side: THREE.DoubleSide })), new THREE.Matrix4().makeTranslation(2.6, 1.7, 0.6));
    b.add(boxGeo(V(2.45, 1.68, 0.45), V(2.75, 1.72, 0.75), 0), M.woodDark);
    // window frame on the back wall, left of centre (moonlight source).
    // Shifted 0.8 m further screen-right (x -3.9..-2.5, was -3.1..-1.7): in the MS shot the
    // frame's right bar used to peek in as a brown strip at the frame edge; the first 0.5 m shift
    // still left a sliver in the wide two-shot, so it moved another 0.3 m — now fully out.
    for (const [x0, x1, y0, y1] of [[-3.9, -2.5, 1.1, 1.26], [-3.9, -2.5, 2.54, 2.7], [-3.9, -3.24, 1.1, 2.7], [-2.66, -2.5, 1.1, 2.7]] as const)
      b.add(boxGeo(V(x0, y0, 3.18), V(x1, y1, 3.3), 0), M.frame);
    b.add(boxGeo(V(-3.28, 1.1, 3.18), V(-3.22, 2.7, 3.3), 0), M.frame); // mullion
    b.add(boxGeo(V(-3.9, 1.82, 3.18), V(-2.5, 1.88, 3.3), 0), M.frame); // transom
    // a shelf with books, far left, for depth
    b.add(boxGeo(V(-5.6, 1.0, 3.1), V(-4.2, 1.06, 3.3), 0), M.wood);
    for (let i = 0; i < 6; i++)
      b.add(boxGeo(V(-5.5 + i * 0.2, 1.06, 3.12), V(-5.36 + i * 0.2, 1.06 + 0.28 + (i % 3) * 0.05, 3.28), 0),
        lam(`roomBook${i}`, () => ({ color: ["#7a3b4a", "#3b6a7a", "#b5653f", "#5d7a3a", "#8c3b4a", "#3f6fb5"][i] })));
    b.build(R);
    // window glass (unlit painted night sky + moon) + glowing phone screen (unlit)
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.6),
      new THREE.MeshBasicMaterial({ map: windowTex() }));
    glass.position.set(-3.2, 1.9, 3.19); glass.layers.set(NOINK);
    R.add(glass);
    // glowing phone screen — dynamic CanvasTexture, one drawing per tutorial state
    // (photo -> lens -> select -> salin -> paste -> livetext -> check), swapped by
    // phoneStateAt(f) in story.ts. Texture rotated 180 deg: the plane lies flat with
    // its +y edge toward the insert camera, so without the rotation the text would
    // read upside-down from the camera.
    this.phoneCv = document.createElement("canvas");
    this.phoneCv.width = 512; this.phoneCv.height = 1024;
    this.phoneCtx = this.phoneCv.getContext("2d")!;
    this.phoneTex = new THREE.CanvasTexture(this.phoneCv);
    this.phoneTex.colorSpace = THREE.SRGBColorSpace;
    this.phoneTex.center.set(0.5, 0.5); this.phoneTex.rotation = Math.PI;
    this.drawPhone(0);
    const phone = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.32),
      new THREE.MeshBasicMaterial({ map: this.phoneTex }));
    phone.position.set(1.75, 0.645, 1.35); phone.rotation.set(-Math.PI / 2 + 0.03, 0, 0.12); phone.layers.set(NOINK);
    // NOTE: the screen must lie almost flat — at -PI/2+0.25 the near half sank below the
    // phone-body top (0.6375) and was hidden, so only ~45% of the canvas showed.
    R.add(phone);
    const phoneBody = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.015, 0.34),
      new THREE.MeshLambertMaterial({ color: "#101014" }));
    phoneBody.position.set(1.75, 0.63, 1.35); phoneBody.rotation.y = 0.12;
    R.add(phoneBody);
  }

  /** Phone screen for the tutorial insert shots (canvas 512x1024, redrawn EVERY frame).
   * WA-style living screen: progressive reveals, blinking cursor, pulsing buttons,
   * press-scale on taps, 6-frame crossfades between states. Boundaries come from
   * story.ts word anchors so a re-timed VO keeps them. */
  private phoneState: PhoneState | null = null;
  private stateBoundaries(): number[] {
    // frames where the phone state changes (photo starts at 0) — must mirror phoneStateAt
    return [0, wordFrame(4, "ketuk") - 2, wordFrame(5, "blok") - 2, wordFrame(5, "Salin") - 2,
      wordFrame(5, "tempel") - 2, wordFrame(7, "iPhone") + 2, wordFrame(8, "Cek") + 2, wordFrame(9, "Gue") + 2];
  }
  private phoneStateStart(f: number): number {
    let s = 0;
    for (const b of this.stateBoundaries()) if (f >= b) s = b;
    return s;
  }
  private drawPhone(f: number) {
    const state = phoneStateAt(f);
    const fade = clamp01((f - this.phoneStateStart(f)) / 6);
    const prev = this.phoneState;
    if (fade < 1 && prev !== null && prev !== state) {
      this.drawOne(prev, f, 1 - fade); // outgoing state fades out
      this.drawOne(state, f, fade); // incoming state fades in
    } else {
      this.drawOne(state, f, 1);
    }
    this.phoneState = state;
    this.phoneTex.needsUpdate = true;
  }
  /** Draw one phone state at frame f with the given alpha (0..1). All animation
   * is a pure function of f so stills stay deterministic. */
  private drawOne(state: PhoneState, f: number, alpha: number) {
    const g = this.phoneCtx, W = 512, H = 1024;
    g.save(); g.globalAlpha = alpha;
    g.textBaseline = "middle"; g.textAlign = "left";
    const rr = (x: number, y: number, w: number, h: number, r: number) => {
      g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
      g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
    };
    const NOTE = ["Beras 5 kg", "Gula 2 kg", "Kopi 1 bungkus"];
    // cream paper note — same content as the 2D version's NotePhoto.
    // n = how many rows are highlighted (0..4: 3 items + TOTAL) — revealed
    // progressively while Nagan says "blok teksnya"
    const noteCard = (n: number) => {
      g.fillStyle = "#fffbe6"; rr(24, 140, 464, 580, 28); g.fill();
      g.fillStyle = "#1f2937"; g.font = "bold 54px sans-serif";
      g.fillText("BELANJA", 52, 212);
      g.font = "44px sans-serif"; g.fillStyle = "#334155";
      NOTE.forEach((t, i) => {
        const y = 300 + i * 68;
        if (i < n) { g.fillStyle = "#facc15"; g.fillRect(40, y - 32, 432, 58); g.fillStyle = "#334155"; }
        g.fillText(t, 52, y);
      });
      const ty = 514;
      if (n >= 4) { g.fillStyle = "#facc15"; g.fillRect(40, ty - 32, 432, 58); g.fillStyle = "#1f2937"; }
      g.font = "bold 48px sans-serif";
      g.fillText("TOTAL Rp 87.500", 52, ty);
    };
    const photoChrome = (title: string) => {
      g.fillStyle = "#f8f9fa"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#ffffff"; g.fillRect(0, 0, W, 60);
      g.fillStyle = "#5f6368"; g.font = "26px sans-serif";
      g.fillText("21.15", 24, 30);
      g.fillStyle = "#ffffff"; g.fillRect(0, 60, W, 64);
      g.fillStyle = "#202124"; g.font = "bold 34px sans-serif";
      g.fillText(title, 24, 92);
    };
    const CHAT_LINES: [string, number, boolean][] = [
      ["BELANJA", 210, true], ["Beras 5 kg", 268, false], ["Gula 2 kg", 322, false],
      ["Kopi 1 bungkus", 376, false], ["TOTAL Rp 87.500", 440, true],
    ];
    const chatBase = (checkTotal: boolean, lines: number, cursor: boolean) => {
      g.fillStyle = "#0b141a"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#075e54"; g.fillRect(0, 0, W, 110);
      g.beginPath(); g.arc(48, 55, 30, 0, Math.PI * 2); g.fillStyle = "#d9fdd3"; g.fill();
      g.fillStyle = "#25d366"; g.font = "bold 30px sans-serif"; g.textAlign = "center"; g.fillText("C", 48, 56); g.textAlign = "left";
      g.fillStyle = "#ffffff"; g.font = "bold 40px sans-serif"; g.fillText("Catatan", 90, 48);
      g.fillStyle = "#bfe3d8"; g.font = "28px sans-serif"; g.fillText("online", 90, 86);
      if (lines >= 1) {
        g.fillStyle = "#005c4b"; rr(40, 160, 432, 340, 24); g.fill();
        g.fillStyle = "#e9edef";
        for (let i = 0; i < Math.min(lines, 5); i++) {
          const [txt, y, bold] = CHAT_LINES[i];
          g.font = `${bold ? "bold " : ""}40px sans-serif`;
          if (i === 4 && checkTotal) { g.fillStyle = "#facc15"; g.fillRect(56, 412, 400, 56); g.fillStyle = "#0f172a"; }
          g.fillText(txt, 64, y);
          g.fillStyle = "#e9edef";
        }
        // blinking cursor after the last revealed line, while still "typing"
        if (cursor && lines < 5 && Math.floor(f / 15) % 2 === 0) {
          const [txt, y, bold] = CHAT_LINES[lines - 1];
          g.font = `${bold ? "bold " : ""}40px sans-serif`;
          const w = g.measureText(txt).width;
          g.fillStyle = "#e9edef"; g.fillRect(64 + w + 8, y - 20, 4, 40);
        }
      }
      g.fillStyle = "#202c33"; rr(24, 920, 464, 72, 36); g.fill();
      g.fillStyle = "#8696a0"; g.font = "30px sans-serif"; g.fillText("Ketik pesan", 48, 956);
    };
    // Google Photos bottom bar with the Lens button (photo + lens states)
    const lensBar = (scale: number, pressed: boolean) => {
      g.fillStyle = "#ffffff"; g.fillRect(0, 900, W, 124);
      g.save(); g.translate(256, 962); g.scale(scale, scale);
      g.fillStyle = pressed ? "#1d9e4b" : "#25d366";
      g.beginPath(); g.arc(0, 0, 40, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#ffffff"; g.font = "bold 40px sans-serif"; g.textAlign = "center"; g.fillText("◉", 0, 2); g.textAlign = "left";
      g.restore();
    };
    // tap ripple expanding from a canvas point, k 0..1 — drawn ON the screen, so it
    // always lands exactly on the button (no 3D world-coordinate guessing)
    const ripple = (cx: number, cy: number, k: number) => {
      if (k <= 0 || k >= 1) return;
      g.save();
      g.strokeStyle = `rgba(37, 99, 235, ${(0.9 * (1 - k)).toFixed(3)})`;
      g.lineWidth = 6;
      g.beginPath(); g.arc(cx, cy, 12 + k * 78, 0, Math.PI * 2); g.stroke();
      g.restore();
    };
    const backOut = (u: number) => 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2);
    const LENS_TAP_F = wordFrame(4, "Lens"); // 582 — tap lands on the word "Lens"
    const SALIN_TAP_F = wordFrame(5, "Salin"); // 692
    const SEL_START = wordFrame(5, "blok") - 2; // 646
    const PASTE_START = wordFrame(5, "tempel") - 2; // 718
    const LIVE_PILL_F = wordFrame(7, "tekan"); // 911 — "tekan tulisannya"
    const CHECK_OK_F = wordFrame(8, "angkanya") + 19; // 1040 — near the end of "angkanya"
    // Lens button: pulses from "Dua," (f 544) until the tap, dips while pressed
    const lensScale = (f >= 544 && f < LENS_TAP_F) ? 1 + 0.05 * Math.sin(f * 0.3)
      : (f >= LENS_TAP_F && f < LENS_TAP_F + 4) ? 0.92 : 1;
    const lensPressed = f >= LENS_TAP_F && f < LENS_TAP_F + 4;
    // selection outline + corner handles around the revealed rows (a real selection, not random dots)
    const selBox = (n: number) => {
      if (n <= 0) return;
      const top = 268, bot = 300 + (n - 1) * 68 + 26;
      g.strokeStyle = "#2563eb"; g.lineWidth = 5;
      rr(40, top, 432, bot - top, 12); g.stroke();
      for (const [hx, hy] of [[40, top], [472, top], [40, bot], [472, bot]] as const) {
        g.fillStyle = "#2563eb";
        g.beginPath(); g.arc(hx, hy, 14, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#ffffff"; g.lineWidth = 4; g.stroke();
      }
    };
    switch (state) {
      case "photo": {
        photoChrome("Google Foto");
        noteCard(0);
        lensBar(lensScale, lensPressed);
        break;
      }
      case "lens": {
        photoChrome("Google Foto");
        noteCard(0);
        // Lens chip (pulses gently) + corner brackets around the note
        const chipPulse = 1 + 0.04 * Math.sin(f * 0.15);
        g.save(); g.translate(382, 187); g.scale(chipPulse, chipPulse);
        g.fillStyle = "#25d366"; rr(-86, -28, 172, 56, 28); g.fill();
        g.fillStyle = "#ffffff"; g.font = "bold 36px sans-serif"; g.textAlign = "center"; g.fillText("◉ Lens", 0, 1); g.textAlign = "left";
        g.restore();
        g.strokeStyle = "#25d366"; g.lineWidth = 8; g.lineCap = "round";
        const L = 46, m = 24, t = 140, r = 488, b = 720;
        g.beginPath();
        g.moveTo(m, t + L); g.lineTo(m, t); g.lineTo(m + L, t);
        g.moveTo(r - L, t); g.lineTo(r, t); g.lineTo(r, t + L);
        g.moveTo(r, b - L); g.lineTo(r, b); g.lineTo(r - L, b);
        g.moveTo(m + L, b); g.lineTo(m, b); g.lineTo(m, b - L);
        g.stroke();
        lensBar(lensScale, lensPressed);
        ripple(256, 962, (f - (LENS_TAP_F - 3)) / 20);
        break;
      }
      case "select": {
        photoChrome("Google Foto");
        // highlight rows appear one by one from "blok": 8 f per row
        const n = Math.max(0, Math.min(4, Math.floor((f - SEL_START) / 8) + 1));
        noteCard(n);
        selBox(n);
        break;
      }
      case "salin": {
        photoChrome("Google Foto");
        noteCard(4);
        selBox(4);
        // Salin button: press dip on the tap (f 692-696), then "✓ Teks disalin!"
        const press = 1 - 0.12 * Math.sin(Math.PI * clamp01((f - SALIN_TAP_F) / 4));
        g.save(); g.translate(256, 823); g.scale(press, press);
        g.fillStyle = "#2563eb"; rr(-150, -42, 300, 84, 42); g.fill();
        g.fillStyle = "#ffffff"; g.font = "bold 44px sans-serif"; g.textAlign = "center"; g.fillText("Salin", 0, 2); g.textAlign = "left";
        g.restore();
        ripple(256, 823, (f - (SALIN_TAP_F - 3)) / 18);
        if (f >= 700) {
          g.save(); g.globalAlpha = alpha * clamp01((f - 700) / 4);
          g.fillStyle = "#16a34a"; g.font = "bold 40px sans-serif"; g.textAlign = "center"; g.fillText("✓ Teks disalin!", 256, 740); g.textAlign = "left";
          g.restore();
        }
        break;
      }
      case "paste": {
        // chat lines paste in one by one (6 f per line) + blinking cursor, then "✓ Ditempel"
        const lines = Math.max(0, Math.min(5, Math.floor((f - PASTE_START) / 6) + 1));
        chatBase(false, lines, true);
        if (f >= 748) {
          g.save(); g.globalAlpha = alpha * clamp01((f - 748) / 4);
          g.fillStyle = "#25d366"; g.font = "bold 36px sans-serif"; g.fillText("✓ Ditempel", 64, 560);
          g.restore();
        }
        break;
      }
      case "livetext": {
        photoChrome("Foto");
        noteCard(0);
        g.strokeStyle = "#2563eb"; g.lineWidth = 6; rr(24, 140, 464, 580, 28); g.stroke();
        if (f >= LIVE_PILL_F) { // the pill pops in with a back-out overshoot on "tekan"
          const s = backOut(clamp01((f - LIVE_PILL_F) / 6));
          g.save(); g.translate(256, 839); g.scale(s, s);
          g.fillStyle = "#ffffff"; rr(-170, -38, 340, 76, 38); g.fill();
          g.fillStyle = "#2563eb"; g.font = "bold 36px sans-serif"; g.textAlign = "center";
          g.fillText("Salin  |  Pilih Semua", 0, 1); g.textAlign = "left";
          g.restore();
        }
        break;
      }
      case "check": {
        chatBase(true, 5, false);
        if (f >= CHECK_OK_F) {
          g.save(); g.globalAlpha = alpha * clamp01((f - CHECK_OK_F) / 5);
          g.fillStyle = "#facc15"; g.font = "bold 38px sans-serif"; g.fillText("✓ Angkanya cocok", 64, 560);
          g.restore();
        }
        break;
      }
    }
    g.restore();
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light];
    // phone screen: redrawn EVERY frame — the screen is alive (typing, pulses,
    // ripples, progressive reveals), WA-style; cheap at 512x1024
    this.drawPhone(f);
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- light rig: fixed cool moon from camera-left high + warm lamp; two-tone uniforms ----
    const K = LOOK[s.light];
    const sunDir = new THREE.Vector3(-0.45, 0.72, -0.53).normalize(); // toward the moon (camera-left, high, behind lens)
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 40);
    this.sun.position.copy(focus).addScaledVector(sunDir, 60); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 200; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    this.fill.intensity = 0;
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[s.light].bounce); TONE.uSat.value = LOOK[s.light].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, { pos: cam.position, right, sun: sunDir });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e = this.fx(fi++);
      e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e.use(!!p.soft);
      e.mesh.visible = true;
      e.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e.mesh.quaternion.copy(cam.quaternion); e.mesh.rotateZ(p.rot ?? 0); }
      e.mesh.scale.set(p.w, p.h, 1);
      fused.push(e);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e of fused) e.bind();
    return focus;
  }
}
