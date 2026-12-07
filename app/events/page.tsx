import type { Metadata } from "next";
import Image from "next/image";
import PageContainer from "@/components/layout/PageContainer";
import EventDirectory, { type EventRow } from "@/components/sections/events/EventDirectory";
import PageHeader from "@/components/ui/PageHeader";
import { EVENT_TYPES, getEventSchedule, type ClubEvent } from "@/lib/events";

export const metadata: Metadata = {
  title: "Events",
  description: "Upcoming and past Brown Neurotech events: reading group meetings, workshops, and talks.",
};

/** "February 19", with the year added when it isn't the current one. */
function formatDate(date: string, today: string, weekday = false) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    weekday: weekday ? "long" : undefined,
    month: "long",
    day: "numeric",
    year: date.slice(0, 4) === today.slice(0, 4) ? undefined : "numeric",
    timeZone: "UTC",
  });
}

function toRow(event: ClubEvent, today: string): EventRow {
  return {
    id: event.id,
    date: formatDate(event.date, today),
    time: event.time,
    title: event.title,
    url: event.url,
    details: [EVENT_TYPES[event.type], event.location].filter(Boolean).join(" · "),
  };
}

function FeaturedEvent({ event, today }: { event: ClubEvent; today: string }) {
  const logistics = [event.time, event.location].filter(Boolean).join(" · ");
  return (
    <section
      aria-labelledby="featured-event"
      className={`grid items-center gap-x-16 gap-y-10 ${event.image ? "lg:grid-cols-2" : ""}`}
    >
      <div className="max-w-2xl">
        <p className="text-base font-medium text-ink-soft">{formatDate(event.date, today, true)}</p>
        <h2 id="featured-event" className="mt-3 text-section text-cobalt">
          {event.title}
        </h2>
        {event.description && <p className="mt-5 text-body text-ink-soft">{event.description}</p>}
        {logistics && <p className="mt-4 text-base text-ink-soft">{logistics}</p>}
        {event.url && (
          <a
            href={event.url}
            className="mt-6 inline-block text-link text-cobalt underline decoration-cobalt/40 underline-offset-4 transition-colors duration-200 hover:decoration-cobalt focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt motion-reduce:transition-none"
          >
            Event details
          </a>
        )}
      </div>
      {event.image && (
        <div className="relative aspect-[4/3] overflow-hidden bg-mist">
          <Image
            src={event.image.src}
            alt={event.image.alt}
            fill
            sizes="(min-width: 1024px) 45vw, 100vw"
            className="object-cover"
          />
        </div>
      )}
    </section>
  );
}

export default async function EventsPage() {
  const { today, upcoming, past } = await getEventSchedule();
  // An explicitly featured upcoming event wins; otherwise the next event by date.
  const featured = upcoming.find((event) => event.featured) ?? upcoming[0];
  const listed = upcoming.filter((event) => event !== featured);

  return (
    <>
      <PageHeader id="events" title="Events" />
      <PageContainer className="pt-14 pb-20 md:pt-16 md:pb-24 lg:pt-20 lg:pb-28">
        {featured && (
          <div className="mb-14 border-b border-rule pb-14 md:mb-16 md:pb-16">
            <FeaturedEvent event={featured} today={today} />
          </div>
        )}
        <EventDirectory
          upcoming={listed.map((event) => toRow(event, today))}
          past={past.map((event) => toRow(event, today))}
        />
      </PageContainer>
    </>
  );
}
