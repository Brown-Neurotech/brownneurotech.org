import type { ComponentType } from "react";
import Reveal from "@/components/motion/Reveal";
import PaperReadingIllustration from "@/components/illustrations/PaperReadingIllustration";
import ProjectsIllustration from "@/components/illustrations/ProjectsIllustration";
import { TONES, type Tone } from "@/components/illustrations/tones";
import WorkshopsIllustration from "@/components/illustrations/WorkshopsIllustration";
import ArrowIcon from "@/components/ui/ArrowIcon";
import { Card, PanelLink } from "@/components/ui/Card";
import SectionHeading, { SECTION_BODY } from "@/components/ui/SectionHeading";
import TextLink from "@/components/ui/TextLink";
import { PROGRAMS_OVERVIEW, WHAT_WE_DO } from "@/lib/content";

type ProgramStyle = {
  Illustration: ComponentType<{ tone: Tone; className?: string }>;
  surface: string;
  tone: Tone;
};

const PROGRAM_STYLES: Record<
  (typeof WHAT_WE_DO.items)[number]["id"],
  ProgramStyle
> = {
  workshops: {
    Illustration: WorkshopsIllustration,
    surface: "bg-seafoam",
    tone: TONES.seafoam,
  },
  reading: {
    Illustration: PaperReadingIllustration,
    surface: "bg-sand",
    tone: TONES.sand,
  },
  projects: {
    Illustration: ProjectsIllustration,
    surface: "bg-periwinkle",
    tone: TONES.periwinkle,
  },
};

/** The three programs as a compact list, each row linking to its page. */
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
            <SectionHeading id="programs-heading" title={WHAT_WE_DO.heading} />
            <p className={`mt-2 ${SECTION_BODY}`}>{PROGRAMS_OVERVIEW.intro}</p>
            <TextLink href="/programs" className="mt-3">
              All programs
            </TextLink>
          </div>

          <ul className="divide-y divide-ink/[0.08] lg:col-span-8">
            {WHAT_WE_DO.items.map((item) => {
              const { Illustration, surface, tone } = PROGRAM_STYLES[item.id];
              return (
                <li key={item.id} className="py-1.5 first:pt-0 last:pb-0">
                  <PanelLink
                    href={item.href}
                    className="-mx-2 flex items-center gap-4 p-2"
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
                        {item.title}
                        <span style={{ color: tone.ink }}>
                          <ArrowIcon className="transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
                        </span>
                      </h3>
                      <p className="mt-0.5 text-[15px] leading-snug text-ink-soft">
                        {item.body}
                      </p>
                    </div>
                  </PanelLink>
                </li>
              );
            })}
          </ul>
        </Card>
      </Reveal>
    </section>
  );
}
