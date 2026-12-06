import PageContainer from "@/components/layout/PageContainer";
import Reveal from "@/components/motion/Reveal";
import ActivityCard from "@/components/ui/ActivityCard";
import SectionHeader from "@/components/ui/SectionHeader";
import { PROGRAMS } from "@/lib/content";

export default function WhatWeDo({ eyebrow = "03 / Programs" }: { eyebrow?: string }) {
  return (
    <PageContainer as="section" id="programs" className="py-20 lg:py-28">
      <SectionHeader
        eyebrow={eyebrow}
        title="Four ways in."
        lede="Come for one talk or stay for a semester-long build. Everything is open to every concentration and every level of experience."
      />

      <Reveal
        stagger={0.08}
        className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {PROGRAMS.map((program, index) => (
          <ActivityCard key={program.id} program={program} index={index} />
        ))}
      </Reveal>
    </PageContainer>
  );
}
