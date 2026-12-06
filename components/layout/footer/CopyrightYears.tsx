"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** "2026" in the founding year, "2026–2028" after. Resolved on the client so the page stays static. */
export default function CopyrightYears({ since }: { since: number }) {
  const current = useSyncExternalStore(
    subscribe,
    () => new Date().getFullYear(),
    () => since,
  );

  return <>{current > since ? `${since}–${current}` : since}</>;
}
