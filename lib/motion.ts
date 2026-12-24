"use client";

import { useSyncExternalStore } from "react";
import { REDUCED_MOTION } from "./gsap";

const listeners = new Set<() => void>();
let pausedAt: number | null = null;
let pausedTotal = 0;

/** Milliseconds on a clock that stops while the visitor has paused ambient motion. */
export function ambientNow() {
  return (pausedAt ?? performance.now()) - pausedTotal;
}

export function toggleAmbientMotion() {
  if (pausedAt === null) {
    pausedAt = performance.now();
  } else {
    pausedTotal += performance.now() - pausedAt;
    pausedAt = null;
  }
  listeners.forEach((listener) => listener());
}

function subscribeToPause(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useAmbientPaused() {
  return useSyncExternalStore(
    subscribeToPause,
    () => pausedAt !== null,
    () => false,
  );
}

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
