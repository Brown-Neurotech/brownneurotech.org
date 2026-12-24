"use client";

import { useState } from "react";
import { SIGNUP_URL } from "@/lib/signup-url";
import { handleTabListKeys } from "@/lib/tabs";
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

const LINK = `text-sm font-medium text-cobalt underline decoration-cobalt/40 underline-offset-4 transition-colors hover:decoration-cobalt`;

/** Upcoming and past events under two tabs, as a list of dates with their events. */
export default function EventDirectory({
  upcoming,
  past,
}: Record<TabId, EventDay[]>) {
  const [active, setActive] = useState<TabId>("upcoming");
  const days = { upcoming, past }[active];
  const tab = TABS.find((item) => item.id === active) ?? TABS[0];

  return (
    <div>
      <div className="border-b border-line">
        <div
          role="tablist"
          aria-label="Events"
          onKeyDown={handleTabListKeys}
          className="flex gap-6"
        >
          {TABS.map((item) => {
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
                className={`-mb-px border-b-2 pb-2.5 text-[15px] font-medium transition-colors ${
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
                <h2 className="sm:pt-4 lg:pt-5">
                  <span className="block text-[17px] font-semibold text-ink">
                    {day.monthDay}
                  </span>
                  <span className="block text-sm text-ink-soft">
                    {day.weekday}
                  </span>
                </h2>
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
            {active === "upcoming" && (
              <>
                {" "}
                <a
                  href={SIGNUP_URL}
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
