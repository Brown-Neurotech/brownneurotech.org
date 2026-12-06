"use client";

import { useSyncExternalStore } from "react";
import { BOOT_FLAG } from "./boot-flag";

/**
 * Coordinates the loading screen with whatever it is waiting for.
 *
 * Heavy client-only content calls `holdBoot()` when it mounts and the returned
 * release function once it can be shown. The loader finishes when every hold is
 * released, then `finishBoot()` lets entrance animations start.
 */


let ready = false;
let holds = 0;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function holdBoot() {
  let released = false;
  holds += 1;
  notify();
  return () => {
    if (released) return;
    released = true;
    holds -= 1;
    notify();
  };
}

export function hasBootHolds() {
  return holds > 0;
}

export function onBootChange(listener: () => void) {
  return subscribe(listener);
}

export function finishBoot() {
  if (ready) return;
  ready = true;
  try {
    sessionStorage.setItem(BOOT_FLAG, "1");
  } catch {
    // Storage can be unavailable (private mode); the loader just plays again.
  }
  notify();
}

/** True once the loading screen is gone and entrance animations may play. */
export function useBootReady() {
  return useSyncExternalStore(
    subscribe,
    () => ready,
    () => false,
  );
}
