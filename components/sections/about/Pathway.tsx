import Link from "next/link";
import PageContainer from "@/components/layout/PageContainer";
import Reveal from "@/components/motion/Reveal";
import ArrowIcon from "@/components/ui/ArrowIcon";
import FigureLabel from "@/components/ui/FigureLabel";
import SectionHeader from "@/components/ui/SectionHeader";
import { PATHWAY } from "@/lib/content";

type Step = (typeof PATHWAY)[number];

// The step's border is the connecting line: left edge on mobile, top edge on desktop.
function PathwayStep({ step }: { step: Step }) {
  return (
    <li className="relative border-l border-rule pb-12 pl-8 last:pb-0 md:border-t md:border-l-0 md:pt-10 md:pr-10 md:pb-0 md:pl-0">
      <span
        aria-hidden
        className="absolute top-0 -left-[5px] size-[9px] bg-cobalt md:-top-[5px] md:left-0"
      />
      <FigureLabel className="text-cobalt">Step {step.step}</FigureLabel>
      <h3 className="mt-4 font-display text-3xl tracking-[-0.04em] text-ink md:text-4xl">
        <Link
          href={step.href}
          className="group/step inline-flex items-center gap-3 transition-colors duration-200 hover:text-cobalt focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt motion-reduce:transition-none"
        >
          {step.title}
          <ArrowIcon className="text-cobalt transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/step:translate-x-1 motion-reduce:transition-none" />
        </Link>
      </h3>
      <p className="mt-3 max-w-xs text-base leading-relaxed text-ink-soft">{step.body}</p>
    </li>
  );
}

/** The three steps on their own, for embedding inside another section. */
export function PathwaySteps({ className = "" }: { className?: string }) {
  return (
    <Reveal as="ol" stagger={0.1} className={`grid md:grid-cols-3 ${className}`}>
      {PATHWAY.map((step) => (
        <PathwayStep key={step.step} step={step} />
      ))}
    </Reveal>
  );
}

type PathwayProps = {
  /** Hide the section header and show only the steps. */
  compact?: boolean;
  id?: string;
  eyebrow?: string;
  title?: string;
  lede?: string;
};

export default function Pathway({
  compact = false,
  id = "pathway",
  eyebrow = "03 / Pathway",
  title = "From first recording to first build",
  lede = "Three steps, in order. Start wherever suits you and go as far as you like.",
}: PathwayProps) {
  return (
    <PageContainer as="section" id={id} className="py-20 lg:py-28">
      {!compact && <SectionHeader eyebrow={eyebrow} title={title} lede={lede} />}
      <PathwaySteps className={compact ? "" : "mt-16"} />
    </PageContainer>
  );
}
