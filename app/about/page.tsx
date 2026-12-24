import type { Metadata } from "next";
import AmbientPage from "@/components/layout/AmbientPage";
import PageContainer from "@/components/layout/PageContainer";
import Reveal from "@/components/motion/Reveal";
import Faq from "@/components/sections/about/Faq";
import AccentText from "@/components/ui/AccentText";
import { Card } from "@/components/ui/Card";
import CasedText from "@/components/ui/CasedText";
import SectionHeading, { SECTION_BODY } from "@/components/ui/SectionHeading";
import TextLink from "@/components/ui/TextLink";
import Photo from "@/components/ui/Photo";
import { ABOUT } from "@/lib/content";

export const metadata: Metadata = {
  title: "About",
  description:
    "Brown Neurotech is a student-run organization at Brown University making neurotechnology accessible to students of all backgrounds.",
};

export default function AboutPage() {
  return (
    <AmbientPage className="pt-16">
      <PageContainer
        as="article"
        className="flex flex-col gap-module pt-stage pb-stage"
      >
        {/* The introduction sits on the background; the gap below it adds up to the stage spacing. */}
        <Reveal
          y={10}
          className="mb-[calc(var(--spacing-stage)-var(--spacing-module))]"
        >
          <div
            id="mission"
            className="grid scroll-mt-28 items-start gap-panel lg:grid-cols-[60fr_40fr]"
          >
            <div data-ambient-quiet className="max-w-2xl">
              <SectionHeading
                as="h1"
                id="about-heading"
                title={ABOUT.heading}
              />
              <p className="mt-3 text-[19px] leading-[1.5] text-ink lg:text-[22px]">
                <AccentText segments={ABOUT.mission} />
              </p>
              <div className={`mt-5 ${SECTION_BODY}`}>
                {ABOUT.body.map((paragraph) => (
                  <p key={paragraph}>
                    <CasedText>{paragraph}</CasedText>
                  </p>
                ))}
              </div>
            </div>
            <Photo id="campus" eager sizes="(min-width: 1024px) 40vw, 100vw" />
          </div>
        </Reveal>

        <Reveal y={10} className="grid gap-module lg:grid-cols-2">
          <Card className="flex flex-col">
            <SectionHeading id="why-heading" title={ABOUT.why.heading} />
            <p className={`mt-3 ${SECTION_BODY}`}>
              <CasedText>{ABOUT.why.body}</CasedText>
            </p>
          </Card>

          <Card className="flex flex-col">
            <SectionHeading id="join-heading" title={ABOUT.join.heading} />
            <div className={`mt-3 ${SECTION_BODY}`}>
              {ABOUT.join.body.map((paragraph) => (
                <p key={paragraph}>
                  <CasedText>{paragraph}</CasedText>
                </p>
              ))}
            </div>
            <TextLink href="/join" className="mt-auto pt-4">
              Get involved
            </TextLink>
          </Card>
        </Reveal>

        <Reveal y={10}>
          <Card className="grid gap-panel lg:grid-cols-12">
            <div className="lg:col-span-4">
              <SectionHeading id="faq-heading" title={ABOUT.faq.heading} />
              <TextLink href="/join" className="mt-3">
                Join the interest list
              </TextLink>
            </div>
            <div className="lg:col-span-8">
              <Faq items={ABOUT.faq.items} />
            </div>
          </Card>
        </Reveal>
      </PageContainer>
    </AmbientPage>
  );
}
