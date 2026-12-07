import type { Metadata } from "next";
import TeamRoster from "@/components/sections/team/TeamRoster";

export const metadata: Metadata = {
  title: "Team",
  description: "The students who run Brown Neurotech.",
};

export default function TeamPage() {
  return <TeamRoster />;
}
