import {
  AbsoluteFill,
  Composition,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

type Segment = {
  start: number;
  end: number;
  kicker: string;
  lines: { text: string; highlight?: boolean }[];
  sub?: string;
  accent: string;
};

const SEGMENTS: Segment[] = [
  {
    start: 0,
    end: 90,
    kicker: "JANGAN SKIP",
    lines: [
      { text: "KAMU LAGI" },
      { text: "DIJEBAK.", highlight: true },
    ],
    sub: "Ini soal otakmu, bukan soal niatmu.",
    accent: "#facc15",
  },
  {
    start: 90,
    end: 210,
    kicker: "KENAPA, YA?",
    lines: [
      { text: "Niatnya cek HP" },
      { text: "5 menit.", highlight: true },
    ],
    sub: "Tiba-tiba 1 jam hilang begitu saja.",
    accent: "#fb7185",
  },
  {
    start: 210,
    end: 360,
    kicker: "FAKTANYA",
    lines: [
      { text: "Bukan kamu" },
      { text: "yang lemah.", highlight: true },
    ],
    sub: "Otakmu memang dirancang untuk ketagihan.",
    accent: "#38bdf8",
  },
  {
    start: 360,
    end: 540,
    kicker: "ALASAN 1 / 3",
    lines: [
      { text: "DOPAMIN", highlight: true },
      { text: "Tiap scroll itu" },
      { text: "tebak-tebakan." },
    ],
    sub: "Bisa lucu, bisa zonk. Otakmu ketagihan menebak.",
    accent: "#facc15",
  },
  {
    start: 540,
    end: 720,
    kicker: "ALASAN 2 / 3",
    lines: [
      { text: "TANPA AKHIR", highlight: true },
      { text: "Nggak ada" },
      { text: "halaman terakhir." },
    ],
    sub: "Scroll-nya tidak pernah selesai.",
    accent: "#fb7185",
  },
  {
    start: 720,
    end: 900,
    kicker: "ALASAN 3 / 3",
    lines: [
      { text: "ALGORITMA", highlight: true },
      { text: "Makin lama kamu" },
      { text: "nonton, makin" },
      { text: "dia paham kamu." },
    ],
    sub: "Dia tahu persis apa yang bikin kamu bertahan.",
    accent: "#38bdf8",
  },
  {
    start: 900,
    end: 1080,
    kicker: "COBA MALAM INI",
    lines: [
      { text: "Taruh HP di luar" },
      { text: "kamar, 1 jam" },
      { text: "sebelum tidur.", highlight: true },
    ],
    sub: "Follow untuk Part 2 — cara lepas dari jebakan ini.",
    accent: "#4ade80",
  },
];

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

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        padding: 72,
        opacity,
        transform: `translateY(${y}px)`,
      }}
    >
      <div
        style={{
          backgroundColor: seg.accent,
          color: "#0f172a",
          fontFamily: "sans-serif",
          fontWeight: 900,
          fontSize: 32,
          letterSpacing: 4,
          padding: "14px 28px",
          borderRadius: 999,
          marginBottom: 48,
        }}
      >
        {seg.kicker}
      </div>

      {seg.lines.map((line, i) => (
        <div
          key={i}
          style={{
            fontFamily: "sans-serif",
            fontWeight: 900,
            fontSize: line.text.length > 14 ? 76 : 92,
            lineHeight: 1.05,
            textAlign: "center",
            color: line.highlight ? seg.accent : "white",
            textShadow: "0 8px 32px rgba(0,0,0,0.45)",
            marginBottom: 8,
          }}
        >
          {line.text}
        </div>
      ))}

      {seg.sub ? (
        <div
          style={{
            marginTop: 48,
            fontFamily: "sans-serif",
            fontWeight: 600,
            fontSize: 38,
            lineHeight: 1.35,
            textAlign: "center",
            color: "#e2e8f0",
            maxWidth: 860,
          }}
        >
          {seg.sub}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const ScrollTrap: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const blobX = interpolate(frame, [0, durationInFrames], [-120, 220]);
  const blobY = interpolate(frame, [0, durationInFrames], [80, -140]);
  const progress = frame / durationInFrames;

  const current = SEGMENTS.find((s) => frame >= s.start && frame < s.end) ?? SEGMENTS[0];

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", fontFamily: "sans-serif" }}>
      {/* background gradient + moving blobs */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, #0f172a 0%, #1e1b4b 55%, #312e81 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 620,
          height: 620,
          borderRadius: "50%",
          backgroundColor: "#7c3aed",
          opacity: 0.35,
          filter: "blur(90px)",
          left: blobX,
          top: 180 + blobY,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 520,
          height: 520,
          borderRadius: "50%",
          backgroundColor: "#db2777",
          opacity: 0.28,
          filter: "blur(100px)",
          right: -120 + blobX * 0.4,
          bottom: 120 - blobY,
        }}
      />

      <SegmentView seg={current} />

      {/* progress bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 14,
          backgroundColor: "rgba(255,255,255,0.18)",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${progress * 100}%`,
            backgroundColor: "#facc15",
          }}
        />
      </div>

      {/* footer */}
      <div
        style={{
          position: "absolute",
          bottom: 64,
          left: 0,
          right: 0,
          textAlign: "center",
          color: "rgba(255,255,255,0.65)",
          fontSize: 28,
          fontWeight: 700,
          letterSpacing: 2,
        }}
      >
        KENAPA KAMU NGGAK BISA BERHENTI SCROLL?
      </div>
    </AbsoluteFill>
  );
};

export const ScrollTrapComposition = () => {
  return (
    <Composition
      id="ScrollTrapVertical"
      component={ScrollTrap}
      durationInFrames={1080}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
