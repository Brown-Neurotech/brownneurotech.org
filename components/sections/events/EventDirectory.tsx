"use client";

import { useState } from "react";
import EventCard, { type EventListing } from "./EventCard";

/** The events on one date, with that date as the list shows it. */
export type EventDay = {
  date: string;
  /** e.g. "Feb 19" */
  monthDay: string;
  /** e.g. "Friday" */
  weekday: string;
  events: EventListing[];
};

const TABS = [
  { id: "upcoming", label: "Upcoming", empty: "No upcoming events right now." },
  { id: "past", label: "Past events", empty: "No past events yet." },
] as const;

type TabId = (typeof TABS)[number]["id"];

const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt";
const LINK = `text-sm font-medium text-cobalt underline decoration-cobalt/40 underline-offset-4 transition-colors duration-200 hover:decoration-cobalt motion-reduce:transition-none ${FOCUS}`;

type EventDirectoryProps = Record<TabId, EventDay[]> & {
  /** The interest form, offered when there are no upcoming events. */
  signupUrl?: string;
};

/** Upcoming and past events under two tabs, as a list of dates with their events. */
export default function EventDirectory({
  upcoming,
  past,
  signupUrl,
}: EventDirectoryProps) {
  const [active, setActive] = useState<TabId>("upcoming");
  const days = { upcoming, past }[active];
  const tab = TABS.find((item) => item.id === active) ?? TABS[0];

  const selectByKey = (event: React.KeyboardEvent, index: number) => {
    const step =
      event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    const next = (index + step + TABS.length) % TABS.length;
    setActive(TABS[next].id);
    event.currentTarget.parentElement
      ?.querySelectorAll<HTMLElement>("[role=tab]")
      [next]?.focus();
  };

  return (
    <div>
      <div className="border-b border-ink/[0.08]">
        <div role="tablist" aria-label="Events" className="flex gap-6">
          {TABS.map((item, index) => {
            const selected = item.id === active;
            return (
              <button
                key={item.id}
                id={`events-tab-${item.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls="events-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(item.id)}
                onKeyDown={(event) => selectByKey(event, index)}
                className={`-mb-px border-b-2 pb-2.5 text-[15px] font-medium transition-colors duration-200 motion-reduce:transition-none ${FOCUS} ${
                  selected
                    ? "border-cobalt text-ink"
                    : "border-transparent text-ink-soft hover:text-ink"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        id="events-panel"
        role="tabpanel"
        aria-labelledby={`events-tab-${active}`}
        className="mt-6"
      >
        {days.length > 0 ? (
          <ol className="grid gap-6">
            {days.map((day) => (
              <li
                key={day.date}
                className="grid gap-x-6 gap-y-2 sm:grid-cols-[6rem_minmax(0,1fr)]"
              >
                <p className="sm:pt-4 lg:pt-5">
                  <span className="block text-[17px] font-semibold text-ink">
                    {day.monthDay}
                  </span>
                  <span className="block text-sm text-ink-soft">
                    {day.weekday}
                  </span>
                </p>
                <div className="grid gap-4">
                  {day.events.map((event) => (
                    <EventCard key={event.id} event={event} />
                  ))}
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-[17px] text-ink-soft">
            {tab.empty}
            {active === "upcoming" && signupUrl && (
              <>
                {" "}
                <a
                  href={signupUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={LINK}
                >
                  Join the interest list
                </a>{" "}
                to hear about new ones.
              </>
            )}
          </p>
        )}
      </div>
    </div>
  );
}
