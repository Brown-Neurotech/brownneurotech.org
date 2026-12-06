import { ARTWORK } from "@/components/illustrations/artwork";
import Reveal from "@/components/motion/Reveal";
import FigureLabel from "@/components/ui/FigureLabel";
import type { Program } from "@/lib/content";

function Facts({ facts }: { facts: Program["facts"] }) {
  return (
    <dl className="border-t border-rule">
      {facts.map((fact) => (
        <div
          key={fact.label}
          className="flex justify-between gap-6 border-b border-rule py-3 font-mono text-[12px] uppercase tracking-[0.1em]"
        >
          <dt className="text-ink-faint">{fact.label}</dt>
          <dd className="text-right text-ink">{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}

type ProgramDetailProps = {
  program: Program;
  index: number;
  /** Put the illustration on the right on desktop. */
  flipped?: boolean;
};

export default function ProgramDetail({ program, index, flipped = false }: ProgramDetailProps) {
  const { Illustration, background } = ARTWORK[program.id];

  return (
    <article id={program.id} className="border-t border-rule py-14 lg:py-20">
      <Reveal className="grid gap-x-12 gap-y-10 lg:grid-cols-12 lg:items-start">
        <div
          className={`group flex items-center p-8 md:p-12 lg:col-span-5 ${flipped ? "lg:order-2 lg:col-start-8" : ""}`}
          style={{ backgroundColor: background }}
        >
          <Illustration />
        </div>

        <div className={`lg:col-span-6 ${flipped ? "lg:order-1" : "lg:col-start-7"}`}>
          <FigureLabel className="text-cobalt">
            Program {String(index + 1).padStart(2, "0")}
          </FigureLabel>
          <h3 className="mt-4 font-display text-4xl leading-[1.05] tracking-[-0.05em] text-ink md:text-5xl">
            {program.title}
          </h3>
          <p className="mt-6 text-base leading-relaxed text-ink-soft md:text-lg">
            {program.detail}
          </p>

          <div className="mt-8 border-l border-cobalt pl-5">
            <FigureLabel>Why it exists</FigureLabel>
            <p className="mt-2 text-base leading-relaxed text-ink-soft">{program.gap}</p>
          </div>

          <div className="mt-10">
            <Facts facts={program.facts} />
          </div>
        </div>
      </Reveal>
    </article>
  );
}
