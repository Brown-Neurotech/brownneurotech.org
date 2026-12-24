import { Card } from "@/components/Card";
import Reveal from "@/components/Reveal";
import SectionHeading, { SECTION_BODY } from "@/components/SectionHeading";
import TextLink from "@/components/TextLink";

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
            <SectionHeading
              id="mission-heading"
              title="What is Brown Neurotech?"
            />
            <p className={`mt-2 text-ink ${SECTION_BODY}`}>
              We&apos;re a community of students interested in understanding the
              brain and building technologies that interact with it.
            </p>
            <TextLink href="/about" className="mt-auto pt-4">
              Learn more <span className="sr-only">about us</span>
            </TextLink>
          </div>

          <div className="flex flex-col border-t border-line pt-panel lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-panel">
            <h3 className="text-xl font-semibold tracking-[-0.02em] text-ink">
              Who can join?
            </h3>
            <p className={`mt-2 ${SECTION_BODY}`}>
              Students from every discipline and experience level are welcome. No
              prior experience is required.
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
