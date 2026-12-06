import PageContainer from "@/components/layout/PageContainer";
import Reveal from "@/components/motion/Reveal";
import SplitHeading from "@/components/motion/SplitHeading";
import FigureLabel from "@/components/ui/FigureLabel";
import SectionHeader from "@/components/ui/SectionHeader";
import { DISCIPLINES, MISSION } from "@/lib/content";

function Discipline({ index, title, body }: { index: number; title: string; body: string }) {
  return (
    <li className="border-t border-rule pt-6">
      <FigureLabel className="text-cobalt">{String(index + 1).padStart(2, "0")}</FigureLabel>
      <h3 className="mt-4 font-display text-3xl tracking-[-0.04em] text-ink">{title}</h3>
      <p className="mt-3 max-w-sm text-base leading-relaxed text-ink-soft">{body}</p>
    </li>
  );
}

export default function Mission({ eyebrow = "01 / Mission" }: { eyebrow?: string }) {
  return (
    <PageContainer as="section" id="mission" className="py-20 lg:py-28">
      <SectionHeader eyebrow={eyebrow} title="Our mission" />

      <div className="mt-14 grid gap-x-12 gap-y-10 lg:grid-cols-12">
        <SplitHeading
          as="p"
          className="font-display text-4xl leading-[1.08] tracking-[-0.05em] text-cobalt md:text-6xl lg:col-span-9 lg:col-start-4"
        >
          {MISSION.statement}
        </SplitHeading>

        <Reveal
          stagger={0.08}
          className="grid gap-8 text-base leading-relaxed text-ink-soft md:grid-cols-2 md:text-lg lg:col-span-9 lg:col-start-4"
        >
          <p>{MISSION.body}</p>
          <p>{MISSION.goal}</p>
        </Reveal>
      </div>

      <div className="mt-20">
        <FigureLabel>Three fields, one club</FigureLabel>
        <Reveal as="ul" stagger={0.08} className="mt-6 grid gap-x-12 gap-y-10 md:grid-cols-3">
          {DISCIPLINES.map((discipline, index) => (
            <Discipline key={discipline.title} index={index} {...discipline} />
          ))}
        </Reveal>
      </div>
    </PageContainer>
  );
}
