import Image from "next/image";
import { SURFACE } from "@/components/ui/Card";
import CasedText from "@/components/ui/CasedText";

/** An event, formatted for display. Optional fields are simply left out of the card. */
export type EventListing = {
  id: string;
  title: string;
  /** e.g. "Feb 19 – 20, 2027" */
  dateRange: string;
  location?: string;
  organizer?: string;
  url?: string;
  image?: { src: string; alt: string };
};

/** A compact horizontal event card: dates and place, title, organizer, link, and an optional square thumbnail. */
export default function EventCard({ event }: { event: EventListing }) {
  const meta = [event.dateRange, event.location].filter(Boolean).join(" · ");
  const external = event.url?.startsWith("http");

  return (
    <article className={`${SURFACE} flex items-center gap-5 p-4 lg:p-5`}>
      <div className="min-w-0 flex-1">
        <p className="text-sm text-ink-faint">
          <CasedText>{meta}</CasedText>
        </p>
        <h3 className="mt-1 text-lg leading-snug font-medium text-ink normal-case">
          {event.title}
        </h3>
        {event.organizer && (
          <p className="mt-0.5 text-[15px] text-ink-soft">
            by <span className="normal-case">{event.organizer}</span>
          </p>
        )}
        {event.url && (
          <a
            href={event.url}
            {...(external && { target: "_blank", rel: "noreferrer" })}
            className="mt-3 inline-block text-sm font-medium text-cobalt underline decoration-cobalt/40 underline-offset-4 transition-colors duration-200 hover:decoration-cobalt focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt motion-reduce:transition-none"
          >
            Event details
            <span className="sr-only">: {event.title}</span>
          </a>
        )}
      </div>
      {event.image && (
        <div className="relative size-20 shrink-0 overflow-hidden rounded-md bg-mist sm:size-24">
          <Image
            src={event.image.src}
            alt={event.image.alt}
            fill
            sizes="96px"
            className="object-cover"
          />
        </div>
      )}
    </article>
  );
}
