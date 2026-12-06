import type { Metadata } from "next";
import JoinCta from "@/components/sections/JoinCta";
import FirstSemester from "@/components/sections/programs/FirstSemester";
import ProgramsBanner from "@/components/sections/programs/ProgramsBanner";
import ProgramList from "@/components/sections/programs/ProgramList";
import PageHero from "@/components/ui/PageHero";
import { PAGE_INTROS } from "@/lib/content";

export const metadata: Metadata = {
  title: "Programs",
  description:
    "Project teams, hands-on workshops, a paper reading group, and a speaker series: what Brown Neurotech runs and why each one exists.",
};

export default function ProgramsPage() {
  return (
    <>
      <PageHero id="programs-hero" {...PAGE_INTROS.programs} />
      <ProgramsBanner />
      <ProgramList />
      <FirstSemester />
      <JoinCta />
    </>
  );
}
