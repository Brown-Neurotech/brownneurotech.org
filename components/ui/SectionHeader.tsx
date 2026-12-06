import FigureLabel from "./FigureLabel";

type SectionHeaderProps = {
  /** Short monospace label above the title, e.g. "02 / Programs". */
  eyebrow?: string;
  title: string;
  /** Supporting paragraph beside (desktop) or below (mobile) the title. */
  lede?: string;
  as?: "h2" | "h3";
  className?: string;
};

export default function SectionHeader({
  eyebrow,
  title,
  lede,
  as: Heading = "h2",
  className = "",
}: SectionHeaderProps) {
  return (
    <div
      className={`grid gap-x-12 gap-y-5 border-t border-rule pt-6 lg:grid-cols-12 ${className}`}
    >
      <div className="lg:col-span-3">
        {eyebrow && <FigureLabel className="text-cobalt">{eyebrow}</FigureLabel>}
      </div>
      <div className="lg:col-span-9">
        <Heading className="max-w-3xl font-display text-4xl leading-[1.05] tracking-[-0.05em] text-ink md:text-[56px]">
          {title}
        </Heading>
        {lede && (
          <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-soft md:text-lg">
            {lede}
          </p>
        )}
      </div>
    </div>
  );
}
