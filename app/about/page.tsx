import type { Metadata } from "next";
import JoinCta from "@/components/sections/JoinCta";
import AboutPhotos from "@/components/sections/about/AboutPhotos";
import Audiences from "@/components/sections/about/Audiences";
import Mission from "@/components/sections/about/Mission";
import Pathway from "@/components/sections/about/Pathway";
import PageHero from "@/components/ui/PageHero";
import { PAGE_INTROS } from "@/lib/content";

export const metadata: Metadata = {
  title: "About",
  description:
    "Brown Neurotech's mission, who the club is for, and the pathway from first workshop to project team.",
};

export default function AboutPage() {
  return (
    <>
      <PageHero id="about" {...PAGE_INTROS.about} />
      <Mission />
      <AboutPhotos />
      <Audiences />
      <Pathway />
      <JoinCta />
    </>
  );
}
