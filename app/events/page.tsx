import type { Metadata } from "next";
import JoinCta from "@/components/sections/JoinCta";
import SpeakerSeries from "@/components/sections/events/SpeakerSeries";
import UpcomingEvents from "@/components/sections/events/UpcomingEvents";
import PageHero from "@/components/ui/PageHero";
import { PAGE_INTROS } from "@/lib/content";

export const metadata: Metadata = {
  title: "Events",
  description:
    "Upcoming Brown Neurotech events and the speaker series with engineers and researchers in neurotechnology.",
};

export default function EventsPage() {
  return (
    <>
      <PageHero id="events" {...PAGE_INTROS.events} />
      <UpcomingEvents />
      <SpeakerSeries />
      <JoinCta />
    </>
  );
}
