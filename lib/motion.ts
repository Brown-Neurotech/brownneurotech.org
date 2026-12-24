"use client";

import { useSyncExternalStore } from "react";
import { REDUCED_MOTION } from "./gsap";

function subscribeToPreference(listener: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

export function useReducedMotion() {
  return useSyncExternalStore(
    subscribeToPreference,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
}
