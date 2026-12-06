"use client";

import dynamic from "next/dynamic";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import PageContainer from "@/components/layout/PageContainer";
import Reveal from "@/components/motion/Reveal";
import SplitHeading from "@/components/motion/SplitHeading";
import { BackgroundRippleEffect } from "@/components/ui/BackgroundRippleEffect";
import ButtonLink from "@/components/ui/ButtonLink";
import { holdBoot } from "@/lib/boot";
import HeroFacts from "./HeroFacts";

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

      <div className="relative lg:min-h-[calc(100svh-84px-85px)]">
        <div className="h-[400px] md:h-[520px] lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[57%]">
          <ArrayScene onReady={() => release.current?.()} />
        </div>

        <PageContainer className="pointer-events-none relative flex flex-col justify-end pb-14 lg:min-h-[calc(100svh-84px-85px)] lg:pb-16">
          <div ref={copyRef} className="pointer-events-auto w-fit max-w-xl">
            <SplitHeading
              as="h1"
              afterBoot
              className="font-display text-[64px] leading-[0.92] tracking-[-0.06em] text-ink md:text-8xl xl:text-[104px] 2xl:text-[128px]"
            >
              Brown
              <br />
              Neurotech.
            </SplitHeading>

            <Reveal afterBoot delay={0.3}>
              <p className="mt-7 max-w-md text-lg leading-relaxed text-ink-soft md:text-xl">
                Students at Brown building brain-computer interfaces, from the first
                recorded signal to a working decoder.
              </p>
            </Reveal>

            <Reveal afterBoot delay={0.42} className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5">
              <ButtonLink href="/join">Join the interest list</ButtonLink>
              <ButtonLink href="/programs" variant="text">
                See what we run
              </ButtonLink>
            </Reveal>
          </div>
        </PageContainer>
      </div>

      <HeroFacts />
    </section>
  );
}
