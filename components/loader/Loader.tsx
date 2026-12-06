"use client";

import { useRef, useState } from "react";
import { finishBoot, hasBootHolds, onBootChange } from "@/lib/boot";
import { BOOT_FLAG } from "@/lib/boot-flag";
import { REDUCED_MOTION, gsap, useGSAP } from "@/lib/gsap";

const GRID = 10;
const CHANNELS = GRID * GRID;
const CELLS = Array.from({ length: CHANNELS }, (_, i) => i);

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
        if (counter.current) counter.current.textContent = String(online).padStart(3, "0");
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
        .to(progress, { online: 84, duration: 1.15, ease: "power2.inOut", onUpdate: paint })
        .addPause("+=0", () => {
          if (!hasBootHolds()) return resume();
          unsubscribe = onBootChange(() => {
            if (!hasBootHolds()) resume();
          });
          fallback = gsap.delayedCall(MAX_WAIT, resume);
        })
        .to(progress, { online: CHANNELS, duration: 0.4, ease: "power1.in", onUpdate: paint })
        .to(cells, {
          scale: 0.35,
          duration: 0.5,
          ease: "power3.inOut",
          stagger: { each: 0.004, from: "center", grid: [GRID, GRID] },
        })
        .to("[data-loader-meta]", { autoAlpha: 0, duration: 0.3 }, "<")
        .to(panel, { yPercent: -100, duration: 0.9, ease: "power4.inOut" }, "-=0.15")
        // Entrance animations start while the curtain is still lifting.
        .add(finishBoot, "-=0.6")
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
      className="boot-loader fixed inset-0 z-[100] flex flex-col justify-between bg-paper p-6 will-change-transform md:p-10"
    >
      <div
        data-loader-meta
        className="flex justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-ink-faint"
      >
        <span>Brown Neurotech</span>
        <span>Bringing channels online</span>
      </div>

      <div
        aria-hidden
        className="mx-auto grid w-fit grid-cols-10 gap-[7px] md:gap-[9px]"
      >
        {CELLS.map((cell) => (
          <span
            key={cell}
            data-cell
            className="size-[9px] bg-[#DEEBFA] transition-colors duration-300 data-[on]:bg-cobalt md:size-[11px]"
          />
        ))}
      </div>

      <div
        data-loader-meta
        aria-hidden
        className="flex items-end justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-ink-faint"
      >
        <span>10 × 10 microelectrode array</span>
        <span className="text-cobalt">
          Ch <span ref={counter}>000</span> / {CHANNELS}
        </span>
      </div>
    </div>
  );
}
