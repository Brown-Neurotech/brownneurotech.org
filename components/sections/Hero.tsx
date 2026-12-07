"use client";

import dynamic from "next/dynamic";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import PageContainer from "@/components/layout/PageContainer";
import Reveal from "@/components/motion/Reveal";
import { BackgroundRippleEffect } from "@/components/ui/BackgroundRippleEffect";
import ButtonLink from "@/components/ui/ButtonLink";
import { holdBoot } from "@/lib/boot";

const ArrayScene = dynamic(() => import("@/components/threejs/ArrayScene"), {
  ssr: false,
});

export default function Hero() {
  const reducedMotion = useReducedMotion() ?? false;
  const copyRef = useRef<HTMLDivElement>(null);

  // Keep the loading screen up until the 3D model is on screen.
  const release = useRef<(() => void) | null>(null);
  useEffect(() => {
    release.current = holdBoot();
    return () => release.current?.();
  }, []);

  return (
    <section className="relative overflow-hidden bg-paper">
      <BackgroundRippleEffect
        cellSize={40}
        quietZoneRef={copyRef}
        reducedMotion={reducedMotion}
      />

      <div className="relative lg:min-h-[calc(100svh-85px)]">
        <div className="h-[400px] md:h-[520px] lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[57%]">
          <ArrayScene onReady={() => release.current?.()} />
        </div>

        <PageContainer className="pointer-events-none relative flex flex-col pb-20 md:pb-24 lg:min-h-[calc(100svh-85px)] lg:justify-center lg:py-24">
          <div ref={copyRef} className="pointer-events-auto w-fit max-w-xl">
            <Reveal afterBoot stagger={0.12} y={16}>
              <h1 className="font-display text-[64px] leading-[0.92] tracking-[-0.06em] text-ink md:text-8xl xl:text-[104px] 2xl:text-[128px]">
                Brown
                <br />
                Neurotech.
              </h1>
              <p className="mt-8 max-w-md text-lg leading-relaxed text-ink-soft md:mt-10 md:text-xl">
                A student-led community exploring neurotechnology and brain-computer interfaces through hands-on projects and collaborative learning.
              </p>
              <ButtonLink href="/join" className="mt-10">
                Join the interest list
              </ButtonLink>
            </Reveal>
          </div>
        </PageContainer>
      </div>
    </section>
  );
}
