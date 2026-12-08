import {
  AbsoluteFill,
  Audio,
  Composition,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { uiSwitch, whoosh } from "@remotion/sfx";

// ---------------------------------------------------------------------------
// Scene.tsx — Video 3D 45 detik, 1350 frame, 30 fps, 1080x1920 (9:16)
// 45 detik x 30 fps = 1350 frame (bukan 450 — 450 frame di 30 fps = 15 detik).
// Objek 3D melayang + berputar halus di tengah layar,
// teks motion graphic Bahasa Indonesia dengan efek pop + whoosh,
// voice over dari public/vo.mp3 mulai frame 0.
//
// Catatan jujur soal SFX:
// @remotion/sfx TIDAK punya ekspor bernama `pop` atau `switch`.
// Yang ada: `whoosh` (whoosh.wav) dan `uiSwitch` (switch.wav).
// Jadi efek "switch" di kode ini memakai `uiSwitch`, dan efek pop
// pada teks memakai spring() (bukan file audio `pop` yang tidak ada).
// ---------------------------------------------------------------------------

const FPS = 30;
const DURATION_IN_FRAMES = 1350; // 45 detik x 30 fps = 1350 frame
const WIDTH = 1080;
const HEIGHT = 1920;

// Konfigurasi spring organik — dipakai di SEMUA gerakan 3D dan teks.
const SPRING_CONFIG = { damping: 14, stiffness: 120, mass: 0.8 };

const BEBAS = "'Bebas Neue', 'Arial Narrow', sans-serif";
const POPPINS = "'Poppins', sans-serif";

// ---------------------------------------------------------------------------
// Objek 3D — harus berada di dalam <ThreeCanvas> agar useCurrentFrame()
// Remotion yang menggerakkan rotasinya (bukan useFrame / clock Three.js,
// supaya setiap frame render deterministik).
// ---------------------------------------------------------------------------
const FloatingObject: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Masuk: scale 0 -> 0.7 dengan spring organik (ada overshoot = efek pop).
  // 0.7 supaya objek tidak menutupi teks di bawahnya (cek frame 30: sebelumnya terlalu besar).
  const enter = spring({ frame, fps, config: SPRING_CONFIG });
  const scale = interpolate(enter, [0, 1], [0, 0.7]);

  // Berputar halus: 2 putaran penuh sumbu Y + 1 putaran sumbu X selama 45 detik.
  const rotationY = interpolate(frame, [0, DURATION_IN_FRAMES], [0, Math.PI * 4]);
  const rotationX = interpolate(frame, [0, DURATION_IN_FRAMES], [0.35, Math.PI * 2 + 0.35]);

  // Melayang: naik-turun halus mengikuti sinus (periode ~2 detik).
  const floatY = Math.sin(frame * 0.105) * 0.32;

  // Kamera / objek: sedikit mendekat di awal lewat scale spring di atas,
  // lalu rotasi + melayang yang terus jalan sampai frame terakhir.
  return (
    <mesh
      position={[0, floatY + 0.7, 0]}
      rotation={[rotationX, rotationY, 0.25]}
      scale={scale}
    >
      <torusKnotGeometry args={[1, 0.32, 220, 36]} />
      <meshStandardMaterial color="#a855f7" metalness={0.55} roughness={0.25} />
    </mesh>
  );
};

// Cincin tipis yang mengorbit berlawanan arah — memberi kesan kedalaman.
const OrbitRing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: SPRING_CONFIG });
  const scale = interpolate(enter, [0, 1], [0, 0.7]);

  const rotationZ = interpolate(frame, [0, DURATION_IN_FRAMES], [0, -Math.PI * 2]);
  const rotationX = interpolate(frame, [0, DURATION_IN_FRAMES], [Math.PI / 3, Math.PI / 3 + 0.6]);

  return (
    <mesh rotation={[rotationX, 0, rotationZ]} position={[0, 0.7, 0]} scale={scale}>
      <torusGeometry args={[1.9, 0.025, 16, 120]} />
      <meshStandardMaterial color="#22d3ee" metalness={0.7} roughness={0.3} />
    </mesh>
  );
};

// ---------------------------------------------------------------------------
// Teks motion graphic — satu beat tampil 15 detik (150 frame).
// ---------------------------------------------------------------------------
type TextBeatProps = {
  start: number;
  end: number;
  title: string;
  subtitle: string;
};

const TextBeat: React.FC<TextBeatProps> = ({ start, end, title, subtitle }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - start;
  const total = end - start;

  // Pop masuk: spring organik, scale 0.6 -> 1 dengan overshoot.
  const pop = spring({ frame: local, fps, config: SPRING_CONFIG });
  const scale = interpolate(pop, [0, 1], [0.6, 1]);
  const y = interpolate(pop, [0, 1], [48, 0]);

  // Fade masuk 10 frame, fade keluar 15 frame terakhir.
  const opacity = interpolate(
    local,
    [0, 10, total - 15, total],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: 300,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          opacity,
          transform: `translateY(${y}px) scale(${scale})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "0 64px",
        }}
      >
        <div
          style={{
            fontFamily: BEBAS,
            fontSize: 118,
            lineHeight: 1,
            letterSpacing: 2,
            color: "#facc15",
            textAlign: "center",
            textShadow: "0 10px 36px rgba(0,0,0,0.55)",
          }}
        >
          {title}
        </div>
        <div
          style={{
            marginTop: 18,
            fontFamily: POPPINS,
            fontWeight: 400,
            fontSize: 36,
            lineHeight: 1.4,
            color: "#e2e8f0",
            textAlign: "center",
            textShadow: "0 4px 18px rgba(0,0,0,0.55)",
          }}
        >
          {subtitle}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Scene utama
// ---------------------------------------------------------------------------
export const Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const progress = frame / durationInFrames;

  // Label atas: fade-in halus di awal.
  const labelEnter = spring({ frame, fps: FPS, config: SPRING_CONFIG });
  const labelOpacity = interpolate(labelEnter, [0, 1], [0, 1]);
  const labelY = interpolate(labelEnter, [0, 1], [-16, 0]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0b1026", fontFamily: POPPINS }}>
      {/* Latar gradasi malam indigo -> teal */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, #0b1026 0%, #12294d 55%, #14532d 100%)",
        }}
      />

      {/* Objek 3D di tengah layar */}
      <ThreeCanvas
        width={WIDTH}
        height={HEIGHT}
        camera={{ fov: 42, position: [0, 0, 8] }}
        dpr={1}
        gl={{ antialias: true, alpha: true }}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: WIDTH,
          height: HEIGHT,
        }}
      >
        <color attach="background" args={["#0b1026"]} />
        <ambientLight intensity={1.4} />
        <pointLight position={[10, 10, 10]} intensity={120} />
        <pointLight position={[-10, -6, 6]} intensity={50} color="#22d3ee" />
        <FloatingObject />
        <OrbitRing />
      </ThreeCanvas>

      {/* Vignette supaya teks tetap terbaca */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 52%, rgba(0,0,0,0.45) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Label atas */}
      <div
        style={{
          position: "absolute",
          top: 72,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: labelOpacity,
          transform: `translateY(${labelY}px)`,
          fontFamily: POPPINS,
          fontWeight: 700,
          fontSize: 28,
          letterSpacing: 4,
          color: "rgba(255,255,255,0.85)",
        }}
      >
        VIDEO 3D • 45 DETIK
      </div>

      {/* Tiga beat teks, masing-masing 15 detik = 450 frame */}
      {frame >= 0 && frame < 450 ? (
        <TextBeat
          start={0}
          end={450}
          title="MELAYANG"
          subtitle="Objek 3D melayang di udara"
        />
      ) : null}
      {frame >= 450 && frame < 900 ? (
        <TextBeat
          start={450}
          end={900}
          title="BERPUTAR HALUS"
          subtitle="Berputar 360° tanpa henti"
        />
      ) : null}
      {frame >= 900 && frame < 1350 ? (
        <TextBeat
          start={900}
          end={1350}
          title="SINEMATIK"
          subtitle="Gerakan mulus di setiap frame"
        />
      ) : null}

      {/* Progress bar bawah */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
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
            backgroundColor: "#a855f7",
          }}
        />
      </div>

      {/* Voice over: mulai frame 0, file public/vo.mp3 */}
      <Audio src={staticFile("vo.mp3")} />

      {/* SFX tepat di transisi — @remotion/sfx adalah URL string, diputar via <Audio> */}
      <Sequence from={0} durationInFrames={40} layout="none">
        <Audio src={whoosh} />
      </Sequence>
      <Sequence from={450} durationInFrames={40} layout="none">
        <Audio src={uiSwitch} />
      </Sequence>
      <Sequence from={900} durationInFrames={40} layout="none">
        <Audio src={whoosh} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const SceneComposition = () => {
  return (
    <Composition
      id="Scene3D"
      component={Scene}
      durationInFrames={DURATION_IN_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  );
};
