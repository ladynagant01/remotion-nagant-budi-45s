// Debug probe: plain R3F red box in ThreeCanvas, no world, no post.
import React from "react";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";

const Box: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <mesh rotation={[0.4, f * 0.02, 0]} position={[0, 0, 0]}>
      <boxGeometry args={[1.5, 1.5, 1.5]} />
      <meshStandardMaterial color="#ff2244" />
    </mesh>
  );
};

export const NaganBudiDebug: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#16283d" }}>
      <ThreeCanvas width={1080} height={1920} camera={{ fov: 40, near: 0.2, far: 1500, position: [0, 0, -5] }}>
        <ambientLight intensity={1.5} />
        <directionalLight position={[2, 3, -2]} intensity={2} />
        <Box />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

export const NaganBudiDebugComposition = () => (
  <Composition id="NaganBudiDebug" component={NaganBudiDebug} durationInFrames={30} fps={30} width={1080} height={1920} />
);
