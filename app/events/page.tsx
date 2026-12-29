import type { Metadata } from "next";
import PageContainer from "@/components/PageContainer";
import PageHeader from "@/components/PageHeader";
import { getEventSchedule } from "@/lib/events";
import EventDirectory from "./EventDirectory";
import EventRow from "./EventRow";

export const metadata: Metadata = {
  title: "Events",
  description:
    "Workshops, talks, reading groups, and hackathons at Brown Neurotech.",
};

export default async function EventsPage() {
  const { upcoming, past } = await getEventSchedule();
  return (
    <>
      <PageHeader title="Events" />
      <PageContainer className="pt-6 pb-stage md:pt-8">
        <EventDirectory
          upcoming={upcoming.map((event) => (
            <EventRow key={event.id} event={event} />
          ))}
          past={past.map((event) => (
            <EventRow key={event.id} event={event} />
          ))}
        />
      </PageContainer>
    </>
  );
}
