"use client";

import { useRef } from "react";
import { useBootReady } from "@/lib/boot";
import { EASE_OUT, MOTION_OK, gsap, useGSAP } from "@/lib/gsap";

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "ul" | "ol" | "section" | "li";
  /** Animate each direct child in turn instead of the wrapper as one block. */
  stagger?: number;
  delay?: number;
  /** Distance travelled, in px. */
  y?: number;
  /** Wait for the loading screen. Use for content visible on first paint. */
  afterBoot?: boolean;
};

/**
 * Fades content up when it scrolls into view. Markup renders in its final state;
 * the hidden starting point is applied only when motion is allowed.
 */
export default function Reveal({
  children,
  className,
  as: Component = "div",
  stagger,
  delay = 0,
  y = 24,
  afterBoot = false,
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const booted = useBootReady();
  const armed = !afterBoot || booted;

  useGSAP(
    () => {
      const element = ref.current;
      if (!element || !armed) return;

      const media = gsap.matchMedia();
      media.add(MOTION_OK, () => {
        const targets = stagger ? Array.from(element.children) : element;
        if (stagger) gsap.set(element, { opacity: 1 });

        gsap.fromTo(
          targets,
          { autoAlpha: 0, y },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.9,
            ease: EASE_OUT,
            delay,
            stagger,
            scrollTrigger: { trigger: element, start: "top 88%", once: true },
          },
        );
      });
    },
    { dependencies: [armed], scope: ref },
  );

  return (
    // @ts-expect-error -- one ref type for a small set of block-level tags
    <Component ref={ref} className={className} data-reveal="">
      {children}
    </Component>
  );
}
