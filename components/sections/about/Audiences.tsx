import PageContainer from "@/components/layout/PageContainer";
import Reveal from "@/components/motion/Reveal";
import FigureLabel from "@/components/ui/FigureLabel";
import SectionHeader from "@/components/ui/SectionHeader";
import { AUDIENCES } from "@/lib/content";

type Audience = (typeof AUDIENCES)[number];

function LabelledText({ label, children }: { label: string; children: string }) {
  return (
    <div>
      <FigureLabel>{label}</FigureLabel>
      <p className="mt-3 text-base leading-relaxed text-ink-soft">{children}</p>
    </div>
  );
}

function AudienceRow({ audience, index }: { audience: Audience; index: number }) {
  return (
    <li className="grid gap-x-12 gap-y-6 border-t border-rule py-10 lg:grid-cols-12">
      <FigureLabel className="text-cobalt lg:col-span-1">
        {String(index + 1).padStart(2, "0")}
      </FigureLabel>
      <h3 className="font-display text-3xl leading-[1.1] tracking-[-0.04em] text-ink md:text-4xl lg:col-span-4">
        {audience.title}
      </h3>
      <div className="grid gap-8 sm:grid-cols-2 lg:col-span-7">
        <LabelledText label="The gap">{audience.need}</LabelledText>
        <LabelledText label="What we do about it">{audience.answer}</LabelledText>
      </div>
    </li>
  );
}

export default function Audiences({ eyebrow = "02 / Who it's for" }: { eyebrow?: string }) {
  return (
    <PageContainer as="section" id="audience" className="py-20 lg:py-28">
      <SectionHeader
        eyebrow={eyebrow}
        title="Who it's for"
        lede="Undergraduates of any concentration and experience level, and three groups in particular."
      />
      <Reveal as="ol" stagger={0.08} className="mt-14 border-b border-rule">
        {AUDIENCES.map((audience, index) => (
          <AudienceRow key={audience.title} audience={audience} index={index} />
        ))}
      </Reveal>
    </PageContainer>
  );
}
