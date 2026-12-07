"use client";

import { useState } from "react";

export type EventRow = {
  id: string;
  date: string;
  time?: string;
  title: string;
  url?: string;
  /** Event type and location, e.g. "Reading Group · Brown University". */
  details: string;
};

const TABS = [
  { id: "upcoming", label: "Upcoming Events", empty: "No upcoming events at this time. Check back soon." },
  { id: "past", label: "Past Events", empty: "No past events to display." },
] as const;

type TabId = (typeof TABS)[number]["id"];

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt";

function Row({ event }: { event: EventRow }) {
  return (
    <li className="grid gap-x-10 gap-y-2 border-b border-rule py-7 sm:grid-cols-[11rem_1fr]">
      <div>
        <p className="text-base font-medium text-ink">{event.date}</p>
        {event.time && <p className="mt-0.5 text-caption text-ink-faint">{event.time}</p>}
      </div>
      <div>
        <h3 className="text-subheading text-cobalt">
          {event.url ? (
            <a href={event.url} className={`underline-offset-4 hover:underline ${FOCUS}`}>
              {event.title}
            </a>
          ) : (
            event.title
          )}
        </h3>
        <p className="mt-1 text-caption text-ink-faint">{event.details}</p>
      </div>
    </li>
  );
}

/** Upcoming and past events under two text tabs. */
export default function EventDirectory({ upcoming, past }: Record<TabId, EventRow[]>) {
  const [active, setActive] = useState<TabId>("upcoming");
  const rows = { upcoming, past }[active];
  const tab = TABS.find((item) => item.id === active) ?? TABS[0];

  const selectByKey = (event: React.KeyboardEvent, index: number) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    const next = (index + step + TABS.length) % TABS.length;
    setActive(TABS[next].id);
    event.currentTarget.parentElement?.querySelectorAll<HTMLElement>("[role=tab]")[next]?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label="Events" className="flex gap-x-8">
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
              className={`border-b-[1.5px] pb-1.5 text-link transition-colors duration-200 motion-reduce:transition-none ${FOCUS} ${
                selected ? "border-cobalt text-cobalt" : "border-transparent text-ink-soft hover:text-ink"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div id="events-panel" role="tabpanel" aria-labelledby={`events-tab-${active}`} className="mt-6">
        {rows.length > 0 ? (
          <ul className="border-t border-rule">
            {rows.map((event) => (
              <Row key={event.id} event={event} />
            ))}
          </ul>
        ) : (
          <p className="py-6 text-body text-ink-soft">{tab.empty}</p>
        )}
      </div>
    </div>
  );
}
