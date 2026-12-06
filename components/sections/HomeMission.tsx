import PageContainer from "@/components/layout/PageContainer";
import Reveal from "@/components/motion/Reveal";
import SplitHeading from "@/components/motion/SplitHeading";
import ButtonLink from "@/components/ui/ButtonLink";
import FigureLabel from "@/components/ui/FigureLabel";
import { MISSION } from "@/lib/content";

/** The mission in one sentence, with a way through to the full story. */
export default function HomeMission() {
  return (
    <PageContainer as="section" id="mission" className="py-24 lg:py-36">
      <div className="grid gap-x-12 gap-y-6 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <FigureLabel className="text-cobalt">01 / Mission</FigureLabel>
        </div>
        <div className="lg:col-span-9">
          <SplitHeading
            as="h2"
            className="max-w-5xl font-display text-4xl leading-[1.06] tracking-[-0.05em] text-ink md:text-6xl xl:text-7xl"
          >
            {MISSION.statement}
          </SplitHeading>
          <Reveal className="mt-10 grid gap-8 md:grid-cols-2">
            <p className="max-w-lg text-base leading-relaxed text-ink-soft md:text-lg">
              {MISSION.body}
            </p>
            <div className="md:justify-self-end md:self-end">
              <ButtonLink href="/about" variant="text">
                About the club
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </div>
    </PageContainer>
  );
}
