import type { Metadata } from "next";
import PageContainer from "@/components/PageContainer";
import Reveal from "@/components/Reveal";
import TeamCard from "./TeamCard";
import PageHeader from "@/components/PageHeader";
import { getTeam } from "@/lib/team";

export const metadata: Metadata = {
  title: "Team",
  description: "The students who run Brown Neurotech.",
};

export default function TeamPage() {
  return (
    <>
      <PageHeader title="our team">
        Meet the students who run Brown Neurotech.
      </PageHeader>
      <PageContainer className="pt-10 pb-stage md:pt-12">
        <Reveal
          as="ul"
          y={10}
          stagger={0.06}
          className="grid gap-module sm:grid-cols-2 lg:grid-cols-4"
        >
          {getTeam().map((member) => (
            <TeamCard key={member.name} member={member} />
          ))}
        </Reveal>
      </PageContainer>
    </>
  );
}
