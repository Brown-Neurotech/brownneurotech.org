import PageContainer from "@/components/layout/PageContainer";
import PageHeader from "@/components/ui/PageHeader";
import { TEAM } from "@/lib/content";
import TeamCard from "./TeamCard";

export default function TeamRoster() {
  return (
    <>
      <PageHeader id="team" title="Our Team" />

      <PageContainer
        as="section"
        aria-label="Team members"
        className="pt-12 pb-20 md:pt-16 md:pb-24 lg:pt-20 lg:pb-28"
      >
        <ul className="grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-3 md:gap-x-8 md:gap-y-16 lg:grid-cols-4">
          {TEAM.map((member) => (
            <TeamCard key={member.name} member={member} />
          ))}
        </ul>
      </PageContainer>
    </>
  );
}
