import { useCurrentFrame } from "remotion";

export type CharId = "budi" | "raka";
export type Expression = "panic" | "surprised" | "calm" | "happy";
export type Pose = "scratch" | "point" | "thumb" | "idle";

// Voice windows (frames @30fps) — mouth moves only while that character speaks.
export const VOICE_WINDOWS: Record<string, { who: CharId; start: number; end: number }> = {
  s1: { who: "budi", start: 9, end: 163 },
  s2: { who: "budi", start: 189, end: 319 },
  s3: { who: "raka", start: 369, end: 496 },
  s4: { who: "raka", start: 549, end: 676 },
  s5: { who: "raka", start: 789, end: 1175 },
  s6: { who: "raka", start: 1239, end: 1363 },
  s7a: { who: "budi", start: 1479, end: 1577 },
  s7b: { who: "raka", start: 1590, end: 1688 },
  s8: { who: "raka", start: 1692, end: 1800 },
};

export function isSpeaking(who: CharId, frame: number): boolean {
  return Object.values(VOICE_WINDOWS).some(
    (w) => w.who === who && frame >= w.start && frame < w.end
  );
}

const SKIN = "#f6c89f";
const SKIN_DARK = "#e8a87c";

/**
 * Flat 2D cartoon character, drawn with SVG.
 * ~300x400 canvas. Budi = messy hair, orange shirt, panicky.
 * Raka = neat hair, green shirt, calm smile.
 */
export const Character: React.FC<{
  who: CharId;
  active: boolean;
  expression: Expression;
  pose: Pose;
  scale?: number;
}> = ({ who, active, expression, pose, scale = 1 }) => {
  const frame = useCurrentFrame();
  const seed = who === "budi" ? 0 : 47;
  const speaking = isSpeaking(who, frame);

  // idle bob
  const bob = Math.sin((frame + seed) * 0.09) * 4;
  // blink: 6 frames every ~110 frames
  const blinkPhase = (frame + seed) % 110;
  const blink = blinkPhase < 6 ? 0.12 : 1;
  // head tilt / shake
  const tilt =
    expression === "panic"
      ? Math.sin(frame * 0.5) * 3
      : Math.sin((frame + seed) * 0.05) * 2;
  // mouth
  const mouthOpen = speaking
    ? 10 + 12 * Math.abs(Math.sin(frame * 0.62 + seed))
    : expression === "surprised"
      ? 16
      : 0;

  const shirt = who === "budi" ? "#fb923c" : "#25D366";
  const shirtDark = who === "budi" ? "#ea580c" : "#16a34a";
  const hair = who === "budi" ? "#3b2f2f" : "#111827";

  const eyeY = 168;
  const eyeDX = 42;

  return (
    <div
      style={{
        width: 300 * scale,
        height: 400 * scale,
        opacity: active ? 1 : 0.35,
        transform: `scale(${active ? 1.06 : 0.94})`,
        filter: active ? "drop-shadow(0 0 24px rgba(255,255,255,0.25))" : "none",
        transition: "opacity 0.2s",
      }}
    >
      <svg
        viewBox="0 0 300 400"
        width={300 * scale}
        height={400 * scale}
        style={{ display: "block", overflow: "visible" }}
      >
        {/* body / shirt */}
        <g transform={`translate(0 ${bob})`}>
          <rect x="52" y="272" width="196" height="128" rx="34" fill={shirt} />
          <rect x="52" y="272" width="196" height="26" rx="13" fill={shirtDark} opacity="0.35" />
          {/* collar */}
          <path d="M128 278 L150 306 L172 278" fill="none" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
          {/* pocket */}
          <rect x="196" y="322" width="34" height="30" rx="8" fill="rgba(255,255,255,0.25)" />

          {/* arms */}
          {pose === "thumb" ? (
            <g>
              {/* left arm down */}
              <rect x="30" y="290" width="34" height="86" rx="17" fill={shirt} transform="rotate(12 47 290)" />
              {/* right arm up, thumb */}
              <rect x="228" y="196" width="34" height="96" rx="17" fill={shirt} transform="rotate(-18 245 240)" />
              <circle cx="252" cy="192" r="20" fill={SKIN} />
              <rect x="244" y="158" width="16" height="30" rx="8" fill={SKIN} />
            </g>
          ) : pose === "point" ? (
            <g>
              <rect x="30" y="290" width="34" height="86" rx="17" fill={shirt} transform="rotate(12 47 290)" />
              {/* right arm pointing right */}
              <rect x="222" y="292" width="86" height="32" rx="16" fill={shirt} transform="rotate(-14 222 308)" />
              <circle cx="306" cy="282" r="19" fill={SKIN} />
              <rect x="302" y="272" width="26" height="12" rx="6" fill={SKIN} />
            </g>
          ) : pose === "scratch" ? (
            <g>
              <rect x="30" y="290" width="34" height="86" rx="17" fill={shirt} transform="rotate(12 47 290)" />
              {/* right arm up scratching head */}
              <rect x="222" y="196" width="34" height="96" rx="17" fill={shirt} transform="rotate(24 239 240)" />
              <circle cx="232" cy="192" r="20" fill={SKIN} />
              {/* scratch lines */}
              <path d="M214 168 l10 -12 M228 164 l10 -10 M242 166 l8 -12" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
            </g>
          ) : (
            <g>
              <rect x="30" y="290" width="34" height="86" rx="17" fill={shirt} transform="rotate(12 47 290)" />
              <rect x="236" y="290" width="34" height="86" rx="17" fill={shirt} transform="rotate(-12 253 290)" />
            </g>
          )}

          {/* head group */}
          <g transform={`rotate(${tilt} 150 170)`}>
            {/* ears */}
            <circle cx="62" cy="176" r="16" fill={SKIN} />
            <circle cx="238" cy="176" r="16" fill={SKIN} />
            {/* head */}
            <circle cx="150" cy="170" r="88" fill={SKIN} />
            {/* cheeks */}
            <circle cx="96" cy="212" r="14" fill="#f59e7a" opacity="0.55" />
            <circle cx="204" cy="212" r="14" fill="#f59e7a" opacity="0.55" />
            {/* hair */}
            {who === "budi" ? (
              <path
                d="M64 150 Q58 62 118 52 L112 78 L138 46 L146 76 L172 44 L176 74 L204 50 L200 80 Q244 92 236 152 Q220 96 150 96 Q80 96 64 150 Z"
                fill={hair}
              />
            ) : (
              <path
                d="M62 158 Q58 74 150 66 Q242 74 238 158 Q228 104 150 102 Q72 104 62 158 Z"
                fill={hair}
              />
            )}
            {/* eyebrows */}
            {expression === "panic" || expression === "surprised" ? (
              <g stroke="#111827" strokeWidth="7" strokeLinecap="round">
                <path d={`M${150 - eyeDX - 22} ${eyeY - 34} Q${150 - eyeDX} ${eyeY - 48} ${150 - eyeDX + 22} ${eyeY - 36}`} fill="none" />
                <path d={`M${150 + eyeDX - 22} ${eyeY - 36} Q${150 + eyeDX} ${eyeY - 48} ${150 + eyeDX + 22} ${eyeY - 34}`} fill="none" />
              </g>
            ) : (
              <g stroke="#111827" strokeWidth="6" strokeLinecap="round">
                <path d={`M${150 - eyeDX - 20} ${eyeY - 30} L${150 - eyeDX + 20} ${eyeY - 32}`} />
                <path d={`M${150 + eyeDX - 20} ${eyeY - 32} L${150 + eyeDX + 20} ${eyeY - 30}`} />
              </g>
            )}
            {/* eyes */}
            <g>
              <ellipse cx={150 - eyeDX} cy={eyeY} rx="17" ry={17 * blink} fill="white" />
              <ellipse cx={150 + eyeDX} cy={eyeY} rx="17" ry={17 * blink} fill="white" />
              {blink > 0.5 ? (
                <g fill="#111827">
                  <circle cx={150 - eyeDX} cy={eyeY + 2} r="8" />
                  <circle cx={150 + eyeDX} cy={eyeY + 2} r="8" />
                  <circle cx={150 - eyeDX + 3} cy={eyeY - 2} r="2.5" fill="white" />
                  <circle cx={150 + eyeDX + 3} cy={eyeY - 2} r="2.5" fill="white" />
                </g>
              ) : null}
            </g>
            {/* nose */}
            <path d="M150 190 Q158 204 148 208" fill="none" stroke={SKIN_DARK} strokeWidth="5" strokeLinecap="round" />
            {/* mouth */}
            {speaking || expression === "surprised" ? (
              <ellipse cx="150" cy="238" rx="20" ry={Math.max(6, mouthOpen)} fill="#7f1d1d" />
            ) : expression === "happy" ? (
              <path d="M122 232 Q150 262 178 232" fill="none" stroke="#7f1d1d" strokeWidth="7" strokeLinecap="round" />
            ) : (
              <path d="M130 236 Q150 252 170 236" fill="none" stroke="#7f1d1d" strokeWidth="6" strokeLinecap="round" />
            )}
            {/* sweat drop for panicky Budi */}
            {who === "budi" && (expression === "panic" || expression === "surprised") ? (
              <g>
                <path d="M238 108 Q250 128 238 140 Q226 128 238 108 Z" fill="#38bdf8" />
                <circle cx="234" cy="128" r="3" fill="white" opacity="0.8" />
              </g>
            ) : null}
          </g>
        </g>
      </svg>
    </div>
  );
};
