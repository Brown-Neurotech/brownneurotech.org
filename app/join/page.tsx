import type { Metadata } from "next";
import Pathway from "@/components/sections/about/Pathway";
import Faq from "@/components/sections/join/Faq";
import JoinPanel from "@/components/sections/join/JoinPanel";
import PageHero from "@/components/ui/PageHero";
import { PAGE_INTROS } from "@/lib/content";

export const metadata: Metadata = {
  title: "Join",
  description:
    "How to join Brown Neurotech. Open to all full-time Brown undergraduates, with no experience needed.",
};

export default function JoinPage() {
  return (
    <>
      <PageHero id="join" {...PAGE_INTROS.join} />
      <JoinPanel />
      <Pathway
        id="what-to-expect"
        eyebrow="02 / What to expect"
        title="What to expect"
        lede="Most members start at a workshop and work their way along. Nothing is required."
      />
      <Faq />
    </>
  );
}
