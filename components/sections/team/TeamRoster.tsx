import PageContainer from "@/components/layout/PageContainer";
import Reveal from "@/components/motion/Reveal";
import SectionHeader from "@/components/ui/SectionHeader";
import { TEAM } from "@/lib/content";
import TeamCard from "./TeamCard";

export default function TeamRoster({ eyebrow = "01 / People" }: { eyebrow?: string }) {
  return (
    <PageContainer as="section" id="people" className="py-20 lg:py-28">
      <SectionHeader
        eyebrow={eyebrow}
        title="Who runs it."
        lede="The founding team, serving until the club's first election."
      />
      <Reveal
        as="ul"
        stagger={0.08}
        className="mt-14 grid grid-cols-2 gap-x-6 gap-y-14 lg:grid-cols-4"
      >
        {TEAM.map((member) => (
          <TeamCard key={member.name} member={member} />
        ))}
      </Reveal>
    </PageContainer>
  );
}
