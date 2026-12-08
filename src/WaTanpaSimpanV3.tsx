import {
  AbsoluteFill,
  Composition,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CharacterV3, type CharIdV3, type ExpressionV3, type PoseV3 } from "./characters-v3";

const BEBAS = "'Bebas Neue', 'Arial Narrow', sans-serif";
const POPPINS = "'Poppins', sans-serif";
const GREEN = "#25D366";
const ORANGE = "#fb923c";
const YELLOW = "#facc15";
const PURPLE = "#c084fc";

type Speaker = "budi" | "nagan" | "both";

type Segment = {
  start: number;
  end: number;
  kicker: string;
  accent: string;
  speaker: Speaker;
  lines: { text: string; highlight?: boolean; poppins?: boolean }[];
  sub?: string;
  phoneStep?: 1 | 2 | 3;
  budiExpr: ExpressionV3;
  naganExpr: ExpressionV3;
  budiPose: PoseV3;
  naganPose: PoseV3;
  focus?: "budi" | "nagan" | "both"; // MCU when single
};

// Timeline follows voiceover-60s.mp3 (60.00s, verified by Whisper + silencedetect).
// Blocks: B1 0.40-5.05, B2 5.60-9.50, B3 10.05-12.60, B4 13.15-15.65, B5 16.20-20.05,
// B6 20.60-23.30, B7 23.85-34.60, B8 35.15-38.30, B9 38.85-43.75, B10 44.30-46.85,
// B11 47.40-51.50, B13 52.05-56.00, B14 56.55-58.55.
const SEGMENTS: Segment[] = [
  {
    start: 0, end: 168, kicker: "BUDI — SI PANIK", accent: YELLOW, speaker: "budi", focus: "budi",
    lines: [{ text: "KONTAK GUE" }, { text: "PENUH!", highlight: true }],
    sub: "Kontak HP penuh gara-gara simpan nomor penjual yang cuma di-chat sekali.",
    budiExpr: "panic", naganExpr: "calm", budiPose: "handface", naganPose: "idle",
  },
  {
    start: 168, end: 301, kicker: "BUDI — SI RIBET", accent: ORANGE, speaker: "budi",
    lines: [{ text: "SIMPAN NOMOR" }, { text: "ISI NAMA..." }, { text: "RIBET BANGET!", highlight: true }],
    sub: "Simpan nomor, isi nama… ribet banget.",
    budiExpr: "panic", naganExpr: "calm", budiPose: "handface", naganPose: "idle",
  },
  {
    start: 301, end: 394, kicker: "BUDI BERTANYA", accent: YELLOW, speaker: "budi", focus: "budi",
    lines: [{ text: "EMANG BISA" }, { text: "CHAT TANPA SIMPAN NOMOR?", highlight: true }],
    sub: "Lah, emang bisa chat tanpa simpan nomor?",
    budiExpr: "surprised", naganExpr: "calm", budiPose: "handface", naganPose: "idle",
  },
  {
    start: 394, end: 486, kicker: "NAGAN DATANG", accent: PURPLE, speaker: "nagan", focus: "nagan",
    lines: [{ text: "NGAPAIN" }, { text: "DISIMPEN?", highlight: true }],
    sub: "Eh, ngapain sih repot-repot disimpen?",
    budiExpr: "panic", naganExpr: "calm", budiPose: "handface", naganPose: "point",
  },
  {
    start: 486, end: 618, kicker: "NAGAN — SI PINTAR", accent: GREEN, speaker: "nagan",
    lines: [{ text: "BISA DONG!" }, { text: "GAMPANG BANGET", highlight: true }],
    sub: "Nih, gue kasih tahu caranya. Gampang banget.",
    budiExpr: "panic", naganExpr: "happy", budiPose: "idle", naganPose: "point",
  },
  {
    start: 618, end: 715, kicker: "TUTORIAL — LANGKAH 1 / 3", accent: GREEN, speaker: "nagan",
    lines: [{ text: "1. BUKA" }, { text: "BROWSER", highlight: true }],
    sub: "Buka browser di HP kamu.",
    phoneStep: 1,
    budiExpr: "panic", naganExpr: "calm", budiPose: "idle", naganPose: "point",
  },
  {
    start: 715, end: 1054, kicker: "TUTORIAL — LANGKAH 2 / 3", accent: GREEN, speaker: "nagan",
    lines: [{ text: "2. KETIK" }, { text: "wa.me/6281234567890", highlight: true, poppins: true }],
    sub: "0812-3456-7890 → ganti 0 jadi 62",
    phoneStep: 2,
    budiExpr: "panic", naganExpr: "calm", budiPose: "idle", naganPose: "point",
  },
  {
    start: 1054, end: 1165, kicker: "TUTORIAL — LANGKAH 3 / 3", accent: GREEN, speaker: "nagan",
    lines: [{ text: "3. KETUK" }, { text: "LANJUTKAN KE CHAT", highlight: true }],
    sub: "Ketuk tombol Lanjutkan ke Chat.",
    phoneStep: 3,
    budiExpr: "panic", naganExpr: "happy", budiPose: "idle", naganPose: "thumb",
  },
  {
    start: 1165, end: 1329, kicker: "CHAT LANGSUNG KEBUKA", accent: YELLOW, speaker: "both",
    lines: [{ text: "LANGSUNG MASUK" }, { text: "KE CHAT WA", highlight: true }],
    sub: "Tanpa perlu simpan nomor dulu.",
    phoneStep: 3,
    budiExpr: "happy", naganExpr: "happy", budiPose: "thumb", naganPose: "thumb",
  },
  {
    start: 1329, end: 1422, kicker: "BUDI KAGET", accent: YELLOW, speaker: "budi", focus: "budi",
    lines: [{ text: "LAH, SERIUS?" }, { text: "LANGSUNG KEBUKA?!", highlight: true }],
    sub: "Lah, serius, langsung kebuka gini?",
    budiExpr: "surprised", naganExpr: "happy", budiPose: "handface", naganPose: "thumb",
  },
  {
    start: 1422, end: 1561, kicker: "FITUR RESMI WHATSAPP", accent: GREEN, speaker: "nagan",
    lines: [{ text: "INI NAMANYA" }, { text: "CLICK TO CHAT", highlight: true }],
    sub: "Fitur resmi WhatsApp — Click to Chat.",
    budiExpr: "surprised", naganExpr: "calm", budiPose: "idle", naganPose: "point",
  },
  {
    start: 1561, end: 1696, kicker: "SAVE VIDEO INI", accent: GREEN, speaker: "both",
    lines: [{ text: "SAVE BUAT" }, { text: "NANTI!", highlight: true }],
    sub: "Save video ini buat nanti, biar nggak ribet lagi.",
    budiExpr: "happy", naganExpr: "happy", budiPose: "thumb", naganPose: "thumb",
  },
  {
    start: 1696, end: 1800, kicker: "BARU TAHU GUE", accent: PURPLE, speaker: "budi",
    lines: [{ text: "WAH, BARU" }, { text: "TAHU GUE!", highlight: true }],
    sub: "Follow untuk trik HP berikutnya.",
    budiExpr: "happy", naganExpr: "happy", budiPose: "thumb", naganPose: "thumb",
  },
];

const FULL_URL = "wa.me/6281234567890";
const DIGITS = "6281234567890";
// Chat opens at 38.33s (frame 1150): right after Nagan finishes "ketuk tombol
// lanjutkan ke chat." (ends 38.16s), in the silence gap before "udah, sekarang..."
// (39.00s) — so the notif + ding land in silence, never under dialogue.
const CHAT_OPEN_FRAME = 1150; // 38.33s — notif HP + ding land here
const TAP_FRAME = 1090; // 36.34s — "ketuk" starts

const PhoneMockup: React.FC<{ step: 1 | 2 | 3 }> = ({ step }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Step 2 typing, two-phase, synced to the voice (Whisper word timestamps):
  // "ketik link WA.me garis miring" 753-838 -> type "wa.me/"
  // digits "6281234567890" spoken 851-1000 -> type digits one by one
  const p1 = interpolate(frame, [753, 838], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const p2 = interpolate(frame, [851, 1000], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const typedPrefix = "wa.me/".slice(0, Math.ceil(p1 * 6));
  const typedDigits = DIGITS.slice(0, Math.floor(p2 * DIGITS.length));
  const typed = step === 2 ? `${typedPrefix}${typedDigits}` : FULL_URL;
  const cursor = frame % 30 < 15 ? "|" : "";

  const seg8 = SEGMENTS[7];
  const local8 = frame - seg8.start;
  const showChat = step === 3 && frame >= CHAT_OPEN_FRAME;
  const btnScale = spring({ frame: Math.max(0, local8), fps, config: { damping: 12, stiffness: 160 } });
  // tap press: button dips 0.92x for ~6 frames around TAP_FRAME
  const tapDip = interpolate(frame, [TAP_FRAME - 2, TAP_FRAME + 2, TAP_FRAME + 8], [1, 0.92, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        width: 520, height: 560, borderRadius: 48,
        backgroundColor: "#0b1410", border: "6px solid #334155",
        boxShadow: "0 24px 64px rgba(0,0,0,0.55)",
        overflow: "hidden", display: "flex", flexDirection: "column",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 28px 8px", fontFamily: POPPINS, fontWeight: 700, fontSize: 24, color: "white" }}>
        <span>09:41</span>
        <span style={{ letterSpacing: 4 }}>●●●</span>
      </div>

      <div style={{ margin: "10px 22px 0", backgroundColor: "#1f2937", borderRadius: 999, padding: "15px 22px", fontFamily: POPPINS, fontWeight: 700, fontSize: step === 2 ? 30 : 28, color: step === 1 ? "#94a3b8" : "white", whiteSpace: "nowrap", overflow: "hidden" }}>
        {step === 1 ? "Ketik alamat web..." : step === 2 ? `${typed}${cursor}` : FULL_URL}
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24, gap: 16 }}>
        {step === 1 ? (
          <>
            <div style={{ fontSize: 64 }}>🌐</div>
            <div style={{ fontFamily: POPPINS, fontWeight: 700, fontSize: 34, color: "white", textAlign: "center" }}>Chrome / Safari</div>
            <div style={{ fontFamily: POPPINS, fontSize: 26, color: "#94a3b8", textAlign: "center", lineHeight: 1.4 }}>Buka browser di HP kamu</div>
          </>
        ) : null}

        {step === 2 ? (
          <>
            <div style={{ fontFamily: POPPINS, fontWeight: 700, fontSize: 38, color: GREEN, textAlign: "center", lineHeight: 1.25 }}>
              wa.me/<br />6281234567890
            </div>
            <div style={{ backgroundColor: "#1f2937", borderRadius: 20, padding: "16px 22px", fontFamily: POPPINS, fontSize: 28, lineHeight: 1.5, color: "white", textAlign: "center" }}>
              0812-3456-7890
              <br />
              <span style={{ color: YELLOW, fontWeight: 700 }}>0 di depan → ganti 62</span>
            </div>
          </>
        ) : null}

        {step === 3 && !showChat ? (
          <div style={{ transform: `scale(${btnScale * tapDip})`, backgroundColor: GREEN, borderRadius: 999, padding: "22px 38px", fontFamily: POPPINS, fontWeight: 700, fontSize: 32, color: "white", textAlign: "center", boxShadow: "0 12px 32px rgba(37,211,102,0.45)" }}>
            Lanjutkan ke Chat
          </div>
        ) : null}

        {step === 3 && showChat ? (
          <div style={{ width: "100%", flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, backgroundColor: "#1f2c34", borderRadius: 18, padding: "13px 18px" }}>
              <div style={{ width: 54, height: 54, borderRadius: "50%", backgroundColor: GREEN, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BEBAS, fontSize: 32, color: "white" }}>P</div>
              <div style={{ fontFamily: POPPINS, fontWeight: 700, fontSize: 28, color: "white" }}>0812-3456-7890</div>
              <div style={{ marginLeft: "auto", backgroundColor: GREEN, borderRadius: 999, padding: "4px 14px", fontFamily: POPPINS, fontWeight: 700, fontSize: 22, color: "white" }}>1</div>
            </div>
            <div style={{ alignSelf: "flex-end", backgroundColor: "#005c4b", borderRadius: 18, padding: "15px 20px", fontFamily: POPPINS, fontSize: 27, color: "white", maxWidth: "92%" }}>
              Halo, saya mau tanya...
            </div>
            <div style={{ marginTop: "auto", backgroundColor: "#1f2937", borderRadius: 999, padding: "13px 22px", fontFamily: POPPINS, fontSize: 25, color: "#94a3b8" }}>
              Ketik pesan...
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};

const SegmentView: React.FC<{ seg: Segment }> = ({ seg }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - seg.start;
  const total = seg.end - seg.start;

  const enter = spring({ frame: local, fps, config: { damping: 14, stiffness: 180 } });
  const opacity = interpolate(local, [0, 8, total - 10, total], [0, 1, 1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const y = interpolate(enter, [0, 1], [60, 0]);
  // slow gliding push-in: camera creeps 1.00 -> 1.05 across the shot (never a hard cut feel)
  const glide = interpolate(local, [0, total], [1.0, 1.05], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const budiActive = seg.speaker === "budi" || seg.speaker === "both";
  const naganActive = seg.speaker === "nagan" || seg.speaker === "both";

  const hasPhone = !!seg.phoneStep;
  const focusScale = seg.focus === "budi" || seg.focus === "nagan" ? 1.12 : 1;
  const charScale = hasPhone ? 0.58 : 0.92 * focusScale;
  // in MCU shots the non-focus character steps back (smaller + dimmer)
  const budiScale = seg.focus === "nagan" ? charScale * 0.72 : charScale;
  const naganScale = seg.focus === "budi" ? charScale * 0.72 : charScale;

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", padding: 56, paddingBottom: 130, opacity, transform: `translateY(${y}px) scale(${glide})` }}>
      <div style={{ backgroundColor: seg.accent, color: "#0f172a", fontFamily: POPPINS, fontWeight: 700, fontSize: 29, letterSpacing: 3, padding: "12px 26px", borderRadius: 999, marginBottom: 18, textAlign: "center" }}>
        {seg.kicker}
      </div>

      <div style={{ display: "flex", flexDirection: "row", gap: hasPhone ? 36 : 60, marginBottom: hasPhone ? 12 : 22, alignItems: "flex-end" }}>
        <CharacterV3 who={"budi" as CharIdV3} active={budiActive} expression={seg.budiExpr} pose={seg.budiPose} scale={budiScale} />
        <CharacterV3 who={"nagan" as CharIdV3} active={naganActive} expression={seg.naganExpr} pose={seg.naganPose} scale={naganScale} />
      </div>

      <div style={{ display: "flex", flexDirection: "row", gap: 60, marginBottom: hasPhone ? 10 : 16 }}>
        <div style={{ fontFamily: POPPINS, fontWeight: 700, fontSize: 26, letterSpacing: 2, color: budiActive ? "white" : "rgba(255,255,255,0.6)", width: 300 * budiScale, textAlign: "center" }}>BUDI</div>
        <div style={{ fontFamily: POPPINS, fontWeight: 700, fontSize: 26, letterSpacing: 2, color: naganActive ? "white" : "rgba(255,255,255,0.6)", width: 300 * naganScale, textAlign: "center" }}>NAGAN</div>
      </div>

      {seg.lines.map((line, i) => (
        <div key={i} style={{ fontFamily: line.poppins ? POPPINS : BEBAS, fontWeight: line.poppins ? 700 : 400, fontSize: line.poppins ? (hasPhone ? 46 : 56) : hasPhone ? 68 : line.text.length > 14 ? 70 : 86, lineHeight: 1.05, textAlign: "center", color: line.highlight ? seg.accent : "white", textShadow: "0 8px 32px rgba(0,0,0,0.45)", marginBottom: 4, letterSpacing: line.poppins ? 0 : 1 }}>
          {line.text}
        </div>
      ))}

      {seg.phoneStep ? (
        <div style={{ marginTop: 18 }}>
          <PhoneMockup step={seg.phoneStep} />
        </div>
      ) : null}

      {seg.sub ? (
        <div style={{ marginTop: seg.phoneStep ? 18 : 32, fontFamily: POPPINS, fontWeight: 400, fontSize: seg.phoneStep ? 32 : 37, lineHeight: 1.35, textAlign: "center", color: "#e2e8f0", maxWidth: 880 }}>
          {seg.sub}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// Subtle rain streaks echoing the reference video (night rain, low-poly, inked).
// Very low opacity so kinetic text stays readable.
const Rain: React.FC = () => {
  const frame = useCurrentFrame();
  const streaks = Array.from({ length: 14 }, (_, i) => i);
  return (
    <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
      {streaks.map((i) => {
        const x = (i * 173 + 60) % 1080;
        const y = ((frame * 3 + i * 271) % 2100) - 100;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: 3, height: 90, backgroundColor: "rgba(255,255,255,0.10)", transform: "rotate(12deg)", borderRadius: 999 }} />
        );
      })}
    </AbsoluteFill>
  );
};

export const WaTanpaSimpanV3: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const blobX = interpolate(frame, [0, durationInFrames], [-120, 220]);
  const blobY = interpolate(frame, [0, durationInFrames], [80, -140]);
  const progress = frame / durationInFrames;

  const current = SEGMENTS.find((s) => frame >= s.start && frame < s.end) ?? SEGMENTS[0];

  return (
    <AbsoluteFill style={{ backgroundColor: "#0b1026", fontFamily: POPPINS }}>
      {/* cinematic night grade: deep indigo -> teal, echoing the reference's night-blue palette */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #0b1026 0%, #12294d 55%, #14532d 100%)" }} />
      <div style={{ position: "absolute", width: 620, height: 620, borderRadius: "50%", backgroundColor: "#22c55e", opacity: 0.28, filter: "blur(90px)", left: blobX, top: 180 + blobY }} />
      <div style={{ position: "absolute", width: 520, height: 520, borderRadius: "50%", backgroundColor: "#a855f7", opacity: 0.22, filter: "blur(100px)", right: -120 + blobX * 0.4, bottom: 120 - blobY }} />
      <Rain />
      {/* vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.45) 100%)" }} />

      <SegmentView seg={current} />

      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 14, backgroundColor: "rgba(255,255,255,0.18)" }}>
        <div style={{ height: "100%", width: `${progress * 100}%`, backgroundColor: GREEN }} />
      </div>

      <div style={{ position: "absolute", bottom: 56, left: 0, right: 0, textAlign: "center", color: "rgba(255,255,255,0.65)", fontSize: 28, fontWeight: 700, letterSpacing: 2, fontFamily: POPPINS }}>
        WA TANPA SIMPAN NOMOR
      </div>
    </AbsoluteFill>
  );
};

export const WaTanpaSimpanV3Composition = () => {
  return (
    <Composition
      id="WaTanpaSimpanV3"
      component={WaTanpaSimpanV3}
      durationInFrames={1800}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
