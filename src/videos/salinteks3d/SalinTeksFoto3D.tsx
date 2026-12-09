// Nagan & Budi — 15 s bridge test: flat 2D cartoon cards (toon.ts Pen API) in a 3D night room,
// rendered with three.js inside Remotion. Post chain (same order as the bridge short):
//   RenderPass -> InkPass (world ink lines, own pass) -> lens blur pre + main (thin-lens DOF per shot) ->
//   [bloom (emissive only) + NEUTRAL tone mapping + colour grade] (one merged EffectPass), MSAA 4.
// The composer is postprocessing's own EffectComposer, driven manually with useFrame (renderPriority 1),
// because the @react-three/postprocessing v3 wrapper does not run raw Pass children (InkPass) —
// with the wrapper the canvas stayed blank. Every pixel-sized parameter is specified at 1080x1920
// and scaled with the output size.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, continueRender, delayRender, getInputProps, interpolate, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { BlendFunction, BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { HalfFloatType } from "three";
import { World, loadKit } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur, GrainEffect } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { Kit } from "./build";
import { TOTAL, FLASH_AT, SHOTS, layersAt, dofAt } from "./story";
import { SALIN_LINES, SALIN_WORDS } from "../../salinTeksData";

/** GSAP back.out(1.7) — overshoot then settle (gsap-skills), same as the 2D version. */
const backOut17 = (t: number) => {
  const c1 = 1.7;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

/** Kinetic subtitle overlay (new — the 3D version had none). Current line's words,
 * active word yellow; each word pops (back.out(1.7)) 2 frames before it is heard.
 * Poppins Bold ~88 px — BIG on purpose (Lady: subtitle kecil di shot Godot v3
 * dan di sini tidak ada sama sekali). Sits above the 3D canvas, below nothing. */
const KineticSub3D: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const line = SALIN_LINES.find((l) => t >= l.start - 0.1 && t < l.end + 0.3) ?? null;
  if (!line) return null;
  const words = SALIN_WORDS.filter((w) => w.line === line.line);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", pointerEvents: "none" }}>
      {/* dark scrim pill behind the text: the subtitle must stay readable over the
          BRIGHT phone screen too (p-660 QA: white on white was low-contrast) */}
      <div style={{ display: "inline-block", marginBottom: 140, maxWidth: 1000, backgroundColor: "rgba(8, 12, 28, 0.45)", borderRadius: 28, padding: "14px 30px", fontFamily: "'Poppins', sans-serif", fontSize: 88, lineHeight: 1.18, textAlign: "center", color: "#f2f5f9", fontWeight: 600, textShadow: "0 2px 0 rgba(0,0,0,0.55), 0 8px 30px rgba(0,0,0,0.8)" }}>
        {words.map((w, i) => {
          const active = t >= w.start && t < w.end;
          const popStart = w.start * 30 - 2;
          const pop = interpolate(f, [popStart, popStart + 9], [0, 1], {
            easing: backOut17,
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const opacity = interpolate(f, [popStart, popStart + 3], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const scale = 0.6 + 0.4 * pop;
          // Space lives OUTSIDE the inline-block span: a trailing space inside
          // an inline-block collapses, which jams the words together.
          return (
            <React.Fragment key={i}>
              <span style={{ display: "inline-block", transform: `scale(${scale})`, opacity, color: active ? "#facc15" : "#f2f5f9", fontWeight: active ? 800 : 600 }}>
                {w.text}
              </span>{" "}
            </React.Fragment>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const SALINTEKS3D_FRAMES = TOTAL;

type PostToggles = { ink: boolean; lens: boolean; pre: boolean; bloom: boolean; grade: boolean; grain: boolean };
const toggles = (): PostToggles => ({ ink: true, lens: true, pre: true, bloom: true, grade: true, grain: false, ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}) });

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();

const useKit = () => {
  const [kit, setKit] = useState<Kit | null>(null);
  const [handle] = useState(() => delayRender("salinteks3d kit"));
  useEffect(() => { loadKit().then((k) => { setKit(k); continueRender(handle); }); }, [handle]);
  return kit;
};

const Inner: React.FC<{ id: number; kit: Kit }> = ({ id, kit }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl, size } = useThree();
  const world = useMemo(() => new World(kit), [kit]);
  const target = useMemo(() => new THREE.Vector3(), []);
  const on = useMemo(toggles, []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.night, GRADE_STRENGTH.night),
    grain: new GrainEffect({ amount: 0.025, cellPx: 1.5 }),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const noPost = (getInputProps() as { noPost?: boolean }).noPost;
  const msaa = (getInputProps() as { post?: { msaa?: number } }).post?.msaa ?? 4;
  const composer = useMemo(() => {
    if (noPost) return null;
    const c = new EffectComposer(gl, { multisampling: msaa, frameBufferType: HalfFloatType });
    c.addPass(new RenderPass(scene, camera as THREE.PerspectiveCamera));
    if (on.ink) c.addPass(fx.ink);
    if (on.lens && on.pre) c.addPass(new EffectPass(camera as THREE.PerspectiveCamera, fx.lens.pre));
    if (on.lens) c.addPass(new EffectPass(camera as THREE.PerspectiveCamera, fx.lens.main));
    if (on.bloom || on.grade) {
      const effs = [];
      if (on.bloom) effs.push(fx.bloom);
      effs.push(fx.tone);
      if (on.grade) effs.push(fx.grade);
      c.addPass(new EffectPass(camera as THREE.PerspectiveCamera, ...effs));
    }
    if (on.grain) c.addPass(new EffectPass(camera as THREE.PerspectiveCamera, fx.grain));
    return c;
  }, [gl, scene, camera, fx, on, noPost, msaa]);
  useEffect(() => { composer?.setSize(size.width, size.height); }, [composer, size]);
  // take over the render loop (priority > 0 disables R3F's default render); with noPost the
  // composer is null and priority 0 lets R3F render normally
  useFrame(() => { composer?.render(); }, noPost ? 0 : 1);
  const cam = camera as THREE.PerspectiveCamera;
  target.copy(world.update(id, f, cam, scene));
  noInkFallback(world.root);
  const d = dofAt(f);
  cam.getWorldDirection(fwd);
  if (d.focus) fpt.set(...d.focus(f)); else fpt.copy(target);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = d.cInf;
  gradeFor(fx.grade, SHOTS[id - 1].light);
  fx.grain.seed = f;
  return <primitive object={world.root} dispose={null} />;
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
const ShotView: React.FC<{ id: number; kit: Kit; alpha: number }> = ({ id, kit, alpha }) => (
  <AbsoluteFill style={{ opacity: alpha }}>
    <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows={((getInputProps() as { post?: { shadows?: boolean } }).post?.shadows ?? true)} gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
      camera={{ fov: 40, near: 0.2, far: 1500 }}>
      <Inner id={id} kit={kit} />
    </ThreeCanvas>
  </AbsoluteFill>
);

export const SalinTeksFoto3DShort: React.FC = () => {
  const f = useCurrentFrame();
  const kit = useKit();
  if (!kit) return null;
  const flash = FLASH_AT >= 0 && f >= FLASH_AT && f < FLASH_AT + 4 ? [1, 0.75, 0.45, 0.2][f - FLASH_AT] : 0;
  return (
    <AbsoluteFill style={{ background: "#16283d" }}>
      {layersAt(f).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} kit={kit} alpha={l.alpha} />)}
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
      <KineticSub3D />
    </AbsoluteFill>
  );
};

export const SalinTeksFoto3DComposition = () => {
  return (
    <Composition
      id="SalinTeksFoto3D"
      component={SalinTeksFoto3DShort}
      durationInFrames={TOTAL}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
