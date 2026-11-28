"use client";

import dynamic from "next/dynamic";
import { MotionConfig, motion, useReducedMotion } from "motion/react";
import { useRef } from "react";
import PageContainer from "@/components/layout/PageContainer";
import { BackgroundRippleEffect } from "@/components/ui/BackgroundRippleEffect";

const ArrayScene = dynamic(() => import("@/components/threejs/ArrayScene"), {
  ssr: false,
});

function SoftGlow() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0"
      style={{
        background:
          "radial-gradient(ellipse at 50% 35%, #C7DFF750, transparent 55%)",
      }}
    />
  );
}

export default function Hero() {
  const reducedMotion = useReducedMotion() ?? false;
  const copyRef = useRef<HTMLDivElement>(null);

  return (
    <MotionConfig reducedMotion="user">
      <section className="relative overflow-hidden bg-[#FCFDFF]">
        <BackgroundRippleEffect
          cellSize={40}
          quietZoneRef={copyRef}
          reducedMotion={reducedMotion}
        />
        <SoftGlow />

        <ArrayScene />

        <PageContainer className="relative pb-20">
          <motion.div
            ref={copyRef}
            className="w-fit"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <h1 className="text-5xl font-medium tracking-[-0.065em] text-[#15191F] md:text-8xl">
              Brown Neurotech.
            </h1>

            <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
              <p className="max-w-lg text-base leading-relaxed text-slate-600">
                Exploring the intersection of neuroscience, engineering, and computer science
                through hands-on projects and collaborative learning.
              </p>
            </div>
          </motion.div>
        </PageContainer>
      </section>
    </MotionConfig>
  );
}
