import type { Metadata } from "next";
import JoinCta from "@/components/sections/JoinCta";
import Leadership from "@/components/sections/team/Leadership";
import TeamRoster from "@/components/sections/team/TeamRoster";
import PageHero from "@/components/ui/PageHero";
import { PAGE_INTROS } from "@/lib/content";

export const metadata: Metadata = {
  title: "Team",
  description:
    "The students who run Brown Neurotech, what each role covers, and how leadership is chosen.",
};

export default function TeamPage() {
  return (
    <>
      <PageHero id="team" {...PAGE_INTROS.team} />
      <TeamRoster />
      <Leadership />
      <JoinCta />
    </>
  );
}
