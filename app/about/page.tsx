import type { Metadata } from "next";
import Image from "next/image";
import AmbientPage from "@/components/AmbientPage";
import { Card } from "@/components/Card";
import CasedText from "@/components/CasedText";
import PageContainer from "@/components/PageContainer";
import Reveal from "@/components/Reveal";
import SectionHeading, { SECTION_BODY } from "@/components/SectionHeading";
import TextLink from "@/components/TextLink";
import Faq from "./Faq";

export const metadata: Metadata = {
  title: "About",
  description:
    "Brown Neurotech is a student-run organization at Brown University making neurotechnology accessible to students of all backgrounds.",
};

const CREDIT_LINK =
  "normal-case underline decoration-rule underline-offset-2 hover:text-cobalt hover:decoration-cobalt";

function CampusPhoto() {
  return (
    <figure>
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-line bg-mist">
        <Image
          src="/images/brown-erc.jpg"
          alt="A modern glass and metal university building on a street corner under a pale winter sky, with bare trees and a steel sculpture on the lawn."
          fill
          sizes="(min-width: 1024px) 40vw, 100vw"
          loading="eager"
          className="object-cover"
        />
      </div>
      <figcaption className="mt-3 flex flex-wrap justify-between gap-x-6 gap-y-1">
        <span className="text-sm text-ink-soft">
          <CasedText>
            The Engineering Research Center at Brown, in Providence.
          </CasedText>
        </span>
        <span className="font-mono text-[10px] tracking-[0.1em] text-ink-faint">
          Photo:{" "}
          <a
            href="https://commons.wikimedia.org/wiki/File:Engineering_Research_Center_at_Brown_University.jpg"
            target="_blank"
            className={CREDIT_LINK}
          >
            Kenneth C. Zirkel
          </a>
          ,{" "}
          <a
            href="https://creativecommons.org/licenses/by/4.0/"
            target="_blank"
            rel="license"
            className={CREDIT_LINK}
          >
            CC BY 4.0
          </a>
        </span>
      </figcaption>
    </figure>
  );
}

export default function AboutPage() {
  return (
    <AmbientPage className="pt-16">
      <PageContainer className="flex flex-col gap-module pt-stage pb-stage">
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
              <SectionHeading as="h1" title="about us" />
              <p className="mt-3 text-[19px] leading-[1.5] text-ink lg:text-[22px]">
                Our mission is to make{" "}
                <span className="text-cobalt">neurotechnology</span> accessible
                to students of all backgrounds and experience levels.
              </p>
              <div className={`mt-5 ${SECTION_BODY}`}>
                <p>
                  <CasedText>
                    Brown Neurotech is a student-run organization at Brown
                    University focused on neurotechnology and brain-computer
                    interfaces. We bring together students across disciplines to
                    explore the intersection of neuroscience, engineering, and
                    computer science.
                  </CasedText>
                </p>
                <p>
                  <CasedText>
                    Brown has a longstanding history of research in
                    brain-computer interfaces. We aim to engage the
                    undergraduate community with this growing field and create
                    opportunities for students to learn and collaborate.
                  </CasedText>
                </p>
              </div>
            </div>
            <CampusPhoto />
          </div>
        </Reveal>

        <Reveal y={10} className="grid gap-module lg:grid-cols-2">
          <Card>
            <SectionHeading title="why neurotech?" />
            <p className={`mt-3 ${SECTION_BODY}`}>
              Neurotechnology sits where neuroscience, engineering, and computer
              science meet: recording activity from the brain, making sense of
              it, and turning it into tools that help people communicate, move,
              and interact with the world. It&apos;s a young, fast-moving field,
              and every one of those disciplines has something to add.
            </p>
          </Card>

          <Card className="flex flex-col">
            <SectionHeading title="who can join?" />
            <div className={`mt-3 ${SECTION_BODY}`}>
              <p>
                Students from every discipline and experience level are welcome.
                No prior experience is required.
              </p>
              <p>
                Whether you&apos;re interested in neuroscience, computer
                science, engineering, or simply curious about neurotechnology,
                we&apos;d love to have you.
              </p>
            </div>
            <TextLink href="/join" className="mt-auto pt-4">
              Get involved
            </TextLink>
          </Card>
        </Reveal>

        <Reveal y={10}>
          <Card className="grid gap-panel lg:grid-cols-12">
            <div className="lg:col-span-4">
              <SectionHeading title="frequently asked questions" />
              <TextLink href="/join" className="mt-3">
                Join the interest list
              </TextLink>
            </div>
            <div className="lg:col-span-8">
              <Faq />
            </div>
          </Card>
        </Reveal>
      </PageContainer>
    </AmbientPage>
  );
}
