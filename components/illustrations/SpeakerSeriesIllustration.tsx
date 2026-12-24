import IllustrationFrame from "./IllustrationFrame";
import type { Tone } from "./tones";

const DRAW = "motion-safe:group-hover:animate-trace-draw";

export default function SpeakerSeriesIllustration({ tone, className }: { tone: Tone; className?: string }) {
  return (
    <IllustrationFrame tone={tone} className={className}>
      <rect x="35" y="27" width="94" height="65" fill={tone.fills[0]} />
      <rect x="151" y="68" width="94" height="65" fill={tone.fills[1]} />
      <path
        d="M47 59H58L64 47L72 75L81 42L90 65L98 55H117"
        pathLength={1}
        strokeDasharray="1"
        className={DRAW}
      />
      <path
        d="M163 100H174L180 88L188 116L197 83L206 106L214 96H233"
        pathLength={1}
        strokeDasharray="1"
        className={DRAW}
        style={{ animationDelay: "450ms" }}
      />
      <path
        d="M129 45H198V68M151 116H82V92"
        strokeDasharray="3 4"
        className="motion-safe:group-hover:animate-dash-flow"
      />
    </IllustrationFrame>
  );
}
