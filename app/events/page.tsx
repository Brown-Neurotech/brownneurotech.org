import type { Metadata } from "next";
import AmbientPage from "@/components/AmbientPage";
import PageContainer from "@/components/PageContainer";
import Reveal from "@/components/Reveal";
import type { EventListing } from "./EventCard";
import EventDirectory, {
  type EventDay,
} from "./EventDirectory";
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
  return {
    id: event.id,
    title: event.title,
    dateRange: dateRange(event, thisYear),
    location: event.location,
    organizer: event.organizer,
    url: event.url,
    image: event.image,
  };
}

/** Events grouped by their first day, keeping the order they arrive in. */
function byDay(events: ClubEvent[], thisYear: string): EventDay[] {
  const days = new Map<string, EventDay>();
  for (const event of events) {
    const existing = days.get(event.date);
    const listing = toListing(event, thisYear);
    if (existing) {
      existing.events.push(listing);
      continue;
    }
    days.set(event.date, {
      date: event.date,
      monthDay: day(event.date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      }),
      weekday: day(event.date).toLocaleDateString("en-US", {
        weekday: "long",
        timeZone: "UTC",
      }),
      events: [listing],
    });
  }
  return [...days.values()];
}

export default async function EventsPage() {
  const { today, upcoming, past } = await getEventSchedule();
  const thisYear = today.slice(0, 4);

  return (
    <AmbientPage className="flex flex-1 flex-col pt-16">
      <PageContainer className="pt-stage pb-stage">
        <Reveal y={10}>
          <header data-ambient-quiet className="max-w-2xl">
            <SectionHeading
              as="h1"
              title="events"
            />
            <p className={`mt-3 ${SECTION_BODY}`}>
              Workshops, reading groups, talks, and hackathons.
            </p>
          </header>
        </Reveal>

        <Reveal y={10} className="mt-8">
          <EventDirectory
            upcoming={byDay(upcoming, thisYear)}
            past={byDay(past, thisYear)}
          />
        </Reveal>
      </PageContainer>
    </AmbientPage>
  );
}
