export const FIGURE = { width: 560, height: 400 } as const;

export const INK = "#144B9B";
export const INK_SOFT = "#8DB9E8";
export const INK_FAINT = "#7B8794";
export const LIVE = "#0755E9";

type FigureCanvasProps = {
  label: string;
  children: React.ReactNode;
};

/** Shared 560×400 drawing surface for the signal-path figures. */
export default function FigureCanvas({ label, children }: FigureCanvasProps) {
  return (
    <svg
      viewBox={`0 0 ${FIGURE.width} ${FIGURE.height}`}
      role="img"
      aria-label={label}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="block h-auto w-full"
    >
      {children}
    </svg>
  );
}

type NoteProps = {
  x: number;
  y: number;
  children: React.ReactNode;
  anchor?: "start" | "middle" | "end";
  fill?: string;
};

/** Monospace annotation inside a figure. */
export function Note({ x, y, children, anchor = "start", fill = INK_FAINT }: NoteProps) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fill={fill}
      stroke="none"
      className="font-mono text-[9px] uppercase tracking-[0.12em]"
    >
      {children}
    </text>
  );
}
