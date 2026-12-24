import Reveal from "@/components/motion/Reveal";
import { Card, PANEL_DIVIDER } from "@/components/ui/Card";
import SectionHeading, { SECTION_BODY } from "@/components/ui/SectionHeading";
import TextLink from "@/components/ui/TextLink";
import { HOME_INTRO } from "@/lib/content";

/** Introduction to the club and who can join, as one panel above the programs. */
export default function HomeMission() {
  return (
    <section
      id="mission"
      aria-labelledby="mission-heading"
      className="relative"
    >
      <Reveal y={10}>
        <Card className="grid gap-panel lg:grid-cols-12 lg:gap-0">
          <div className="flex flex-col lg:col-span-7 lg:pr-panel">
            <SectionHeading id="mission-heading" title={HOME_INTRO.heading} />
            <p className={`mt-2 text-ink ${SECTION_BODY}`}>
              {HOME_INTRO.intro}
            </p>
            <TextLink href="/about" className="mt-auto pt-4">
              Learn more
            </TextLink>
          </div>

          <div
            className={`flex flex-col border-t pt-panel lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-panel ${PANEL_DIVIDER}`}
          >
            <h3 className="text-xl font-semibold tracking-[-0.02em] text-ink">
              {HOME_INTRO.eligibility.heading}
            </h3>
            <p className={`mt-2 ${SECTION_BODY}`}>
              {HOME_INTRO.eligibility.body}
            </p>
            <TextLink href="/join" className="mt-auto pt-4">
              Get involved
            </TextLink>
          </div>
        </Card>
      </Reveal>
    </section>
  );
}
