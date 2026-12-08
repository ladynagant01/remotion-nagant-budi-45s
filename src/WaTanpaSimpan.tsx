import {
  AbsoluteFill,
  Composition,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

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
};

const SEGMENTS: Segment[] = [
  {
    start: 0,
    end: 90,
    kicker: "KONTAK GUE PENUH!",
    accent: YELLOW,
    speaker: "budi",
    lines: [
      { text: "CHAT PENJUAL" },
      { text: "SEKALI DOANG?", highlight: true },
    ],
    sub: "Kontak penuh cuma gara-gara chat sekali pakai.",
  },
  {
    start: 90,
    end: 450,
    kicker: "BUDI — SI RIBET",
    accent: ORANGE,
    speaker: "budi",
    lines: [
      { text: "SIMPAN NOMOR" },
      { text: "ISI NAMA..." },
      { text: "CARI LAGI...", highlight: true },
    ],
    sub: "Simpan nomor, isi nama, simpan, cari kontaknya lagi. Ribet!",
  },
  {
    start: 450,
    end: 600,
    kicker: "RAKA — SI PINTAR",
    accent: GREEN,
    speaker: "raka",
    lines: [
      { text: "NGAPAIN" },
      { text: "DISIMPAN?", highlight: true },
    ],
    sub: "Ada cara 3 detik, nggak usah simpan nomor.",
  },
  {
    start: 600,
    end: 840,
    kicker: "TUTORIAL — LANGKAH 1 / 3",
    accent: GREEN,
    speaker: "raka",
    lines: [
      { text: "1. BUKA" },
      { text: "BROWSER", highlight: true },
    ],
    sub: "Buka Chrome atau Safari di HP kamu.",
    phoneStep: 1,
  },
  {
    start: 840,
    end: 1110,
    kicker: "TUTORIAL — LANGKAH 2 / 3",
    accent: GREEN,
    speaker: "raka",
    lines: [
      { text: "2. KETIK" },
      { text: "wa.me/62xxx", highlight: true, poppins: true },
    ],
    sub: "0812-3456-7890 jadi wa.me/6281234567890",
    phoneStep: 2,
  },
  {
    start: 1110,
    end: 1350,
    kicker: "TUTORIAL — LANGKAH 3 / 3",
    accent: GREEN,
    speaker: "raka",
    lines: [
      { text: "3. LANJUTKAN" },
      { text: "KE CHAT", highlight: true },
    ],
    sub: "Fitur resmi WhatsApp — Click to Chat. Tanpa aplikasi tambahan.",
    phoneStep: 3,
  },
  {
    start: 1350,
    end: 1650,
    kicker: "BUDI KAGET",
    accent: YELLOW,
    speaker: "budi",
    lines: [
      { text: "LAH, LANGSUNG" },
      { text: "KEBUKA?!", highlight: true },
    ],
    sub: "Itu fitur resmi WhatsApp, namanya Click to Chat.",
  },
  {
    start: 1650,
    end: 1800,
    kicker: "SAVE VIDEO INI",
    accent: GREEN,
    speaker: "both",
    lines: [
      { text: "SAVE BUAT" },
      { text: "NANTI!", highlight: true },
    ],
    sub: "Follow untuk trik HP berikutnya — Part 2: Salin Teks dari Foto.",
  },
];

const FULL_URL = "wa.me/6281234567890";

const Avatar: React.FC<{
  letter: string;
  name: string;
  color: string;
  active: boolean;
}> = ({ letter, name, color, active }) => {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        opacity: active ? 1 : 0.4,
        transform: active ? "scale(1.08)" : "scale(0.92)",
      }}
    >
      <div
        style={{
          width: 108,
          height: 108,
          borderRadius: "50%",
          backgroundColor: color,
          border: active ? "5px solid white" : "5px solid rgba(255,255,255,0.35)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: BEBAS,
          fontSize: 64,
          color: "white",
          lineHeight: 1,
          boxShadow: active ? "0 0 32px rgba(255,255,255,0.35)" : "none",
        }}
      >
        {letter}
      </div>
      <div
        style={{
          marginTop: 10,
          fontFamily: POPPINS,
          fontWeight: 700,
          fontSize: 26,
          letterSpacing: 2,
          color: active ? "white" : "rgba(255,255,255,0.65)",
        }}
      >
        {name}
      </div>
    </div>
  );
};

const PhoneMockup: React.FC<{ step: 1 | 2 | 3 }> = ({ step }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Step 2 typing
  const seg2 = SEGMENTS[4];
  const local2 = frame - seg2.start;
  const typeProgress = interpolate(local2, [15, 210], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const typed = FULL_URL.slice(0, Math.floor(typeProgress * FULL_URL.length));
  const cursor = frame % 30 < 15 ? "|" : "";

  // Step 3 transition: button -> chat
  const seg3 = SEGMENTS[5];
  const local3 = frame - seg3.start;
  const showChat = step === 3 && local3 >= 120;
  const btnScale = spring({
    frame: Math.max(0, local3),
    fps,
    config: { damping: 12, stiffness: 160 },
  });

  return (
    <div
      style={{
        width: 520,
        height: 620,
        borderRadius: 48,
        backgroundColor: "#0b1410",
        border: "6px solid #334155",
        boxShadow: "0 24px 64px rgba(0,0,0,0.55)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* status bar */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "18px 28px 8px",
          fontFamily: POPPINS,
          fontWeight: 700,
          fontSize: 24,
          color: "white",
        }}
      >
        <span>09:41</span>
        <span style={{ letterSpacing: 4 }}>●●●</span>
      </div>

      {/* address bar */}
      <div
        style={{
          margin: "10px 22px 0",
          backgroundColor: "#1f2937",
          borderRadius: 999,
          padding: "16px 22px",
          fontFamily: POPPINS,
          fontWeight: 700,
          fontSize: step === 2 ? 30 : 28,
          color: step === 1 ? "#94a3b8" : "white",
          whiteSpace: "nowrap",
          overflow: "hidden",
        }}
      >
        {step === 1 ? "Ketik alamat web..." : step === 2 ? `${typed}${cursor}` : FULL_URL}
      </div>

      {/* body */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: 28,
          gap: 18,
        }}
      >
        {step === 1 ? (
          <>
            <div style={{ fontSize: 72 }}>🌐</div>
            <div
              style={{
                fontFamily: POPPINS,
                fontWeight: 700,
                fontSize: 36,
                color: "white",
                textAlign: "center",
              }}
            >
              Chrome / Safari
            </div>
            <div
              style={{
                fontFamily: POPPINS,
                fontSize: 28,
                color: "#94a3b8",
                textAlign: "center",
                lineHeight: 1.4,
              }}
            >
              Buka browser di HP kamu
            </div>
          </>
        ) : null}

        {step === 2 ? (
          <>
            <div
              style={{
                fontFamily: POPPINS,
                fontWeight: 700,
                fontSize: 40,
                color: GREEN,
                textAlign: "center",
                lineHeight: 1.25,
              }}
            >
              wa.me/
              <br />
              6281234567890
            </div>
            <div
              style={{
                backgroundColor: "#1f2937",
                borderRadius: 20,
                padding: "18px 22px",
                fontFamily: POPPINS,
                fontSize: 30,
                lineHeight: 1.5,
                color: "white",
                textAlign: "center",
              }}
            >
              0812-3456-7890
              <br />
              <span style={{ color: YELLOW, fontWeight: 700 }}>
                0 di depan → ganti 62
              </span>
            </div>
          </>
        ) : null}

        {step === 3 && !showChat ? (
          <div
            style={{
              transform: `scale(${btnScale})`,
              backgroundColor: GREEN,
              borderRadius: 999,
              padding: "24px 40px",
              fontFamily: POPPINS,
              fontWeight: 700,
              fontSize: 34,
              color: "white",
              textAlign: "center",
              boxShadow: "0 12px 32px rgba(37,211,102,0.45)",
            }}
          >
            Lanjutkan ke Chat
          </div>
        ) : null}

        {step === 3 && showChat ? (
          <div
            style={{
              width: "100%",
              flex: 1,
              display: "flex",
              flexDirection: "column",
              gap: 14,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                backgroundColor: "#1f2c34",
                borderRadius: 18,
                padding: "14px 18px",
              }}
            >
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: "50%",
                  backgroundColor: GREEN,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: BEBAS,
                  fontSize: 34,
                  color: "white",
                }}
              >
                P
              </div>
              <div
                style={{
                  fontFamily: POPPINS,
                  fontWeight: 700,
                  fontSize: 30,
                  color: "white",
                }}
              >
                0812-3456-7890
              </div>
            </div>
            <div
              style={{
                alignSelf: "flex-end",
                backgroundColor: "#005c4b",
                borderRadius: 18,
                padding: "16px 20px",
                fontFamily: POPPINS,
                fontSize: 28,
                color: "white",
                maxWidth: "92%",
              }}
            >
              Halo, saya mau tanya...
            </div>
            <div
              style={{
                marginTop: "auto",
                backgroundColor: "#1f2937",
                borderRadius: 999,
                padding: "14px 22px",
                fontFamily: POPPINS,
                fontSize: 26,
                color: "#94a3b8",
              }}
            >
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

  const budiActive = seg.speaker === "budi" || seg.speaker === "both";
  const rakaActive = seg.speaker === "raka" || seg.speaker === "both";

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        padding: 72,
        paddingBottom: 140,
        opacity,
        transform: `translateY(${y}px)`,
      }}
    >
      <div
        style={{
          backgroundColor: seg.accent,
          color: "#0f172a",
          fontFamily: POPPINS,
          fontWeight: 700,
          fontSize: 30,
          letterSpacing: 3,
          padding: "13px 26px",
          borderRadius: 999,
          marginBottom: 28,
          textAlign: "center",
        }}
      >
        {seg.kicker}
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "row",
          gap: 72,
          marginBottom: 28,
        }}
      >
        <Avatar letter="B" name="BUDI" color={ORANGE} active={budiActive} />
        <Avatar letter="R" name="RAKA" color={GREEN} active={rakaActive} />
      </div>

      {seg.lines.map((line, i) => (
        <div
          key={i}
          style={{
            fontFamily: line.poppins ? POPPINS : BEBAS,
            fontWeight: line.poppins ? 700 : 400,
            fontSize: line.poppins ? 62 : line.text.length > 14 ? 76 : 88,
            lineHeight: 1.05,
            textAlign: "center",
            color: line.highlight ? seg.accent : "white",
            textShadow: "0 8px 32px rgba(0,0,0,0.45)",
            marginBottom: 6,
            letterSpacing: line.poppins ? 0 : 1,
          }}
        >
          {line.text}
        </div>
      ))}

      {seg.phoneStep ? (
        <div style={{ marginTop: 26 }}>
          <PhoneMockup step={seg.phoneStep} />
        </div>
      ) : null}

      {seg.sub ? (
        <div
          style={{
            marginTop: seg.phoneStep ? 26 : 40,
            fontFamily: POPPINS,
            fontWeight: 400,
            fontSize: seg.phoneStep ? 34 : 38,
            lineHeight: 1.35,
            textAlign: "center",
            color: "#e2e8f0",
            maxWidth: 880,
          }}
        >
          {seg.sub}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const WaTanpaSimpan: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const blobX = interpolate(frame, [0, durationInFrames], [-120, 220]);
  const blobY = interpolate(frame, [0, durationInFrames], [80, -140]);
  const progress = frame / durationInFrames;

  const current =
    SEGMENTS.find((s) => frame >= s.start && frame < s.end) ?? SEGMENTS[0];

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", fontFamily: POPPINS }}>
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, #0f172a 0%, #052e16 55%, #14532d 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 620,
          height: 620,
          borderRadius: "50%",
          backgroundColor: "#22c55e",
          opacity: 0.32,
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
          backgroundColor: "#facc15",
          opacity: 0.2,
          filter: "blur(100px)",
          right: -120 + blobX * 0.4,
          bottom: 120 - blobY,
        }}
      />

      <SegmentView seg={current} />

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
            backgroundColor: GREEN,
          }}
        />
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 56,
          left: 0,
          right: 0,
          textAlign: "center",
          color: "rgba(255,255,255,0.65)",
          fontSize: 28,
          fontWeight: 700,
          letterSpacing: 2,
          fontFamily: POPPINS,
        }}
      >
        WA TANPA SIMPAN NOMOR
      </div>
    </AbsoluteFill>
  );
};

export const WaTanpaSimpanComposition = () => {
  return (
    <Composition
      id="WaTanpaSimpan"
      component={WaTanpaSimpan}
      durationInFrames={1800}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
