"use client";

import { useId, type ReactNode } from "react";
import { handleTabListKeys } from "@/lib/tabs";

type Props<T extends string> = {
  label: string;
  tabs: readonly { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  note?: ReactNode;
  children: ReactNode;
};

export default function DirectoryTabs<T extends string>({
  label,
  tabs,
  value,
  onChange,
  note,
  children,
}: Props<T>) {
  const id = useId();
  return (
    <>
      <div className="flex items-center justify-between gap-3 border-b border-rule">
        <div
          role="tablist"
          aria-label={label}
          onKeyDown={handleTabListKeys}
          className="flex gap-6 sm:gap-8"
        >
          {tabs.map((tab) => {
            const active = tab.id === value;
            return (
              <button
                key={tab.id}
                type="button"
                id={`${id}-${tab.id}`}
                role="tab"
                aria-selected={active}
                aria-controls={`${id}-panel`}
                tabIndex={active ? 0 : -1}
                onClick={() => {
                  if (!active) onChange(tab.id);
                }}
                className={`-mb-px min-h-12 cursor-pointer border-b-2 pb-2 text-base font-semibold tracking-tight transition-colors sm:text-lg ${active ? "border-cobalt text-cobalt" : "border-transparent text-ink-soft hover:text-cobalt"}`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        {note}
      </div>
      <div
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-${value}`}
        tabIndex={0}
        className="mt-6 md:mt-8"
      >
        {children}
      </div>
    </>
  );
}
