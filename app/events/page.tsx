import type { Metadata } from "next";
import PageContainer from "@/components/PageContainer";
import Reveal from "@/components/Reveal";
import EventDirectory from "./EventDirectory";
import type { EventListing } from "./EventRow";
import SectionHeading, { SECTION_BODY } from "@/components/SectionHeading";
import { getEventSchedule, type ClubEvent } from "@/lib/events";

export const metadata: Metadata = {
  title: "Events",
  description:
    "Upcoming and past Brown Neurotech events: workshops, reading groups, talks, and hackathons.",
};

/** Event dates are calendar days, so they're read and formatted in UTC to keep the day fixed. */
const day = (date: string) => new Date(`${date}T00:00:00Z`);

function dateRange(event: ClubEvent, thisYear: string) {
  const format = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: event.endDate.startsWith(thisYear) ? undefined : "numeric",
    timeZone: "UTC",
  });
  return event.endDate === event.date
    ? format.format(day(event.date))
    : format.formatRange(day(event.date), day(event.endDate));
}

function toListing(event: ClubEvent, thisYear: string): EventListing {
  const firstDay = (options: Intl.DateTimeFormatOptions) =>
    day(event.date).toLocaleDateString("en-US", {
      ...options,
      timeZone: "UTC",
    });

  return {
    id: event.id,
    title: event.title,
    month: firstDay({ month: "short" }),
    dayOfMonth: firstDay({ day: "numeric" }),
    weekday: firstDay({ weekday: "long" }),
    dateRange: dateRange(event, thisYear),
    location: event.location,
    organizer: event.organizer,
    url: event.url,
    logo: event.logo,
  };
}

export default async function EventsPage() {
  const { today, upcoming, past } = await getEventSchedule();
  const thisYear = today.slice(0, 4);

  return (
    <PageContainer className="pt-stage pb-stage">
      <Reveal y={10}>
        <header className="max-w-2xl">
          <SectionHeading as="h1" title="events" />
          <p className={`mt-3 ${SECTION_BODY}`}>
            Workshops, reading groups, talks, and hackathons.
          </p>
        </header>
      </Reveal>

      <Reveal y={10} className="mt-8">
        <EventDirectory
          upcoming={upcoming.map((event) => toListing(event, thisYear))}
          past={past.map((event) => toListing(event, thisYear))}
        />
      </Reveal>
    </PageContainer>
  );
}
