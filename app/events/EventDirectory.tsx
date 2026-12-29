"use client";

import { useState, type ReactNode } from "react";
import DirectoryTabs from "@/components/DirectoryTabs";
import TextLink from "@/components/TextLink";
import { SIGNUP_URL } from "@/lib/signup-url";

const tabs = [
  { id: "upcoming", label: "Upcoming" },
  { id: "past", label: "Past events" },
] as const;

type Tab = (typeof tabs)[number]["id"];

export default function EventDirectory(events: Record<Tab, ReactNode[]>) {
  const [active, setActive] = useState<Tab>("upcoming");
  if (!events.upcoming.length && !events.past.length) {
    return <TextLink href={SIGNUP_URL}>Get event updates</TextLink>;
  }
  if (!events.past.length)
    return <ol className="grid gap-5">{events.upcoming}</ol>;
  if (!events.upcoming.length)
    return (
      <>
        <h2 className="mb-4 text-subheading">Past events</h2>
        <ol className="grid gap-5">{events.past}</ol>
      </>
    );

  return (
    <DirectoryTabs
      label="Events"
      tabs={tabs}
      value={active}
      onChange={setActive}
    >
      <ol className="grid gap-5">{events[active]}</ol>
    </DirectoryTabs>
  );
}
