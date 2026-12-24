import IllustrationFrame from "./IllustrationFrame";
import type { Tone } from "./tones";

const LAYER = "transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]";
const PINS = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
  const x = 103 + i * 5;
  const y = 43 - i * 2.2;
  return `M${x} ${y}l-12 -5 M${x + 43} ${y + 18}l12 5`;
});

export default function ProjectsIllustration({ tone, className }: { tone: Tone; className?: string }) {
  return (
    <IllustrationFrame tone={tone} className={className}>
      <g className={`${LAYER} motion-safe:group-hover:translate-y-[7px]`}>
        <path d="M140 68L210 98L140 128L70 98Z" fill={tone.fills[1]} />
        <path d="M70 98v5L140 133L210 103v-5" />
      </g>
      <g className={LAYER}>
        <path d="M140 42L210 72L140 102L70 72Z" fill={tone.fills[1]} />
        <path d="M70 72v5L140 107L210 77v-5" />
      </g>
      <g className={`${LAYER} motion-safe:group-hover:-translate-y-[7px]`}>
        <path d="M140 16L210 46L140 76L70 46Z" fill={tone.fills[0]} />
        <path d="M70 46v5L140 81L210 51v-5" />
        <path d="M140 28L182 46L140 64L98 46Z" fill={tone.fills[2]} />
        {PINS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <path
        d="M70 46V98M210 46V98M140 76V128"
        strokeDasharray="3 4"
        opacity=".5"
      />
    </IllustrationFrame>
  );
}
