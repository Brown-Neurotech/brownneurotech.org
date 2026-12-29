import Image from "next/image";
import Link from "next/link";
import CitationList from "@/components/CitationList";
import type { ClubEvent } from "@/lib/events";

const dates = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export default function EventRow({ event }: { event: ClubEvent }) {
  const featured = event.featured && event.status !== "past";
  const date = dates.formatRange(new Date(event.date), new Date(event.endDate));
  const artwork = featured && (event.cover || event.logo);
  const layout = featured
    ? `grid rounded-2xl border border-rule overflow-hidden ${artwork ? "nav:grid-cols-[40%_minmax(0,1fr)] lg:grid-cols-[min(34%,24rem)_minmax(0,1fr)]" : ""}`
    : "flex flex-wrap items-center justify-between gap-4 border-b border-rule py-5";
  const content = (
    <>
      {artwork && (
        <div className="relative grid aspect-[16/10] place-items-center overflow-hidden bg-mist nav:aspect-auto nav:min-h-64">
          <Image
            src={artwork}
            alt=""
            fill
            sizes="(min-width: 1152px) 384px, (min-width: 832px) 40vw, 100vw"
            className={
              event.cover
                ? "object-cover object-[54%_46%]"
                : "object-contain p-[20%]"
            }
          />
        </div>
      )}
      <div
        className={
          featured
            ? "self-center px-5 py-6 sm:p-6 lg:px-11 lg:py-10"
            : "min-w-0 flex-1 basis-72"
        }
      >
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] font-semibold text-cobalt normal-case">
          <time dateTime={event.date}>{date}</time>
          {event.location && (
            <span className="font-medium text-ink-soft min-[365px]:border-l min-[365px]:border-cobalt/30 min-[365px]:pl-3">
              {event.location}
            </span>
          )}
        </p>
        <h2
          className={`mt-2 font-semibold tracking-tight text-pretty wrap-break-word normal-case transition-colors group-hover:text-cobalt group-focus-visible:text-cobalt ${featured ? "text-2xl leading-tight lg:text-[2rem]" : "text-subheading"}`}
        >
          {event.title}
        </h2>
        {event.organizer && (
          <p className="mt-1 text-base text-ink-soft">
            Hosted by <span className="normal-case">{event.organizer}</span>
          </p>
        )}
        {featured && event.description && (
          <p className="mt-5 max-w-[56ch] text-base leading-relaxed text-pretty text-ink-soft normal-case">
            {event.description}
          </p>
        )}
        {event.time && (
          <p className="mt-4 text-sm font-medium text-balance text-ink-soft normal-case">
            {event.time}
          </p>
        )}
        {event.url && featured && (
          <span className="mt-6 inline-block font-semibold text-cobalt underline decoration-cobalt/35 underline-offset-4 transition-colors group-hover:decoration-cobalt">
            Event details
          </span>
        )}
      </div>
      {!featured && event.logo && (
        <Image
          alt=""
          src={event.logo}
          width={140}
          height={55}
          className="h-10 w-32 object-contain object-left"
        />
      )}
    </>
  );

  return (
    <li>
      {event.url ? (
        <Link
          href={event.url}
          {...(event.url.startsWith("http") && {
            target: "_blank",
            rel: "noreferrer",
          })}
          className={`group bg-paper transition-colors hover:border-cobalt/40 hover:bg-mist/40 ${layout}`}
        >
          {content}
        </Link>
      ) : (
        <div className={layout}>{content}</div>
      )}
      {event.required.length > 0 && (
        <div className="mt-5">
          <h3 className="mb-2 font-semibold">Required reading</h3>
          <CitationList papers={event.required} />
        </div>
      )}
      {event.optional.length > 0 && (
        <div className="mt-5">
          <h3 className="mb-2 font-semibold">Optional reading</h3>
          <CitationList papers={event.optional} />
        </div>
      )}
    </li>
  );
}
