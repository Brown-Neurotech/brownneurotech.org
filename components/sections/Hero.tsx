"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import PageContainer from "@/components/layout/PageContainer";
import Reveal from "@/components/motion/Reveal";
import ButtonLink from "@/components/ui/ButtonLink";
import { holdBoot } from "@/lib/boot";

const ArrayScene = dynamic(() => import("@/components/threejs/ArrayScene"), {
  ssr: false,
});

export default function Hero() {
  // Keep the loading screen up until the 3D model is on screen.
  const release = useRef<(() => void) | null>(null);
  useEffect(() => {
    release.current = holdBoot();
    return () => release.current?.();
  }, []);

  return (
    <section className="relative overflow-hidden">
      <div className="relative pt-16 lg:min-h-svh">
        <div className="h-[400px] md:h-[520px] lg:absolute lg:top-16 lg:bottom-0 lg:right-0 lg:h-auto lg:w-[57%]">
          <ArrayScene onReady={() => release.current?.()} />
        </div>

        <PageContainer className="pointer-events-none relative flex flex-col lg:min-h-[calc(100svh-64px)] lg:justify-center lg:py-24">
          <div
            data-ambient-quiet
            className="pointer-events-auto w-fit max-w-xl"
          >
            <Reveal afterBoot stagger={0.12} y={16}>
              <h1 className="text-[52px] leading-[0.98] normal-case font-semibold tracking-[-0.045em] text-ink md:text-7xl xl:text-[84px]">
                Brown
                <br />
                Neurotech
              </h1>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-ink-soft md:mt-8">
                A student-led community exploring neurotechnology and
                brain-computer interfaces through hands-on projects and
                collaborative learning.
              </p>
              <ButtonLink href="/join" className="mt-8 rounded-sm">
                Join the interest list
              </ButtonLink>
            </Reveal>
          </div>
        </PageContainer>
      </div>
    </section>
  );
}
