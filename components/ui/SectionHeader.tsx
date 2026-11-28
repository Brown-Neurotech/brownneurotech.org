type SectionHeaderProps = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
};

export default function SectionHeader({
  eyebrow,
  title,
  subtitle,
}: SectionHeaderProps) {
  return (
    <div>
      {eyebrow && (
        <p className="mb-3 font-mono text-xs uppercase tracking-wider text-slate-500">
          {eyebrow}
        </p>
      )}
      <h2 className="text-3xl font-medium tracking-[-0.04em] text-[#15191F] md:text-5xl">
        {title}
        {subtitle && <span className="text-slate-400"> {subtitle}</span>}
      </h2>
    </div>
  );
}
