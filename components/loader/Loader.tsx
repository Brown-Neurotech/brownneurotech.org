"use client";

import { useRef, useState } from "react";
import { finishBoot, hasBootHolds, onBootChange } from "@/lib/boot";
import { BOOT_FLAG } from "@/lib/boot-flag";
import { EASE_IN_OUT, REDUCED_MOTION, gsap, useGSAP } from "@/lib/gsap";

const GRID = 10;
const CHANNELS = GRID * GRID;
const CELLS = Array.from({ length: CHANNELS }, (_, i) => i);

/** Seconds between successive channels coming online. */
const STAGGER = 0.015;
/** Channel count at which the loader waits for held content. */
const HOLD_AT = 84;
/** Matches the dot's color transition, so every dot has settled before the lift. */
const ACTIVATION = 0.42;
/** Longest the loader waits for held content before lifting anyway. */
const MAX_WAIT = 6;

function shouldSkip() {
  try {
    return (
      sessionStorage.getItem(BOOT_FLAG) !== null || window.matchMedia(REDUCED_MOTION).matches
    );
  } catch {
    return false;
  }
}

function shuffled(count: number) {
  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

/**
 * First-visit loading screen: a 10×10 electrode grid whose channels come online
 * while the page's heavy content loads, then lifts like a curtain.
 */
export default function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const [done, setDone] = useState(false);

  useGSAP(
    () => {
      const panel = root.current;
      if (!panel) return;

      if (shouldSkip()) {
        finishBoot();
        setDone(true);
        return;
      }

      const cells = gsap.utils.toArray<HTMLElement>("[data-cell]", panel);
      const order = shuffled(CHANNELS);
      const progress = { online: 0 };
      let shown = 0;

      const paint = () => {
        const online = Math.round(progress.online);
        for (; shown < online; shown++) cells[order[shown]].dataset.on = "";
        if (counter.current) counter.current.textContent = String(online);
      };

      const timeline = gsap.timeline();
      let unsubscribe = () => {};
      let fallback: gsap.core.Tween | null = null;

      const resume = () => {
        unsubscribe();
        fallback?.kill();
        timeline.play();
      };

      timeline
        .to(progress, { online: HOLD_AT, duration: HOLD_AT * STAGGER, ease: "none", onUpdate: paint })
        .addPause("+=0", () => {
          if (!hasBootHolds()) return resume();
          unsubscribe = onBootChange(() => {
            if (!hasBootHolds()) resume();
          });
          fallback = gsap.delayedCall(MAX_WAIT, resume);
        })
        .to(progress, {
          online: CHANNELS,
          duration: (CHANNELS - HOLD_AT) * STAGGER,
          ease: "none",
          onUpdate: paint,
        })
        .to("[data-loader-meta]", { autoAlpha: 0, duration: 0.3 }, `+=${ACTIVATION}`)
        .to(panel, { yPercent: -100, duration: 0.75, ease: EASE_IN_OUT })
        // Entrance animations start while the curtain is still lifting.
        .add(finishBoot, "-=0.5")
        .add(() => setDone(true));

      return () => {
        unsubscribe();
        fallback?.kill();
      };
    },
    { scope: root },
  );

  if (done) return null;

  return (
    <div
      ref={root}
      role="status"
      aria-label="Loading Brown Neurotech"
      className="boot-loader fixed inset-0 z-[100] flex flex-col items-center justify-center bg-paper will-change-transform"
    >
      <div aria-hidden className="grid grid-cols-10 gap-[11px] md:gap-[13px]">
        {CELLS.map((cell) => (
          <span
            key={cell}
            data-cell
            className="size-[10px] rounded-full bg-rule transition-colors duration-[420ms] ease-in-out data-[on]:animate-electrode-on data-[on]:bg-cobalt md:size-[12px]"
          />
        ))}
      </div>

      <div data-loader-meta aria-hidden className="mt-[28px] text-center font-sans">
        <p className="text-[28px] font-medium leading-none text-cobalt">
          <span ref={counter} className="inline-block w-[3ch] text-right tabular-nums">
            0
          </span>
          <span className="ml-1.5 text-base text-ink-faint">/ {CHANNELS}</span>
        </p>
        <p className="mt-2 text-[13px] text-ink-faint">Bringing channels online</p>
      </div>
    </div>
  );
}
