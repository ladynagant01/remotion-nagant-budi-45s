import React from "react";
import {
  AbsoluteFill,
  Composition,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CharacterV3, type CharIdV3, type ExpressionV3, type PoseV3 } from "./characters-v3";
import { SALIN_LINES, SALIN_WORDS, type SalinLine } from "./salinTeksData";

const BEBAS = "'Bebas Neue', 'Arial Narrow', sans-serif";
const POPPINS = "'Poppins', sans-serif";
const GREEN = "#25D366";
const ORANGE = "#fb923c";
const YELLOW = "#facc15";
const PURPLE = "#c084fc";

type Speaker = "budi" | "nagan" | "both";
type PhoneMode = "none" | "photo" | "lens" | "select" | "paste" | "livetext" | "check";

type Segment = {
  start: number;
  end: number;
  line: number; // index into SALIN_LINES (1-based)
  kicker: string;
  accent: string;
  speaker: Speaker;
  lines: { text: string; highlight?: boolean }[];
  phone: PhoneMode;
  budiExpr: ExpressionV3;
  naganExpr: ExpressionV3;
  budiPose: PoseV3;
  naganPose: PoseV3;
  focus?: "budi" | "nagan";
};

// Segments cover 0-1350 contiguously (45.0s — Ezan + Bilqis VO, re-timed
// 2026-12-09); each segment's spoken line comes from SALIN_LINES
// (voiceover-45s.mp3, 45.00s). Frame numbers = seconds * 30.
const SEGMENTS: Segment[] = [
  { start: 0, end: 160, line: 1, kicker: "BUDI — SI RIBET", accent: YELLOW, speaker: "budi", focus: "budi",
    lines: [{ text: "FOTO TULISAN" }, { text: "DIKETIK ULANG?!", highlight: true }], phone: "photo",
    budiExpr: "panic", naganExpr: "calm", budiPose: "handface", naganPose: "idle" },
  { start: 160, end: 278, line: 2, kicker: "BUDI — SI RIBET", accent: ORANGE, speaker: "budi", focus: "budi",
    lines: [{ text: "SETENGAH JAM" }, { text: "BARU SEPARUH!", highlight: true }], phone: "photo",
    budiExpr: "panic", naganExpr: "calm", budiPose: "handface", naganPose: "idle" },
  { start: 278, end: 449, line: 3, kicker: "NAGAN DATANG", accent: PURPLE, speaker: "nagan", focus: "nagan",
    lines: [{ text: "NGAPAIN" }, { text: "DIKETIK MANUAL?", highlight: true }], phone: "none",
    budiExpr: "panic", naganExpr: "calm", budiPose: "handface", naganPose: "point" },
  { start: 449, end: 630, line: 4, kicker: "TUTORIAL — LANGKAH 1 & 2", accent: GREEN, speaker: "nagan",
    lines: [{ text: "1. BUKA FOTO" }, { text: "2. KETUK LENS", highlight: true }], phone: "lens",
    budiExpr: "panic", naganExpr: "calm", budiPose: "idle", naganPose: "point" },
  { start: 630, end: 790, line: 5, kicker: "TUTORIAL — LANGKAH 3", accent: GREEN, speaker: "nagan",
    lines: [{ text: "3. BLOK, SALIN," }, { text: "TEMPEL. BERES!", highlight: true }], phone: "select",
    budiExpr: "panic", naganExpr: "happy", budiPose: "idle", naganPose: "point" },
  { start: 790, end: 867, line: 6, kicker: "BUDI KAGET", accent: YELLOW, speaker: "budi", focus: "budi",
    lines: [{ text: "LAH," }, { text: "SEGAMPANG ITU?!", highlight: true }], phone: "none",
    budiExpr: "surprised", naganExpr: "happy", budiPose: "handface", naganPose: "thumb" },
  { start: 867, end: 1005, line: 7, kicker: "BONUS — IPHONE", accent: PURPLE, speaker: "nagan",
    lines: [{ text: "IPHONE?" }, { text: "LIVE TEXT!", highlight: true }], phone: "livetext",
    budiExpr: "surprised", naganExpr: "calm", budiPose: "idle", naganPose: "point" },
  { start: 1005, end: 1125, line: 8, kicker: "TIPS — CEK ANGKA", accent: YELLOW, speaker: "nagan",
    lines: [{ text: "CEK DULU" }, { text: "ANGKANYA!", highlight: true }], phone: "check",
    budiExpr: "surprised", naganExpr: "calm", budiPose: "idle", naganPose: "point" },
  { start: 1125, end: 1247, line: 9, kicker: "BUDI COBA SENDIRI", accent: GREEN, speaker: "budi", focus: "budi",
    lines: [{ text: "LANGSUNG" }, { text: "KESALIN SEMUA!", highlight: true }], phone: "paste",
    budiExpr: "happy", naganExpr: "happy", budiPose: "thumb", naganPose: "thumb" },
  { start: 1247, end: 1350, line: 10, kicker: "COBA SEKARANG!", accent: GREEN, speaker: "both",
    lines: [{ text: "TAG TEMANMU" }, { text: "YANG MASIH NGETIK!", highlight: true }], phone: "none",
    budiExpr: "happy", naganExpr: "happy", budiPose: "thumb", naganPose: "thumb" },
];

// Word timings (frames) driving the phone animation in segment 5:
// "blok" 21.59s -> f648, "Salin" 23.05s -> f692, "tempel" 23.99s -> f720.
const SEL_FRAME = 648;
const SALIN_FRAME = 692;
const PASTE_FRAME = 720;

const NOTE_LINES = ["Beras 5 kg", "Gula 2 kg", "Kopi 1 bungkus"];

const NotePhoto: React.FC<{ highlight?: boolean; livetext?: boolean }> = ({ highlight, livetext }) => (
  <div style={{ width: "100%", backgroundColor: "#fffbe6", borderRadius: 20, padding: "22px 26px", boxShadow: "0 8px 24px rgba(0,0,0,0.35)" }}>
    <div style={{ fontFamily: POPPINS, fontWeight: 700, fontSize: 30, color: "#1f2937", marginBottom: 10 }}>BELANJA</div>
    {NOTE_LINES.map((t, i) => (
      <div key={i} style={{ fontFamily: POPPINS, fontSize: 28, color: "#334155", lineHeight: 1.5,
        backgroundColor: highlight ? YELLOW : "transparent", borderRadius: 8, padding: "0 8px" }}>{t}</div>
    ))}
    <div style={{ fontFamily: POPPINS, fontWeight: 700, fontSize: 28, color: "#1f2937", marginTop: 8,
      backgroundColor: highlight ? YELLOW : "transparent", borderRadius: 8, padding: "0 8px" }}>
      TOTAL Rp 87.500
    </div>
    {livetext ? (
      <div style={{ marginTop: 14, display: "flex", justifyContent: "center" }}>
        <div style={{ backgroundColor: "white", borderRadius: 16, padding: "10px 22px", fontFamily: POPPINS, fontWeight: 700, fontSize: 26, color: "#2563eb", boxShadow: "0 6px 20px rgba(0,0,0,0.3)" }}>
          Salin&nbsp;&nbsp;|&nbsp;&nbsp;Pilih Semua
        </div>
      </div>
    ) : null}
  </div>
);

const PhoneMockup: React.FC<{ mode: PhoneMode }> = ({ mode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const showSelect = mode === "select" && frame >= SEL_FRAME;
  const showSalinBtn = mode === "select" && frame >= SALIN_FRAME && frame < PASTE_FRAME;
  const showPaste = mode === "select" ? frame >= PASTE_FRAME : mode === "paste" || mode === "check";
  const btnScale = spring({ frame: Math.max(0, frame - SALIN_FRAME), fps, config: { damping: 12, stiffness: 160 } });

  return (
    <div style={{ width: 520, height: 560, borderRadius: 48, backgroundColor: "#0b1410", border: "6px solid #334155",
      boxShadow: "0 24px 64px rgba(0,0,0,0.55)", overflow: "hidden", display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 28px 8px", fontFamily: POPPINS, fontWeight: 700, fontSize: 24, color: "white" }}>
        <span>09:41</span>
        <span style={{ letterSpacing: 4 }}>●●●</span>
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24, gap: 16 }}>
        {showPaste ? (
          <div style={{ width: "100%", flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, backgroundColor: "#1f2c34", borderRadius: 18, padding: "13px 18px" }}>
              <div style={{ width: 54, height: 54, borderRadius: "50%", backgroundColor: GREEN, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BEBAS, fontSize: 32, color: "white" }}>N</div>
              <div style={{ fontFamily: POPPINS, fontWeight: 700, fontSize: 28, color: "white" }}>Catatan</div>
              <div style={{ marginLeft: "auto", fontFamily: POPPINS, fontWeight: 700, fontSize: 24, color: GREEN }}>✓ Ditempel</div>
            </div>
            <div style={{ backgroundColor: "#005c4b", borderRadius: 18, padding: "16px 20px", fontFamily: POPPINS, fontSize: 27, lineHeight: 1.5, color: "white" }}>
              BELANJA<br />Beras 5 kg<br />Gula 2 kg<br />Kopi 1 bungkus<br />
              <span style={{ backgroundColor: mode === "check" ? YELLOW : "transparent", color: mode === "check" ? "#0f172a" : "white", fontWeight: 700, borderRadius: 8, padding: "0 6px" }}>
                TOTAL Rp 87.500
              </span>
              {mode === "check" ? <span style={{ color: YELLOW, fontWeight: 700 }}> ✓</span> : null}
            </div>
            {mode === "check" ? (
              <div style={{ fontFamily: POPPINS, fontSize: 26, color: YELLOW, fontWeight: 700, textAlign: "center" }}>
                Angkanya cocok ✓
              </div>
            ) : null}
            <div style={{ marginTop: "auto", backgroundColor: "#1f2937", borderRadius: 999, padding: "13px 22px", fontFamily: POPPINS, fontSize: 25, color: "#94a3b8" }}>
              Ketik pesan...
            </div>
          </div>
        ) : (
          <>
            <NotePhoto highlight={showSelect} livetext={mode === "livetext"} />
            {mode === "lens" ? (
              <div style={{ display: "flex", alignItems: "center", gap: 12, backgroundColor: GREEN, borderRadius: 999, padding: "12px 26px", fontFamily: POPPINS, fontWeight: 700, fontSize: 28, color: "white", boxShadow: "0 12px 32px rgba(37,211,102,0.45)" }}>
                <span style={{ fontSize: 30 }}>◉</span> Ketuk Lens di sini
              </div>
            ) : null}
            {mode === "photo" ? (
              <div style={{ fontFamily: POPPINS, fontSize: 26, color: "#94a3b8", textAlign: "center", lineHeight: 1.4 }}>
                Foto tulisan — mau disalin ke chat
              </div>
            ) : null}
            {showSalinBtn ? (
              <div style={{ transform: `scale(${btnScale})`, backgroundColor: "#2563eb", borderRadius: 999, padding: "16px 34px", fontFamily: POPPINS, fontWeight: 700, fontSize: 30, color: "white", boxShadow: "0 12px 32px rgba(37,99,235,0.5)" }}>
                Salin
              </div>
            ) : null}
            {mode === "select" && frame >= SALIN_FRAME + 8 && frame < PASTE_FRAME ? (
              <div style={{ fontFamily: POPPINS, fontSize: 26, color: GREEN, fontWeight: 700 }}>✓ Teks disalin!</div>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
};

/** GSAP back.out(1.7) — overshoot then settle (gsap-skills).
 * GSAP formula: c1 = 1.7, c3 = c1 + 1; f(t) = 1 + c3*(t-1)^3 + c1*(t-1)^2. */
const backOut17 = (t: number) => {
  const c1 = 1.7;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

/** Kinetic subtitle: current line's words, active word highlighted yellow.
 * Word pop (gsap-skills recipe): starts 2 frames before the word is heard,
 * scale 0.6 -> 1.0 with back.out(1.7) over 9 frames, opacity 0 -> 1 over 3 frames.
 * Transform/opacity only — no layout animation, so stills stay deterministic. */
const KineticSub: React.FC<{ line: SalinLine }> = ({ line }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const words = SALIN_WORDS.filter((w) => w.line === line.line);
  return (
    <div style={{ marginTop: 20, fontFamily: POPPINS, fontSize: 36, lineHeight: 1.45, textAlign: "center", color: "#e2e8f0", maxWidth: 880 }}>
      {words.map((w, i) => {
        const active = t >= w.start && t < w.end;
        const popStart = w.start * 30 - 2;
        const pop = interpolate(frame, [popStart, popStart + 9], [0, 1], {
          easing: backOut17,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const opacity = interpolate(frame, [popStart, popStart + 3], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const scale = 0.6 + 0.4 * pop;
        // Space lives OUTSIDE the inline-block span: a trailing space inside
        // an inline-block collapses, which jammed the words together.
        return (
          <React.Fragment key={i}>
            <span style={{ display: "inline-block", transform: `scale(${scale})`, opacity, color: active ? YELLOW : "#e2e8f0", fontWeight: active ? 700 : 400 }}>
              {w.text}
            </span>{" "}
          </React.Fragment>
        );
      })}
    </div>
  );
};

const SegmentView: React.FC<{ seg: Segment }> = ({ seg }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - seg.start;
  const total = seg.end - seg.start;
  const line = SALIN_LINES[seg.line - 1];

  const enter = spring({ frame: local, fps, config: { damping: 14, stiffness: 180 } });
  const opacity = interpolate(local, [0, 8, total - 10, total], [0, 1, 1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const y = interpolate(enter, [0, 1], [60, 0]);
  const glide = interpolate(local, [0, total], [1.0, 1.05], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const budiActive = seg.speaker === "budi" || seg.speaker === "both";
  const naganActive = seg.speaker === "nagan" || seg.speaker === "both";
  const speaking = (who: CharIdV3) =>
    (seg.speaker === who || seg.speaker === "both") &&
    frame >= line.startFrame && frame < line.endFrame;

  const hasPhone = seg.phone !== "none";
  const focusScale = seg.focus === "budi" || seg.focus === "nagan" ? 1.12 : 1;
  const charScale = hasPhone ? 0.58 : 0.92 * focusScale;
  const budiScale = seg.focus === "nagan" ? charScale * 0.72 : charScale;
  const naganScale = seg.focus === "budi" ? charScale * 0.72 : charScale;

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", padding: 56, paddingBottom: 130, opacity, transform: `translateY(${y}px) scale(${glide})` }}>
      <div style={{ backgroundColor: seg.accent, color: "#0f172a", fontFamily: POPPINS, fontWeight: 700, fontSize: 29, letterSpacing: 3, padding: "12px 26px", borderRadius: 999, marginBottom: 18, textAlign: "center" }}>
        {seg.kicker}
      </div>

      <div style={{ display: "flex", flexDirection: "row", gap: hasPhone ? 36 : 60, marginBottom: hasPhone ? 12 : 22, alignItems: "flex-end" }}>
        <CharacterV3 who="budi" active={budiActive} expression={seg.budiExpr} pose={seg.budiPose} scale={budiScale} speakingOverride={speaking("budi")} />
        <CharacterV3 who="nagan" active={naganActive} expression={seg.naganExpr} pose={seg.naganPose} scale={naganScale} speakingOverride={speaking("nagan")} />
      </div>

      <div style={{ display: "flex", flexDirection: "row", gap: 60, marginBottom: hasPhone ? 10 : 16 }}>
        <div style={{ fontFamily: POPPINS, fontWeight: 700, fontSize: 26, letterSpacing: 2, color: budiActive ? "white" : "rgba(255,255,255,0.6)", width: 300 * budiScale, textAlign: "center" }}>BUDI</div>
        <div style={{ fontFamily: POPPINS, fontWeight: 700, fontSize: 26, letterSpacing: 2, color: naganActive ? "white" : "rgba(255,255,255,0.6)", width: 300 * naganScale, textAlign: "center" }}>NAGAN</div>
      </div>

      {seg.lines.map((ln, i) => (
        <div key={i} style={{ fontFamily: BEBAS, fontSize: hasPhone ? 68 : ln.text.length > 14 ? 70 : 86, lineHeight: 1.05, textAlign: "center", color: ln.highlight ? seg.accent : "white", textShadow: "0 8px 32px rgba(0,0,0,0.45)", marginBottom: 4, letterSpacing: 1 }}>
          {ln.text}
        </div>
      ))}

      {hasPhone ? (
        <div style={{ marginTop: 18 }}>
          <PhoneMockup mode={seg.phone} />
        </div>
      ) : null}

      <KineticSub line={line} />
    </AbsoluteFill>
  );
};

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

export const SalinTeksFoto: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const blobX = interpolate(frame, [0, durationInFrames], [-120, 220]);
  const blobY = interpolate(frame, [0, durationInFrames], [80, -140]);
  const progress = frame / durationInFrames;

  const current = SEGMENTS.find((s) => frame >= s.start && frame < s.end) ?? SEGMENTS[0];

  return (
    <AbsoluteFill style={{ backgroundColor: "#0b1026", fontFamily: POPPINS }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #0b1026 0%, #12294d 55%, #14532d 100%)" }} />
      <div style={{ position: "absolute", width: 620, height: 620, borderRadius: "50%", backgroundColor: "#22c55e", opacity: 0.28, filter: "blur(90px)", left: blobX, top: 180 + blobY }} />
      <div style={{ position: "absolute", width: 520, height: 520, borderRadius: "50%", backgroundColor: "#a855f7", opacity: 0.22, filter: "blur(100px)", right: -120 + blobX * 0.4, bottom: 120 - blobY }} />
      <Rain />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.45) 100%)" }} />

      <SegmentView seg={current} />

      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 14, backgroundColor: "rgba(255,255,255,0.18)" }}>
        <div style={{ height: "100%", width: `${progress * 100}%`, backgroundColor: GREEN }} />
      </div>

      <div style={{ position: "absolute", bottom: 56, left: 0, right: 0, textAlign: "center", color: "rgba(255,255,255,0.65)", fontSize: 28, fontWeight: 700, letterSpacing: 2, fontFamily: POPPINS }}>
        SALIN TEKS DARI FOTO • PART 2
      </div>
    </AbsoluteFill>
  );
};

export const SalinTeksFotoComposition = () => {
  return (
    <Composition
      id="SalinTeksFoto"
      component={SalinTeksFoto}
      durationInFrames={1350}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
