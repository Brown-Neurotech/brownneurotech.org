type FigureLabelProps = {
  children: React.ReactNode;
  className?: string;
  as?: "p" | "span" | "figcaption";
};

/** Small monospace annotation, used the way a datasheet labels its figures. */
export default function FigureLabel({
  children,
  className = "text-ink-faint",
  as: Component = "p",
}: FigureLabelProps) {
  return (
    <Component
      className={`font-mono text-[11px] uppercase leading-relaxed tracking-[0.14em] ${className}`}
    >
      {children}
    </Component>
  );
}
