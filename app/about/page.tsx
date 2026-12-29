import type { Metadata } from "next";
import type { ReactNode } from "react";
import CasedText from "@/components/CasedText";
import PageHeader from "@/components/PageHeader";
import TextLink from "@/components/TextLink";
import PageContainer from "@/components/PageContainer";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import { SIGNUP_URL } from "@/lib/signup-url";

export const metadata: Metadata = {
  title: "About",
  description:
    "Brown Neurotech is a student-run organization at Brown University making neurotechnology accessible to students of all backgrounds.",
};

const QUESTIONS: { question: string; answer: ReactNode }[] = [
  {
    question: "Do I need prior experience?",
    answer:
      "No. We cover the basics together, including how to set up the equipment and work with the data.",
  },
  {
    question: "Who can join?",
    answer: (
      <CasedText>
        All Brown undergraduates are welcome, regardless of concentration or
        academic background.
      </CasedText>
    ),
  },
  {
    question: "How much time does it take?",
    answer:
      "You can come to a single workshop or paper discussion. Project teams work together for a semester.",
  },
  {
    question: "How can I get involved?",
    answer: (
      <>
        Fill out our <TextLink href={SIGNUP_URL}>interest form</TextLink> to
        hear about workshops, meetings, and project teams.
      </>
    ),
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        title="About us"
        action={<TextLink href="/team">Meet the team</TextLink>}
      >
        We started Brown Neurotech so students could work with neural data and
        hardware without needing a spot in a research lab. We’re a student-run
        club open to undergraduates in every concentration.
      </PageHeader>
      <PageContainer className="py-stage">
        <Reveal as="section" y={10} className="border-t border-rule pt-stage">
          <SectionHeading title="Frequently asked questions" />
          <dl className="mt-8 grid gap-x-8 gap-y-9 md:grid-cols-2 lg:gap-x-14">
            {QUESTIONS.map(({ question, answer }) => (
              <div key={question}>
                <dt className="text-lg font-semibold text-ink">{question}</dt>
                <dd className="mt-2 max-w-xl text-body text-ink-soft">
                  {answer}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </PageContainer>
    </>
  );
}
