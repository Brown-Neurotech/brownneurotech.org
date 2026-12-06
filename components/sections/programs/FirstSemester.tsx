import PageContainer from "@/components/layout/PageContainer";
import Reveal from "@/components/motion/Reveal";
import FigureLabel from "@/components/ui/FigureLabel";
import SectionHeader from "@/components/ui/SectionHeader";
import { FIRST_SEMESTER, FIRST_SEMESTER_NOTE } from "@/lib/content";
import { SITE } from "@/lib/site";

export default function FirstSemester({
  eyebrow = "02 / First semester",
}: {
  eyebrow?: string;
}) {
  return (
    <PageContainer as="section" id="first-semester" className="py-20 lg:py-28">
      <SectionHeader
        eyebrow={eyebrow}
        title={`First semester: ${SITE.launch}`}
        lede={FIRST_SEMESTER_NOTE}
      />
      <Reveal
        as="ol"
        stagger={0.08}
        className="mt-14 grid gap-x-12 border-b border-rule md:grid-cols-2"
      >
        {FIRST_SEMESTER.map((item, index) => (
          <li key={item.title} className="flex gap-6 border-t border-rule py-8">
            <FigureLabel as="span" className="pt-2 text-cobalt">
              {String(index + 1).padStart(2, "0")}
            </FigureLabel>
            <div>
              <h3 className="font-display text-3xl tracking-[-0.04em] text-ink">
                {item.title}
              </h3>
              <p className="mt-3 max-w-md text-base leading-relaxed text-ink-soft">
                {item.body}
              </p>
              <FigureLabel className="mt-4 text-ink-faint">Planned</FigureLabel>
            </div>
          </li>
        ))}
      </Reveal>
    </PageContainer>
  );
}
