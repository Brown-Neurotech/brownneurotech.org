import PageContainer from "@/components/layout/PageContainer";
import Reveal from "@/components/motion/Reveal";
import ButtonLink from "@/components/ui/ButtonLink";
import FigureLabel from "@/components/ui/FigureLabel";
import { JOIN_CTA } from "@/lib/content";
import { SITE } from "@/lib/site";

/** Closing band that sends readers to the join page. */
export default function JoinCta() {
  return (
    <section className="bg-cobalt">
      <PageContainer className="py-20 lg:py-28">
        <Reveal className="grid gap-x-12 gap-y-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <FigureLabel className="text-[#C7DFF7]">
              Launching {SITE.launch}
            </FigureLabel>
            <h2 className="mt-6 font-display text-5xl leading-[1.02] tracking-[-0.055em] text-white md:text-7xl">
              {JOIN_CTA.title}
            </h2>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-white/80 md:text-lg">
              {JOIN_CTA.body}
            </p>
          </div>
          <div className="lg:col-span-4 lg:justify-self-end">
            <ButtonLink href="/join" variant="inverse">
              {JOIN_CTA.action}
            </ButtonLink>
          </div>
        </Reveal>
      </PageContainer>
    </section>
  );
}
