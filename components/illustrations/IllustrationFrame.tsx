import type { ReactNode } from "react";

type IllustrationFrameProps = {
  id: string;
  ink: string;
  className?: string;
  children: ReactNode;
};

/** Shared 280×160 canvas with the engineering grid; `id` must be unique per page. */
export default function IllustrationFrame({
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
