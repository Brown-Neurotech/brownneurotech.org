import Link from "next/link";
import ArrowIcon from "@/components/ArrowIcon";
import { Card } from "@/components/Card";
import {
  PaperReadingIllustration,
  ProjectsIllustration,
  TONES,
  WorkshopsIllustration,
} from "@/components/illustrations";
import Reveal from "@/components/Reveal";
import SectionHeading, { SECTION_BODY } from "@/components/SectionHeading";
import TextLink from "@/components/TextLink";

const PROGRAMS = [
  {
    title: "Workshops",
    href: "/programs/workshops",
    body: "Get hands-on experience recording and analyzing neural signals.",
    Illustration: WorkshopsIllustration,
    surface: "bg-seafoam",
    tone: TONES.seafoam,
  },
  {
    title: "Reading Group",
    href: "/programs/reading-group",
    body: "Explore foundational and emerging neurotechnology research through student-led discussions.",
    Illustration: PaperReadingIllustration,
    surface: "bg-sand",
    tone: TONES.sand,
  },
  {
    title: "Project Teams",
    href: "/programs/projects",
    body: "Collaborate on semester-long software and hardware projects in neurotechnology.",
    Illustration: ProjectsIllustration,
    surface: "bg-periwinkle",
    tone: TONES.periwinkle,
  },
];

export default function WhatWeDo() {
  return (
    <section
      id="programs"
      aria-labelledby="programs-heading"
      className="relative"
    >
      <Reveal y={10}>
        <Card className="grid gap-panel lg:grid-cols-12">
          <div className="flex flex-col justify-center lg:col-span-4">
            <SectionHeading
              id="programs-heading"
              title="What can you do with us?"
            />
            <p className={`mt-2 ${SECTION_BODY}`}>
              Explore neurotechnology through hands-on learning, research
              discussions, and collaborative projects.
            </p>
            <TextLink href="/programs" className="mt-3">
              All programs
            </TextLink>
          </div>

          <ul className="divide-y divide-line lg:col-span-8">
            {PROGRAMS.map(
              ({ title, href, body, Illustration, surface, tone }) => (
                <li key={href} className="py-1.5 first:pt-0 last:pb-0">
                  <Link
                    href={href}
                    className="group -mx-2 flex items-center gap-4 rounded-lg p-2 transition-colors hover:bg-white/70"
                  >
                    <div
                      className={`flex h-16 w-28 shrink-0 items-center justify-center rounded-md ${surface}`}
                    >
                      <Illustration
                        tone={tone}
                        className="h-full w-full [&>g]:[stroke-width:2.5]"
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="flex items-center gap-2 text-[17px] font-semibold text-ink">
                        {title}
                        <span style={{ color: tone.ink }}>
                          <ArrowIcon className="transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </h3>
                      <p className="mt-0.5 text-[15px] leading-snug text-ink-soft">
                        {body}
                      </p>
                    </div>
                  </Link>
                </li>
              ),
            )}
          </ul>
        </Card>
      </Reveal>
    </section>
  );
}
