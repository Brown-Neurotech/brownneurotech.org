import IllustrationFrame from "./IllustrationFrame";
import type { Tone } from "./tones";
import { TRACES } from "./workshop-traces";

export default function WorkshopsIllustration({ tone, className }: { tone: Tone; className?: string }) {
  return (
    <IllustrationFrame tone={tone} className={className}>
      {TRACES.map((d, i) => {
        const y = 32 + i * 32;
        return (
          <g key={y}>
            <path d={`M28 ${y}H252`} opacity=".25" />
            <path
              d={d}
              pathLength={1}
              strokeDasharray="1"
              className="motion-safe:group-hover:animate-trace-draw"
              style={{ animationDelay: `${i * 90}ms` }}
            />
            <text
              x="5"
              y={y + 3}
              fontSize="7"
              stroke="none"
              fill={tone.ink}
              className="font-mono"
            >
              {String(i + 1).padStart(2, "0")}
            </text>
          </g>
        );
      })}
    </IllustrationFrame>
  );
}
