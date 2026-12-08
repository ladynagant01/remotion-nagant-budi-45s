import {
  AbsoluteFill,
  Composition,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Character, VOICE_WINDOWS, type CharId, type Expression, type Pose } from "./characters";

const BEBAS = "'Bebas Neue', 'Arial Narrow', sans-serif";
const POPPINS = "'Poppins', sans-serif";
const GREEN = "#25D366";
const ORANGE = "#fb923c";
const YELLOW = "#facc15";

type Speaker = "budi" | "raka" | "both";

type Segment = {
  start: number;
  end: number;
  kicker: string;
  accent: string;
  speaker: Speaker;
  lines: { text: string; highlight?: boolean; poppins?: boolean }[];
  sub?: string;
  phoneStep?: 1 | 2 | 3;
  budiExpr: Expression;
  rakaExpr: Expression;
  budiPose: Pose;
  rakaPose: Pose;
};

// Boundaries re-timed to the real TTS dialogue durations (measured with ffprobe).
// Voice windows: s1 0.3-5.4s, s2 6.3-10.6s, s3 12.3-16.5s, s4 18.3-22.5s,
// s5 26.3-39.2s, s6 41.3-45.4s, s7a 49.3-52.6s, s7b 53.0-56.3s, s8 56.4-60.0s.
const SEGMENTS: Segment[] = [
  {
    start: 0, end: 180, kicker: "KONTAK GUE PENUH!", accent: YELLOW, speaker: "budi",
    lines: [{ text: "CHAT PENJUAL" }, { text: "SEKALI DOANG?", highlight: true }],
    sub: "Kontak penuh cuma gara-gara chat sekali pakai.",
    budiExpr: "panic", rakaExpr: "calm", budiPose: "scratch", rakaPose: "idle",
  },
  {
    start: 180, end: 360, kicker: "BUDI — SI RIBET", accent: ORANGE, speaker: "budi",
    lines: [{ text: "SIMPAN NOMOR" }, { text: "ISI NAMA..." }, { text: "CARI LAGI...", highlight: true }],
    sub: "Simpan nomor, isi nama, simpan, cari kontaknya lagi. Ribet!",
    budiExpr: "panic", rakaExpr: "calm", budiPose: "scratch", rakaPose: "idle",
  },
  {
    start: 360, end: 540, kicker: "RAKA — SI PINTAR", accent: GREEN, speaker: "raka",
    lines: [{ text: "NGAPAIN" }, { text: "DISIMPAN?", highlight: true }],
    sub: "Ada cara 3 detik, nggak usah simpan nomor.",
    budiExpr: "panic", rakaExpr: "calm", budiPose: "idle", rakaPose: "point",
  },
  {
    start: 540, end: 780, kicker: "TUTORIAL — LANGKAH 1 / 3", accent: GREEN, speaker: "raka",
    lines: [{ text: "1. BUKA" }, { text: "BROWSER", highlight: true }],
    sub: "Buka Chrome atau Safari di HP kamu.",
    phoneStep: 1,
    budiExpr: "panic", rakaExpr: "calm", budiPose: "idle", rakaPose: "point",
  },
  {
    start: 780, end: 1230, kicker: "TUTORIAL — LANGKAH 2 / 3", accent: GREEN, speaker: "raka",
    lines: [{ text: "2. KETIK" }, { text: "wa.me/62xxx", highlight: true, poppins: true }],
    sub: "0812-3456-7890 jadi wa.me/6281234567890",
    phoneStep: 2,
    budiExpr: "panic", rakaExpr: "calm", budiPose: "idle", rakaPose: "point",
  },
  {
    start: 1230, end: 1470, kicker: "TUTORIAL — LANGKAH 3 / 3", accent: GREEN, speaker: "raka",
    lines: [{ text: "3. LANJUTKAN" }, { text: "KE CHAT", highlight: true }],
    sub: "Fitur resmi WhatsApp — Click to Chat. Tanpa aplikasi tambahan.",
    phoneStep: 3,
    budiExpr: "panic", rakaExpr: "happy", budiPose: "idle", rakaPose: "thumb",
  },
  {
    start: 1470, end: 1690, kicker: "BUDI KAGET", accent: YELLOW, speaker: "both",
    lines: [{ text: "LAH, LANGSUNG" }, { text: "KEBUKA?!", highlight: true }],
    sub: "Itu fitur resmi WhatsApp, namanya Click to Chat.",
    budiExpr: "surprised", rakaExpr: "calm", budiPose: "scratch", rakaPose: "thumb",
  },
  {
    start: 1690, end: 1800, kicker: "SAVE VIDEO INI", accent: GREEN, speaker: "both",
    lines: [{ text: "SAVE BUAT" }, { text: "NANTI!", highlight: true }],
    sub: "Follow untuk trik HP berikutnya — Part 2: Salin Teks dari Foto.",
    budiExpr: "happy", rakaExpr: "happy", budiPose: "idle", rakaPose: "thumb",
  },
];

const FULL_URL = "wa.me/6281234567890";
const CHAT_OPEN_FRAME = 1350; // 45.0s — ding lands here

const PhoneMockup: React.FC<{ step: 1 | 2 | 3 }> = ({ step }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Step 2 typing follows the real voice window of s5 (frames 789-1175)
  const w5 = VOICE_WINDOWS.s5;
  const typeProgress = interpolate(frame, [w5.start, w5.end], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const typed = FULL_URL.slice(0, Math.floor(typeProgress * FULL_URL.length));
  const cursor = frame % 30 < 15 ? "|" : "";

  const seg3 = SEGMENTS[5];
  const local3 = frame - seg3.start;
  const showChat = step === 3 && frame >= CHAT_OPEN_FRAME;
  const btnScale = spring({
    frame: Math.max(0, local3),
    fps,
    config: { damping: 12, stiffness: 160 },
  });

  return (
    <div
      style={{
        width: 520,
        height: 560,
        borderRadius: 48,
        backgroundColor: "#0b1410",
        border: "6px solid #334155",
        boxShadow: "0 24px 64px rgba(0,0,0,0.55)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "16px 28px 8px", fontFamily: POPPINS, fontWeight: 700, fontSize: 24, color: "white",
        }}
      >
        <span>09:41</span>
        <span style={{ letterSpacing: 4 }}>●●●</span>
      </div>

      <div
        style={{
          margin: "10px 22px 0", backgroundColor: "#1f2937", borderRadius: 999,
          padding: "15px 22px", fontFamily: POPPINS, fontWeight: 700,
          fontSize: step === 2 ? 30 : 28,
          color: step === 1 ? "#94a3b8" : "white",
          whiteSpace: "nowrap", overflow: "hidden",
        }}
      >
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
          <div
            style={{
              transform: `scale(${btnScale})`, backgroundColor: GREEN, borderRadius: 999,
              padding: "22px 38px", fontFamily: POPPINS, fontWeight: 700, fontSize: 32,
              color: "white", textAlign: "center", boxShadow: "0 12px 32px rgba(37,211,102,0.45)",
            }}
          >
            Lanjutkan ke Chat
          </div>
        ) : null}

        {step === 3 && showChat ? (
          <div style={{ width: "100%", flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, backgroundColor: "#1f2c34", borderRadius: 18, padding: "13px 18px" }}>
              <div style={{ width: 54, height: 54, borderRadius: "50%", backgroundColor: GREEN, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BEBAS, fontSize: 32, color: "white" }}>P</div>
              <div style={{ fontFamily: POPPINS, fontWeight: 700, fontSize: 28, color: "white" }}>0812-3456-7890</div>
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
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const y = interpolate(enter, [0, 1], [60, 0]);

  // S7 is two-phase: Budi speaks first (~111 frames), then Raka.
  let budiActive: boolean;
  let rakaActive: boolean;
  if (seg.start === 1470) {
    budiActive = local < 115;
    rakaActive = local >= 115;
  } else {
    budiActive = seg.speaker === "budi" || seg.speaker === "both";
    rakaActive = seg.speaker === "raka" || seg.speaker === "both";
  }

  const hasPhone = !!seg.phoneStep;
  const charScale = hasPhone ? 0.58 : 0.92;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center", alignItems: "center", flexDirection: "column",
        padding: 56, paddingBottom: 130, opacity, transform: `translateY(${y}px)`,
      }}
    >
      <div
        style={{
          backgroundColor: seg.accent, color: "#0f172a", fontFamily: POPPINS,
          fontWeight: 700, fontSize: 29, letterSpacing: 3, padding: "12px 26px",
          borderRadius: 999, marginBottom: 18, textAlign: "center",
        }}
      >
        {seg.kicker}
      </div>

      <div style={{ display: "flex", flexDirection: "row", gap: hasPhone ? 36 : 60, marginBottom: hasPhone ? 12 : 22, alignItems: "flex-end" }}>
        <Character who={"budi" as CharId} active={budiActive} expression={seg.budiExpr} pose={seg.budiPose} scale={charScale} />
        <Character who={"raka" as CharId} active={rakaActive} expression={seg.rakaExpr} pose={seg.rakaPose} scale={charScale} />
      </div>

      <div style={{ display: "flex", flexDirection: "row", gap: 60, marginBottom: hasPhone ? 10 : 16 }}>
        <div style={{ fontFamily: POPPINS, fontWeight: 700, fontSize: 26, letterSpacing: 2, color: budiActive ? "white" : "rgba(255,255,255,0.6)", width: 300 * charScale, textAlign: "center" }}>BUDI</div>
        <div style={{ fontFamily: POPPINS, fontWeight: 700, fontSize: 26, letterSpacing: 2, color: rakaActive ? "white" : "rgba(255,255,255,0.6)", width: 300 * charScale, textAlign: "center" }}>RAKA</div>
      </div>

      {seg.lines.map((line, i) => (
        <div
          key={i}
          style={{
            fontFamily: line.poppins ? POPPINS : BEBAS,
            fontWeight: line.poppins ? 700 : 400,
            fontSize: line.poppins ? (hasPhone ? 54 : 62) : hasPhone ? 68 : line.text.length > 14 ? 74 : 86,
            lineHeight: 1.05, textAlign: "center",
            color: line.highlight ? seg.accent : "white",
            textShadow: "0 8px 32px rgba(0,0,0,0.45)",
            marginBottom: 4, letterSpacing: line.poppins ? 0 : 1,
          }}
        >
          {line.text}
        </div>
      ))}

      {seg.phoneStep ? (
        <div style={{ marginTop: 18 }}>
          <PhoneMockup step={seg.phoneStep} />
        </div>
      ) : null}

      {seg.sub ? (
        <div
          style={{
            marginTop: seg.phoneStep ? 18 : 32, fontFamily: POPPINS, fontWeight: 400,
            fontSize: seg.phoneStep ? 32 : 37, lineHeight: 1.35, textAlign: "center",
            color: "#e2e8f0", maxWidth: 880,
          }}
        >
          {seg.sub}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const WaTanpaSimpanV2: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const blobX = interpolate(frame, [0, durationInFrames], [-120, 220]);
  const blobY = interpolate(frame, [0, durationInFrames], [80, -140]);
  const progress = frame / durationInFrames;

  const current = SEGMENTS.find((s) => frame >= s.start && frame < s.end) ?? SEGMENTS[0];

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", fontFamily: POPPINS }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #0f172a 0%, #052e16 55%, #14532d 100%)" }} />
      <div style={{ position: "absolute", width: 620, height: 620, borderRadius: "50%", backgroundColor: "#22c55e", opacity: 0.32, filter: "blur(90px)", left: blobX, top: 180 + blobY }} />
      <div style={{ position: "absolute", width: 520, height: 520, borderRadius: "50%", backgroundColor: "#facc15", opacity: 0.2, filter: "blur(100px)", right: -120 + blobX * 0.4, bottom: 120 - blobY }} />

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

export const WaTanpaSimpanV2Composition = () => {
  return (
    <Composition
      id="WaTanpaSimpanV2"
      component={WaTanpaSimpanV2}
      durationInFrames={1800}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
