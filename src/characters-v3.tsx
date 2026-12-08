import { useCurrentFrame } from "remotion";

export type CharIdV3 = "nagan" | "budi";
export type ExpressionV3 = "panic" | "surprised" | "calm" | "happy";
export type PoseV3 = "point" | "thumb" | "idle" | "handface";

// Voice windows (frames @30fps) on the 60s timeline — mouth moves only while speaking.
// Derived from faster-whisper word timestamps on voiceover-60s.wav (see SCRIPT-V3-60s.md).
export const VOICE_WINDOWS_V3: Record<string, { who: CharIdV3; start: number; end: number }> = {
  b1: { who: "budi", start: 16, end: 147 },
  b2a: { who: "budi", start: 179, end: 241 },
  b2b: { who: "budi", start: 257, end: 280 },
  b3: { who: "budi", start: 306, end: 360 },
  n4: { who: "nagan", start: 400, end: 464 },
  n5: { who: "nagan", start: 491, end: 597 },
  n6: { who: "nagan", start: 622, end: 695 },
  n7: { who: "nagan", start: 719, end: 1033 },
  n8: { who: "nagan", start: 1058, end: 1145 },
  n9: { who: "nagan", start: 1170, end: 1307 },
  b10: { who: "budi", start: 1334, end: 1400 },
  n11: { who: "nagan", start: 1426, end: 1540 },
  n13: { who: "nagan", start: 1566, end: 1676 },
  b14: { who: "budi", start: 1700, end: 1752 },
};

export function isSpeakingV3(who: CharIdV3, frame: number): boolean {
  return Object.values(VOICE_WINDOWS_V3).some(
    (w) => w.who === who && frame >= w.start && frame < w.end
  );
}

const SKIN = "#ffd9b8";
const SKIN_DARK = "#e8a87c";
const INK = "#171019"; // thick ink outline, echoing the low-poly reference's inked edges
const NAGAN_PURPLE = "#7c3aed";
const NAGAN_PINK = "#f472b6";

/**
 * Original 2D cartoon characters, drawn with SVG, ink-outlined.
 * Nagan: long purple hair with pink highlights, round glasses, black sleeveless
 *   turtleneck, pearl necklace. Confident, calm.
 * Budi (v3): white spiky hair, bright blue eyes, black high-collar outfit,
 *   hand near his face when panicking. Original design — not Gojo, not a recreation.
 */
export const CharacterV3: React.FC<{
  who: CharIdV3;
  active: boolean;
  expression: ExpressionV3;
  pose: PoseV3;
  scale?: number;
  /** When set, overrides the v3 voice-window mouth animation (e.g. SalinTeksFoto). */
  speakingOverride?: boolean;
}> = ({ who, active, expression, pose, scale = 1, speakingOverride }) => {
  const frame = useCurrentFrame();
  const seed = who === "nagan" ? 31 : 0;
  const speaking = speakingOverride ?? isSpeakingV3(who, frame);

  const bob = Math.sin((frame + seed) * 0.09) * 4;
  const blinkPhase = (frame + seed) % 110;
  const blink = blinkPhase < 6 ? 0.12 : 1;
  const tilt =
    expression === "panic"
      ? Math.sin(frame * 0.5) * 3
      : Math.sin((frame + seed) * 0.05) * 2;
  const mouthOpen = speaking
    ? 10 + 12 * Math.abs(Math.sin(frame * 0.62 + seed))
    : expression === "surprised"
      ? 16
      : 0;

  const eyeY = 168;
  const eyeDX = 42;

  return (
    <div
      style={{
        width: 300 * scale,
        height: 400 * scale,
        opacity: active ? 1 : 0.35,
        transform: `scale(${active ? 1.06 : 0.94})`,
        filter: active ? "drop-shadow(0 0 24px rgba(255,255,255,0.22))" : "none",
        transition: "opacity 0.2s",
      }}
    >
      <svg
        viewBox="0 0 300 400"
        width={300 * scale}
        height={400 * scale}
        style={{ display: "block", overflow: "visible" }}
      >
        <g transform={`translate(0 ${bob})`}>
          {who === "nagan" ? (
            <>
              {/* back hair: long purple mass past the shoulders */}
              <path
                d="M52 150 Q40 60 96 34 Q150 12 204 34 Q260 60 248 150 L256 260 Q252 330 236 372 L196 372 Q206 300 198 250 L102 250 Q94 300 104 372 L64 372 Q48 330 44 260 Z"
                fill={NAGAN_PURPLE}
                stroke={INK}
                strokeWidth="5"
                strokeLinejoin="round"
              />
              {/* pink highlight strands in back hair */}
              <path d="M84 60 Q70 140 78 240" fill="none" stroke={NAGAN_PINK} strokeWidth="7" strokeLinecap="round" opacity="0.85" />
              <path d="M216 60 Q230 140 222 240" fill="none" stroke={NAGAN_PINK} strokeWidth="7" strokeLinecap="round" opacity="0.85" />
              <path d="M150 30 Q146 90 150 150" fill="none" stroke={NAGAN_PINK} strokeWidth="5" strokeLinecap="round" opacity="0.6" />

              {/* bare shoulders / arms (sleeveless) */}
              <rect x="58" y="286" width="36" height="88" rx="18" fill={SKIN} stroke={INK} strokeWidth="4" transform="rotate(10 76 286)" />
              <rect x="206" y="286" width="36" height="88" rx="18" fill={SKIN} stroke={INK} strokeWidth="4" transform="rotate(-10 224 286)" />
              {/* torso: black sleeveless turtleneck */}
              <path
                d="M84 282 Q150 262 216 282 L228 400 L72 400 Z"
                fill="#111827"
                stroke={INK}
                strokeWidth="5"
                strokeLinejoin="round"
              />
              {/* turtleneck collar */}
              <path d="M124 268 L176 268 L186 296 Q150 308 114 296 Z" fill="#1f2937" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
              {/* pearl necklace */}
              <g fill="#f8fafc" stroke={INK} strokeWidth="2">
                <circle cx="126" cy="302" r="6" /><circle cx="138" cy="308" r="6" />
                <circle cx="150" cy="310" r="6" /><circle cx="162" cy="308" r="6" />
                <circle cx="174" cy="302" r="6" />
              </g>
              {/* pointing / thumb arm (skin, sleeveless) */}
              {pose === "point" ? (
                <g>
                  <rect x="222" y="292" width="86" height="30" rx="15" fill={SKIN} stroke={INK} strokeWidth="4" transform="rotate(-14 222 307)" />
                  <circle cx="306" cy="282" r="18" fill={SKIN} stroke={INK} strokeWidth="4" />
                  <rect x="302" y="272" width="26" height="12" rx="6" fill={SKIN} stroke={INK} strokeWidth="3" />
                </g>
              ) : pose === "thumb" ? (
                <g>
                  <rect x="228" y="200" width="32" height="92" rx="16" fill={SKIN} stroke={INK} strokeWidth="4" transform="rotate(-18 244 244)" />
                  <circle cx="252" cy="196" r="19" fill={SKIN} stroke={INK} strokeWidth="4" />
                  <rect x="244" y="162" width="15" height="28" rx="7" fill={SKIN} stroke={INK} strokeWidth="3" />
                </g>
              ) : null}

              {/* head */}
              <g transform={`rotate(${tilt} 150 170)`}>
                <circle cx="62" cy="176" r="15" fill={SKIN} stroke={INK} strokeWidth="4" />
                <circle cx="238" cy="176" r="15" fill={SKIN} stroke={INK} strokeWidth="4" />
                <circle cx="150" cy="170" r="86" fill={SKIN} stroke={INK} strokeWidth="5" />
                <circle cx="98" cy="210" r="13" fill="#f59e7a" opacity="0.5" />
                <circle cx="202" cy="210" r="13" fill="#f59e7a" opacity="0.5" />
                {/* front hair: fringe + side strands framing the face */}
                <path
                  d="M64 158 Q58 70 150 62 Q242 70 236 158 Q232 118 210 106 Q214 128 202 132 Q190 100 150 98 Q110 100 98 132 Q86 128 90 106 Q68 118 64 158 Z"
                  fill={NAGAN_PURPLE}
                  stroke={INK}
                  strokeWidth="4"
                  strokeLinejoin="round"
                />
                <path d="M96 100 Q88 150 94 196" fill="none" stroke={NAGAN_PINK} strokeWidth="5" strokeLinecap="round" opacity="0.8" />
                <path d="M204 100 Q212 150 206 196" fill="none" stroke={NAGAN_PINK} strokeWidth="5" strokeLinecap="round" opacity="0.8" />
                {/* eyebrows */}
                <g stroke="#171019" strokeWidth="6" strokeLinecap="round">
                  <path d={`M${150 - eyeDX - 20} ${eyeY - 30} L${150 - eyeDX + 20} ${eyeY - 32}`} />
                  <path d={`M${150 + eyeDX - 20} ${eyeY - 32} L${150 + eyeDX + 20} ${eyeY - 30}`} />
                </g>
                {/* eyes */}
                <g>
                  <ellipse cx={150 - eyeDX} cy={eyeY} rx="17" ry={17 * blink} fill="white" stroke={INK} strokeWidth="3" />
                  <ellipse cx={150 + eyeDX} cy={eyeY} rx="17" ry={17 * blink} fill="white" stroke={INK} strokeWidth="3" />
                  {blink > 0.5 ? (
                    <g fill="#171019">
                      <circle cx={150 - eyeDX} cy={eyeY + 2} r="8" />
                      <circle cx={150 + eyeDX} cy={eyeY + 2} r="8" />
                      <circle cx={150 - eyeDX + 3} cy={eyeY - 2} r="2.5" fill="white" />
                      <circle cx={150 + eyeDX + 3} cy={eyeY - 2} r="2.5" fill="white" />
                    </g>
                  ) : null}
                </g>
                {/* round glasses */}
                <g fill="none" stroke={INK} strokeWidth="4">
                  <circle cx={150 - eyeDX} cy={eyeY} r="26" />
                  <circle cx={150 + eyeDX} cy={eyeY} r="26" />
                  <path d={`M${150 - eyeDX + 26} ${eyeY - 4} Q150 ${eyeY - 12} ${150 + eyeDX - 26} ${eyeY - 4}`} />
                  <path d={`M${150 - eyeDX - 26} ${eyeY} L68 ${eyeY - 8}`} />
                  <path d={`M${150 + eyeDX + 26} ${eyeY} L232 ${eyeY - 8}`} />
                </g>
                {/* nose + mouth */}
                <path d="M150 190 Q158 204 148 208" fill="none" stroke={SKIN_DARK} strokeWidth="5" strokeLinecap="round" />
                {speaking || expression === "surprised" ? (
                  <ellipse cx="150" cy="238" rx="20" ry={Math.max(6, mouthOpen)} fill="#7f1d1d" stroke={INK} strokeWidth="3" />
                ) : expression === "happy" ? (
                  <path d="M122 232 Q150 264 178 232" fill="none" stroke="#7f1d1d" strokeWidth="7" strokeLinecap="round" />
                ) : (
                  <path d="M132 236 Q150 250 168 236" fill="none" stroke="#7f1d1d" strokeWidth="6" strokeLinecap="round" />
                )}
              </g>
            </>
          ) : (
            <>
              {/* Budi v3: black high-collar outfit */}
              <rect x="52" y="272" width="196" height="128" rx="30" fill="#111827" stroke={INK} strokeWidth="5" />
              {/* high collar up around the neck */}
              <path d="M118 262 L182 262 L192 296 Q150 310 108 296 Z" fill="#1f2937" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
              <rect x="52" y="272" width="196" height="24" rx="12" fill="#1f2937" opacity="0.6" />
              {/* left arm down */}
              <rect x="30" y="290" width="34" height="86" rx="17" fill="#111827" stroke={INK} strokeWidth="4" transform="rotate(12 47 290)" />
              {/* right arm: hand near the face (panic / thinking) */}
              {pose === "handface" ? (
                <g>
                  <rect x="224" y="200" width="32" height="92" rx="16" fill="#111827" stroke={INK} strokeWidth="4" transform="rotate(22 240 244)" />
                  <circle cx="236" cy="196" r="19" fill={SKIN} stroke={INK} strokeWidth="4" />
                  <path d="M228 178 l6 -14 M238 176 l6 -14" stroke={INK} strokeWidth="4" strokeLinecap="round" />
                </g>
              ) : pose === "thumb" ? (
                <g>
                  <rect x="228" y="200" width="32" height="92" rx="16" fill="#111827" stroke={INK} strokeWidth="4" transform="rotate(-18 244 244)" />
                  <circle cx="252" cy="196" r="19" fill={SKIN} stroke={INK} strokeWidth="4" />
                  <rect x="244" y="162" width="15" height="28" rx="7" fill={SKIN} stroke={INK} strokeWidth="3" />
                </g>
              ) : (
                <rect x="236" y="290" width="34" height="86" rx="17" fill="#111827" stroke={INK} strokeWidth="4" transform="rotate(-12 253 290)" />
              )}

              {/* head */}
              <g transform={`rotate(${tilt} 150 170)`}>
                <circle cx="62" cy="176" r="15" fill={SKIN} stroke={INK} strokeWidth="4" />
                <circle cx="238" cy="176" r="15" fill={SKIN} stroke={INK} strokeWidth="4" />
                <circle cx="150" cy="170" r="86" fill={SKIN} stroke={INK} strokeWidth="5" />
                <circle cx="98" cy="212" r="13" fill="#f59e7a" opacity="0.55" />
                <circle cx="202" cy="212" r="13" fill="#f59e7a" opacity="0.55" />
                {/* white spiky hair */}
                <path
                  d="M62 152 Q54 66 104 48 L98 78 L128 40 L134 72 L160 34 L168 68 L196 38 L196 72 L224 52 L214 84 Q246 96 238 152 Q226 100 196 96 L188 116 L168 92 L150 116 L130 92 L112 116 L104 96 Q74 100 62 152 Z"
                  fill="#f8fafc"
                  stroke={INK}
                  strokeWidth="4"
                  strokeLinejoin="round"
                />
                {/* eyebrows: raised when panicking */}
                {expression === "panic" || expression === "surprised" ? (
                  <g stroke="#171019" strokeWidth="7" strokeLinecap="round">
                    <path d={`M${150 - eyeDX - 22} ${eyeY - 34} Q${150 - eyeDX} ${eyeY - 48} ${150 - eyeDX + 22} ${eyeY - 36}`} fill="none" />
                    <path d={`M${150 + eyeDX - 22} ${eyeY - 36} Q${150 + eyeDX} ${eyeY - 48} ${150 + eyeDX + 22} ${eyeY - 34}`} fill="none" />
                  </g>
                ) : (
                  <g stroke="#171019" strokeWidth="6" strokeLinecap="round">
                    <path d={`M${150 - eyeDX - 20} ${eyeY - 30} L${150 - eyeDX + 20} ${eyeY - 32}`} />
                    <path d={`M${150 + eyeDX - 20} ${eyeY - 32} L${150 + eyeDX + 20} ${eyeY - 30}`} />
                  </g>
                )}
                {/* bright blue eyes */}
                <g>
                  <ellipse cx={150 - eyeDX} cy={eyeY} rx="17" ry={17 * blink} fill="white" stroke={INK} strokeWidth="3" />
                  <ellipse cx={150 + eyeDX} cy={eyeY} rx="17" ry={17 * blink} fill="white" stroke={INK} strokeWidth="3" />
                  {blink > 0.5 ? (
                    <g>
                      <circle cx={150 - eyeDX} cy={eyeY + 2} r="9" fill="#0ea5e9" />
                      <circle cx={150 + eyeDX} cy={eyeY + 2} r="9" fill="#0ea5e9" />
                      <circle cx={150 - eyeDX} cy={eyeY + 2} r="4.5" fill="#171019" />
                      <circle cx={150 + eyeDX} cy={eyeY + 2} r="4.5" fill="#171019" />
                      <circle cx={150 - eyeDX + 3} cy={eyeY - 2} r="2.5" fill="white" />
                      <circle cx={150 + eyeDX + 3} cy={eyeY - 2} r="2.5" fill="white" />
                    </g>
                  ) : null}
                </g>
                {/* nose + mouth */}
                <path d="M150 190 Q158 204 148 208" fill="none" stroke={SKIN_DARK} strokeWidth="5" strokeLinecap="round" />
                {speaking || expression === "surprised" ? (
                  <ellipse cx="150" cy="238" rx="20" ry={Math.max(6, mouthOpen)} fill="#7f1d1d" stroke={INK} strokeWidth="3" />
                ) : expression === "happy" ? (
                  <path d="M122 232 Q150 264 178 232" fill="none" stroke="#7f1d1d" strokeWidth="7" strokeLinecap="round" />
                ) : (
                  <path d="M130 236 Q150 250 170 236" fill="none" stroke="#7f1d1d" strokeWidth="6" strokeLinecap="round" />
                )}
                {/* sweat drop when panicking */}
                {expression === "panic" || expression === "surprised" ? (
                  <g>
                    <path d="M238 108 Q250 128 238 140 Q226 128 238 108 Z" fill="#38bdf8" stroke={INK} strokeWidth="3" />
                    <circle cx="234" cy="128" r="3" fill="white" opacity="0.8" />
                  </g>
                ) : null}
              </g>
            </>
          )}
        </g>
      </svg>
    </div>
  );
};
