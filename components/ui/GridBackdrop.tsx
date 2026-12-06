type GridBackdropProps = {
  /** Unique per page: used for the SVG pattern id. */
  id: string;
  cell?: number;
  className?: string;
};

/** Static engineering-paper grid that fades out towards the bottom. */
export default function GridBackdrop({ id, cell = 40, className = "" }: GridBackdropProps) {
  return (
    <svg
      aria-hidden
      className={`pointer-events-none absolute inset-0 h-full w-full [mask-image:linear-gradient(to_bottom,black,transparent)] ${className}`}
    >
      <defs>
        <pattern id={id} width={cell} height={cell} patternUnits="userSpaceOnUse">
          <path d={`M${cell} 0H0V${cell}`} fill="none" stroke="#CDDBEA" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
