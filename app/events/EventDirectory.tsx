"use client";

import { useState } from "react";
import { SIGNUP_URL } from "@/lib/signup-url";
import { handleTabListKeys } from "@/lib/tabs";
import EventRow, { type EventListing } from "./EventRow";

const TABS = [
  { id: "upcoming", label: "Upcoming", empty: "No upcoming events right now." },
  { id: "past", label: "Past events", empty: "No past events yet." },
] as const;

type TabId = (typeof TABS)[number]["id"];

const LINK = `text-sm font-medium text-cobalt underline decoration-cobalt/40 underline-offset-4 transition-colors hover:decoration-cobalt`;

/** Upcoming and past events under two tabs, in the order they arrive. */
export default function EventDirectory({
  upcoming,
  past,
}: Record<TabId, EventListing[]>) {
  const [active, setActive] = useState<TabId>("upcoming");
  const events = { upcoming, past }[active];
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
        {events.length > 0 ? (
          <ol className="grid grid-cols-1 gap-4">
            {events.map((event) => (
              <li key={event.id}>
                <EventRow event={event} />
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
