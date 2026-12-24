import Image from "next/image";
import Link from "next/link";
import CasedText from "@/components/CasedText";

/** An event, formatted for display. Optional fields are simply left out of the row. */
export type EventListing = {
  id: string;
  title: string;
  /** e.g. "Feb" */
  month: string;
  /** e.g. "19" */
  dayOfMonth: string;
  /** e.g. "Friday" */
  weekday: string;
  /** e.g. "Feb 19 – 20, 2027" */
  dateRange: string;
  location?: string;
  organizer?: string;
  url?: string;
  logo?: string;
};

const ROW =
  "flex items-center gap-4 rounded-xl border border-line bg-white px-5 py-4 sm:gap-8 sm:px-7 sm:py-5";

/** First day, details, and organizer logo. The whole row links to the event when it has a page. */
export default function EventRow({ event }: { event: EventListing }) {
  const meta = [event.dateRange, event.location].filter(Boolean).join(" · ");

  const content = (
    <>
      <p className="w-16 shrink-0 text-center text-xs text-ink-soft sm:w-20 sm:text-sm">
        <span className="block font-medium text-cobalt">{event.month}</span>
        <span className="block text-4xl leading-tight font-semibold tracking-tight text-ink sm:text-5xl">
          {event.dayOfMonth}
        </span>
        <span className="block">{event.weekday}</span>
      </p>
      <div className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
        <div className="min-w-0 flex-1">
          <p className="text-sm text-ink-faint">
            <CasedText>{meta}</CasedText>
          </p>
          <h2 className="mt-1 text-lg leading-snug font-semibold wrap-break-word normal-case transition-colors duration-200 ease-out group-hover:text-cobalt sm:text-xl">
            {event.title}
          </h2>
          {event.organizer && (
            <p className="mt-1 text-[15px] text-ink-soft">
              by <span className="normal-case">{event.organizer}</span>
            </p>
          )}
        </div>
        {event.logo && (
          <Image
            src={event.logo}
            alt=""
            width={140}
            height={64}
            className="h-8 w-28 shrink-0 object-contain object-left sm:h-16 sm:w-35 sm:object-right"
          />
        )}
      </div>
    </>
  );

  if (!event.url) return <div className={ROW}>{content}</div>;

  return (
    <Link
      href={event.url}
      {...(event.url.startsWith("http") && {
        target: "_blank",
        rel: "noreferrer",
      })}
      className={`${ROW} group transition duration-200 ease-out hover:border-cobalt/35 hover:bg-mist hover:shadow-xs`}
    >
      {content}
    </Link>
  );
}
