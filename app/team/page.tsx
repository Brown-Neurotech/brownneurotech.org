import type { Metadata } from "next";
import AmbientPage from "@/components/AmbientPage";
import PageContainer from "@/components/PageContainer";
import Reveal from "@/components/Reveal";
import TeamCard from "./TeamCard";
import CasedText from "@/components/CasedText";
import SectionHeading, { SECTION_BODY } from "@/components/SectionHeading";
import { getTeam } from "@/lib/team";

export const metadata: Metadata = {
  title: "Team",
  description: "The students who run Brown Neurotech.",
};

export default function TeamPage() {
  return (
    <AmbientPage className="pt-16">
      <PageContainer className="pt-stage pb-stage">
        <Reveal y={10}>
          <header data-ambient-quiet className="max-w-2xl">
            <SectionHeading
              as="h1"
              title="meet the team"
            />
            <p className={`mt-3 ${SECTION_BODY}`}>
              <CasedText>the people behind Brown Neurotech.</CasedText>
            </p>
          </header>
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
