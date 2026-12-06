"use client";

import { useRef } from "react";
import { useBootReady } from "@/lib/boot";
import { MOTION_OK, SplitText, gsap, useGSAP } from "@/lib/gsap";

type SplitHeadingProps = {
  /** Text, optionally with <br /> for forced line breaks. */
  children: React.ReactNode;
  className?: string;
  as?: "h1" | "h2" | "h3" | "p";
  delay?: number;
  afterBoot?: boolean;
};

/** Heading whose lines rise out of a mask, one after another, when scrolled into view. */
export default function SplitHeading({
  children,
  className,
  as: Component = "h2",
  delay = 0,
  afterBoot = false,
}: SplitHeadingProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  const booted = useBootReady();
  const armed = !afterBoot || booted;

  useGSAP(
    () => {
      const element = ref.current;
      if (!element || !armed) return;

      const media = gsap.matchMedia();
      media.add(MOTION_OK, () => {
        gsap.set(element, { opacity: 1 });

        // autoSplit re-splits when fonts load or the width changes; returning the
        // tween from onSplit lets SplitText carry its progress across re-splits.
        const split = SplitText.create(element, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 105,
              duration: 1.1,
              ease: "power4.out",
              stagger: 0.09,
              delay,
              scrollTrigger: { trigger: element, start: "top 90%", once: true },
            }),
        });

        return () => split.revert();
      });
    },
    { dependencies: [armed], scope: ref },
  );

  return (
    <Component ref={ref} className={className} data-reveal="">
      {children}
    </Component>
  );
}
