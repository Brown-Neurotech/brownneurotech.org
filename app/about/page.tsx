import type { Metadata } from "next";
import type { ReactNode } from "react";
import CasedText from "@/components/CasedText";
import { PaperReadingIllustration, TONES } from "@/components/illustrations";
import PageContainer from "@/components/PageContainer";
import Reveal from "@/components/Reveal";
import SectionHeading, { SECTION_BODY } from "@/components/SectionHeading";
import { SIGNUP_URL } from "@/lib/signup-url";
import { DecoderIllustration, RecordingIllustration } from "./illustrations";

export const metadata: Metadata = {
  title: "About",
  description:
    "Brown Neurotech is a student-run organization at Brown University making neurotechnology accessible to students of all backgrounds.",
};

const PANEL = "rounded-xl border border-line bg-white";

const ACTIVITIES = [
  {
    title: "Workshops",
    body: "Learn the fundamentals of neural recording, signal processing, and hardware through hands-on sessions.",
    Illustration: RecordingIllustration,
    surface: "bg-seafoam",
    tone: TONES.seafoam,
  },
  {
    title: "Reading groups",
    body: "Explore foundational and recent neurotechnology research while building the background needed for projects.",
    Illustration: PaperReadingIllustration,
    surface: "bg-sand",
    tone: TONES.sand,
  },
  {
    title: "Projects",
    body: "Apply what you've learned through collaborative, semester-long software and hardware projects.",
    Illustration: DecoderIllustration,
    surface: "bg-periwinkle",
    tone: TONES.periwinkle,
  },
];

const QUESTIONS: { question: string; answer: ReactNode }[] = [
  {
    question: "Do I need prior experience?",
    answer:
      "No! Our workshops and projects accommodate students of all experience levels.",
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
    question: "What is the time commitment?",
    answer:
      "Participation depends on your involvement. You can attend individual workshops and reading groups or commit to a semester-long project.",
  },
  {
    question: "How can I get involved?",
    answer: (
      <>
        Fill out our{" "}
        <a
          href={SIGNUP_URL}
          target="_blank"
          className="font-medium text-cobalt underline decoration-cobalt/40 underline-offset-4 transition-colors hover:decoration-cobalt"
        >
          interest form
        </a>{" "}
        to receive updates about upcoming meetings, workshops, and project
        opportunities.
      </>
    ),
  },
];

export default function AboutPage() {
  return (
    <PageContainer className="flex flex-col gap-16 pt-stage pb-stage lg:gap-20">
      <Reveal y={10}>
        <SectionHeading as="h1" title="about us" />
        <div className="mt-4 max-w-3xl space-y-4 text-[19px] leading-[1.6] text-ink-soft lg:text-[21px]">
          <p>
            <CasedText>
              Brown Neurotech is a student-run organization exploring
              neurotechnology and brain-computer interfaces through hands-on
              projects, workshops, and research discussions.
            </CasedText>
          </p>
          <p>
            We aim to make neurotechnology accessible to students of all
            concentrations and experience levels.
          </p>
        </div>
      </Reveal>

      <Reveal as="section" y={10}>
        <SectionHeading title="how our semester works" />
        <ol className="mt-8 grid gap-module md:grid-cols-3">
          {ACTIVITIES.map(
            ({ title, body, Illustration, surface, tone }, index) => (
              <li key={title} className={`${PANEL} overflow-hidden`}>
                <div className={`p-3 ${surface}`}>
                  <Illustration tone={tone} className="w-full" />
                </div>
                <div className="p-5 lg:p-6">
                  <h3 className="flex items-baseline gap-3 text-[21px] font-semibold tracking-[-0.02em] text-ink">
                    <span className="font-mono text-sm font-normal tracking-normal text-cobalt">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {title}
                  </h3>
                  <p className={`mt-2 ${SECTION_BODY}`}>{body}</p>
                </div>
              </li>
            ),
          )}
        </ol>
      </Reveal>

      <Reveal
        as="section"
        y={10}
        className="grid gap-x-module gap-y-3 md:grid-cols-3"
      >
        <SectionHeading title="speaker series" />
        <p className={`max-w-3xl md:col-span-2 ${SECTION_BODY}`}>
          Connect with researchers and industry professionals, learn about
          emerging neurotechnologies, and explore research and career paths in
          the field.
        </p>
      </Reveal>

      <Reveal as="section" y={10} className={`${PANEL} p-panel`}>
        <SectionHeading title="frequently asked questions" />
        <dl className="mt-8 grid gap-x-8 gap-y-10 md:grid-cols-2 lg:gap-x-12">
          {QUESTIONS.map(({ question, answer }) => (
            <div key={question}>
              <dt className="text-lg font-semibold text-ink">{question}</dt>
              <dd className={`mt-2 max-w-xl ${SECTION_BODY}`}>{answer}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </PageContainer>
  );
}
