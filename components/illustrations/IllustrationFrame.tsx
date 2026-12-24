import type { ReactNode } from "react";
import type { Tone } from "./tones";

type IllustrationFrameProps = {
  tone: Tone;
  /** Sizes the drawing; the 280×160 artwork is centred inside it. */
  className?: string;
  children: ReactNode;
};

/** A line drawing in one tone. Drawn small, thicken its lines with `[&>g]:[stroke-width:…]`. */
export default function IllustrationFrame({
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
