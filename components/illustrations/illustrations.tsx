import type { ReactNode } from "react";
import { TRACES } from "./workshop-traces";

type IllustrationFrameProps = {
  id: string;
  ink: string;
  className?: string;
  children: ReactNode;
};

/** Shared 280×160 canvas with the engineering grid; `id` must be unique per page. */
function IllustrationFrame({
  id,
  ink,
  className = "",
  children,
}: IllustrationFrameProps) {
  const gridId = `${id}-grid`;

  return (
    <svg
      viewBox="0 0 280 160"
      fill="none"
      aria-hidden
      className={`block h-auto w-full ${className}`}
    >
      <defs>
        <pattern id={gridId} width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M16 0H0V16" stroke={ink} strokeOpacity=".13" strokeWidth=".5" />
        </pattern>
      </defs>
      <rect width="280" height="160" fill={`url(#${gridId})`} />
      <g
        stroke={ink}
        strokeWidth="1.15"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {children}
      </g>
    </svg>
  );
}

const SHEET = "transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]";

export function PaperReadingIllustration() {
  return (
    <IllustrationFrame id="paper-reading" ink="#817956">
      <g transform="translate(15 5)">
        <path
          d="M109 25L191 36L180 140L98 129Z"
          fill="#DCD7C5"
          className={`${SHEET} origin-center [transform-box:fill-box] motion-safe:group-hover:translate-x-[6px] motion-safe:group-hover:rotate-[3deg]`}
        />
        <g className={`${SHEET} motion-safe:group-hover:-translate-x-[4px] motion-safe:group-hover:-translate-y-[2px]`}>
          <path d="M78 15H164V130H78Z" fill="#F5F3EA" />
          <path d="M90 28H151M90 35H137M90 47H152M90 54H152M90 61H140" />
          <rect x="90" y="72" width="62" height="33" />
          <path d="M96 98L105 86L115 92L125 79L134 88L146 76" />
          <path d="M90 114H152M90 120H135" opacity=".6" />
        </g>
      </g>
    </IllustrationFrame>
  );
}

const LAYER = "transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]";
const PINS = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
  const x = 103 + i * 5;
  const y = 43 - i * 2.2;
  return `M${x} ${y}l-12 -5 M${x + 43} ${y + 18}l12 5`;
});

export function ProjectsIllustration() {
  return (
    <IllustrationFrame id="projects" ink="#38669C">
      <g className={`${LAYER} motion-safe:group-hover:translate-y-[7px]`}>
        <path d="M140 68L210 98L140 128L70 98Z" fill="#DCE7F5" />
        <path d="M70 98v5L140 133L210 103v-5" />
      </g>
      <g className={LAYER}>
        <path d="M140 42L210 72L140 102L70 72Z" fill="#DCE7F5" />
        <path d="M70 72v5L140 107L210 77v-5" />
      </g>
      <g className={`${LAYER} motion-safe:group-hover:-translate-y-[7px]`}>
        <path d="M140 16L210 46L140 76L70 46Z" fill="#EDF4FB" />
        <path d="M70 46v5L140 81L210 51v-5" />
        <path d="M140 28L182 46L140 64L98 46Z" fill="#CADDF1" />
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

const DRAW = "motion-safe:group-hover:animate-trace-draw";

export function SpeakerSeriesIllustration() {
  return (
    <IllustrationFrame id="speaker-series" ink="#626E91">
      <rect x="35" y="27" width="94" height="65" fill="#F0EFF6" />
      <rect x="151" y="68" width="94" height="65" fill="#D5D7E5" />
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

const INK = "#477D69";

export function WorkshopsIllustration() {
  return (
    <IllustrationFrame id="workshops" ink={INK}>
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
              fill={INK}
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
