import type { Metadata } from "next";
import AmbientPage from "@/components/AmbientPage";
import ButtonLink from "@/components/ButtonLink";
import { Card } from "@/components/Card";
import PageContainer from "@/components/PageContainer";
import Reveal from "@/components/Reveal";
import SectionHeading, { SECTION_BODY } from "@/components/SectionHeading";
import { SIGNUP_URL } from "@/lib/signup-url";

export const metadata: Metadata = {
  title: "Get Involved",
  description:
    "Join Brown Neurotech: open to students of all backgrounds and experience levels. Fill out the interest form for updates on meetings, workshops, and projects.",
};

export default function JoinPage() {
  return (
    <AmbientPage className="flex flex-1 flex-col pt-16">
      <PageContainer className="pt-stage pb-stage">
        <Reveal y={10}>
          <header data-ambient-quiet className="max-w-2xl">
            <SectionHeading as="h1" title="join Brown Neurotech" />
            <p className={`mt-3 ${SECTION_BODY}`}>
              Open to students of all backgrounds and experience levels.
            </p>
          </header>
        </Reveal>

        <Reveal y={10} className="mt-8">
          <Card className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-panel">
            <div className="max-w-2xl">
              <SectionHeading title="interest form" />
              <div className={`mt-3 ${SECTION_BODY}`}>
                <p>
                  Whether you&apos;re interested in neuroscience, computer
                  science, engineering, or simply curious about neurotechnology,
                  we welcome you to join us.
                </p>
                <p>
                  Fill out our interest form to receive updates about upcoming
                  meetings, workshops, and project opportunities.
                </p>
              </div>
            </div>
            <ButtonLink href={SIGNUP_URL} className="shrink-0">
              Interest Form
            </ButtonLink>
          </Card>
        </Reveal>
      </PageContainer>
    </AmbientPage>
  );
}
