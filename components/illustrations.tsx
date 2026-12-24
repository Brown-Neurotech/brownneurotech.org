import type { ReactNode } from "react";
import { TRACES } from "./workshop-traces";

/**
 * Colours for an illustration drawn on one of the pastel accent surfaces
 * (`bg-periwinkle`, `bg-seafoam`, `bg-sand` in globals.css): a darker ink in the
 * same hue for lines, and fills from lightest to darkest for drawn surfaces.
 */
export type Tone = {
  ink: string;
  fills: readonly [string, string, string];
};

export const TONES = {
  periwinkle: { ink: "#3A5A9B", fills: ["#F4F7FE", "#C6D5F3", "#AEC2EC"] },
  seafoam: { ink: "#2C6F5D", fills: ["#F3F9F7", "#BDDBD0", "#A1CBBC"] },
  sand: { ink: "#86622F", fills: ["#FCF7F0", "#E3CFAF", "#D5BB93"] },
} satisfies Record<string, Tone>;

const MOVING = "transition-transform duration-700 ease-glide";

export type IllustrationProps = { tone: Tone; className?: string };

type IllustrationFrameProps = {
  tone: Tone;
  /** Sizes the drawing; the 280×160 artwork is centred inside it. */
  className?: string;
  children: ReactNode;
};

/** A line drawing in one tone. Drawn small, thicken its lines with `[&>g]:[stroke-width:…]`. */
export function IllustrationFrame({
  tone,
  className = "",
  children,
}: IllustrationFrameProps) {
  return (
    <svg
      viewBox="0 0 280 160"
      fill="none"
      aria-hidden
      className={`block ${className}`}
    >
      <g
        stroke={tone.ink}
        strokeWidth="1.25"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {children}
      </g>
    </svg>
  );
}

export function PaperReadingIllustration({
  tone,
  className,
}: IllustrationProps) {
  return (
    <IllustrationFrame tone={tone} className={className}>
      <g transform="translate(15 5)">
        <path
          d="M109 25L191 36L180 140L98 129Z"
          fill={tone.fills[1]}
          className={`${MOVING} origin-center [transform-box:fill-box] motion-safe:group-hover:translate-x-[6px] motion-safe:group-hover:rotate-[3deg]`}
        />
        <g
          className={`${MOVING} motion-safe:group-hover:-translate-x-[4px] motion-safe:group-hover:-translate-y-[2px]`}
        >
          <path d="M78 15H164V130H78Z" fill={tone.fills[0]} />
          <path d="M90 28H151M90 35H137M90 47H152M90 54H152M90 61H140" />
          <rect x="90" y="72" width="62" height="33" />
          <path d="M96 98L105 86L115 92L125 79L134 88L146 76" />
          <path d="M90 114H152M90 120H135" opacity=".6" />
        </g>
      </g>
    </IllustrationFrame>
  );
}

const PINS = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
  const x = 103 + i * 5;
  const y = 43 - i * 2.2;
  return `M${x} ${y}l-12 -5 M${x + 43} ${y + 18}l12 5`;
});

export function ProjectsIllustration({ tone, className }: IllustrationProps) {
  return (
    <IllustrationFrame tone={tone} className={className}>
      <g className={`${MOVING} motion-safe:group-hover:translate-y-[7px]`}>
        <path d="M140 68L210 98L140 128L70 98Z" fill={tone.fills[1]} />
        <path d="M70 98v5L140 133L210 103v-5" />
      </g>
      <g className={MOVING}>
        <path d="M140 42L210 72L140 102L70 72Z" fill={tone.fills[1]} />
        <path d="M70 72v5L140 107L210 77v-5" />
      </g>
      <g className={`${MOVING} motion-safe:group-hover:-translate-y-[7px]`}>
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

export function WorkshopsIllustration({ tone, className }: IllustrationProps) {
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
