import type { Metadata } from "next";
import AmbientPage from "@/components/layout/AmbientPage";
import PageContainer from "@/components/layout/PageContainer";
import Reveal from "@/components/motion/Reveal";
import TeamCard from "@/components/sections/team/TeamCard";
import CasedText from "@/components/ui/CasedText";
import SectionHeading, { SECTION_BODY } from "@/components/ui/SectionHeading";
import { TEAM_PAGE } from "@/lib/content";
import { getTeam } from "@/lib/team";

export const metadata: Metadata = {
  title: "Team",
  description: "The students who run Brown Neurotech.",
};

export default function TeamPage() {
  return (
    <AmbientPage className="pt-16">
      <PageContainer
        as="section"
        aria-labelledby="team-heading"
        className="pt-stage pb-stage"
      >
        <Reveal y={10}>
          <div data-ambient-quiet className="max-w-2xl">
            <SectionHeading
              as="h1"
              id="team-heading"
              title={TEAM_PAGE.heading}
            />
            <p className={`mt-3 ${SECTION_BODY}`}>
              <CasedText>{TEAM_PAGE.subtitle}</CasedText>
            </p>
          </div>
        </Reveal>

        <Reveal
          as="ul"
          y={10}
          stagger={0.06}
          className="mt-8 grid gap-module sm:grid-cols-2 lg:grid-cols-4"
        >
          {getTeam().map((member) => (
            <TeamCard key={member.name} member={member} />
          ))}
        </Reveal>
      </PageContainer>
    </AmbientPage>
  );
}
