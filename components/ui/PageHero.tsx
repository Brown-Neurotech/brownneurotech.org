import PageContainer from "@/components/layout/PageContainer";
import Reveal from "@/components/motion/Reveal";
import SplitHeading from "@/components/motion/SplitHeading";
import FigureLabel from "./FigureLabel";
import GridBackdrop from "./GridBackdrop";

type PageHeroProps = {
  /** Unique per page: namespaces the backdrop pattern. */
  id: string;
  eyebrow: string;
  title: string;
  lede: string;
  children?: React.ReactNode;
};

/** Opening block shared by every inner page. */
export default function PageHero({ id, eyebrow, title, lede, children }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-rule">
      <GridBackdrop id={`${id}-backdrop`} />
      <PageContainer className="relative pt-20 pb-16 md:pt-28 md:pb-24">
        <Reveal afterBoot>
          <FigureLabel className="text-cobalt">{eyebrow}</FigureLabel>
        </Reveal>
        <SplitHeading
          as="h1"
          afterBoot
          className="mt-6 max-w-5xl font-display text-5xl leading-[0.98] tracking-[-0.055em] text-ink md:text-7xl lg:text-[88px]"
        >
          {title}
        </SplitHeading>
        <Reveal afterBoot delay={0.25}>
          <p className="mt-8 max-w-2xl text-lg leading-relaxed text-ink-soft md:text-xl">
            {lede}
          </p>
        </Reveal>
        {children && (
          <Reveal afterBoot delay={0.35} className="mt-10">
            {children}
          </Reveal>
        )}
      </PageContainer>
    </section>
  );
}
