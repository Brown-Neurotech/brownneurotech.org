"use client";

import { useState, type ReactNode } from "react";
import DirectoryTabs from "@/components/DirectoryTabs";

const tabs = [
  { id: "papers", label: "Papers" },
  { id: "tools", label: "Tools & datasets" },
] as const;

export default function ResourceTabs({
  papers,
  tools,
}: {
  papers: ReactNode;
  tools: ReactNode;
}) {
  const [section, setSection] = useState<(typeof tabs)[number]["id"]>("papers");
  return (
    <DirectoryTabs
      label="Resources"
      tabs={tabs}
      value={section}
      onChange={setSection}
    >
      {section === "papers" ? papers : tools}
    </DirectoryTabs>
  );
}
