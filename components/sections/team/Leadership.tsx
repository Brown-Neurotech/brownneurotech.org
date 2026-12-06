import PageContainer from "@/components/layout/PageContainer";
import Reveal from "@/components/motion/Reveal";
import FigureLabel from "@/components/ui/FigureLabel";
import SectionHeader from "@/components/ui/SectionHeader";
import { LEADERSHIP } from "@/lib/content";

/** How officers are chosen and what advisors do, from the club constitution. */
export default function Leadership({ eyebrow = "02 / Leadership" }: { eyebrow?: string }) {
  return (
    <section id="leadership" className="border-y border-rule bg-mist">
      <PageContainer className="py-20 lg:py-28">
        <SectionHeader
          eyebrow={eyebrow}
          title="How it is run."
          lede="Leadership turns over every year, and every position is open to every member."
        />
        <Reveal
          as="ol"
          stagger={0.08}
          className="mt-14 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4"
        >
          {LEADERSHIP.map((item, index) => (
            <li key={item.title} className="border-t border-ink/20 pt-6">
              <FigureLabel className="text-cobalt">
                {String(index + 1).padStart(2, "0")}
              </FigureLabel>
              <h3 className="mt-4 font-display text-2xl tracking-[-0.04em] text-ink">
                {item.title}
              </h3>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{item.body}</p>
            </li>
          ))}
        </Reveal>
      </PageContainer>
    </section>
  );
}
