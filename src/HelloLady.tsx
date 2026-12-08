import {
  AbsoluteFill,
  Composition,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export const HelloLadyComposition = () => {
  return (
    <Composition
      id="HelloLady"
      component={HelloLady}
      durationInFrames={90}
      fps={30}
      width={1280}
      height={720}
    />
  );
};

export const HelloLady: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const opacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateRight: "clamp",
  });
  const scale = spring({ frame, fps, config: { damping: 12 } });
  const subtitleOpacity = interpolate(frame, [25, 45], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#111827",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
      }}
    >
      <h1
        style={{
          opacity,
          transform: `scale(${scale})`,
          color: "white",
          fontSize: 96,
          fontFamily: "sans-serif",
          margin: 0,
        }}
      >
        Halo, Lady!
      </h1>
      <p
        style={{
          opacity: subtitleOpacity,
          color: "#93c5fd",
          fontSize: 36,
          fontFamily: "sans-serif",
          marginTop: 24,
        }}
      >
        Video pertamamu dengan Remotion
      </p>
    </AbsoluteFill>
  );
};
