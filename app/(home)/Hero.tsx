"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, useEffect, useRef } from "react";
import ButtonLink from "@/components/ButtonLink";
import PageContainer from "@/components/PageContainer";
import Reveal from "@/components/Reveal";
import { holdBoot } from "@/lib/boot";

const ArrayScene = dynamic(() => import("./scene/ArrayScene"), { ssr: false });

type SceneBoundaryProps = {
  onError: () => void;
  children: React.ReactNode;
};

/** Shows a still image when the 3D scene can't load or WebGL is unavailable. */
class SceneBoundary extends Component<SceneBoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="relative h-full">
        <Image
          src="/images/electrode-array.webp"
          alt="Drawing of a 10 by 10 microelectrode array: a square base carrying one hundred slender electrodes with dark blue tips."
          fill
          sizes="(min-width: 1024px) 57vw, 100vw"
          className="object-contain p-8"
        />
      </div>
    );
  }
}

export default function Hero() {
  // Keep the loading screen up until the 3D model is on screen.
  const release = useRef<(() => void) | null>(null);
  useEffect(() => {
    release.current = holdBoot();
    return () => release.current?.();
  }, []);
  const showPage = () => release.current?.();

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden"
    >
      <div className="relative pt-16 lg:min-h-svh">
        <div className="h-[400px] md:h-[520px] lg:absolute lg:top-16 lg:right-0 lg:bottom-0 lg:h-auto lg:w-[57%]">
          <SceneBoundary onError={showPage}>
            <ArrayScene onReady={showPage} />
          </SceneBoundary>
        </div>

        <PageContainer className="pointer-events-none relative flex flex-col lg:min-h-[calc(100svh-64px)] lg:justify-center lg:py-24">
          <div
            data-ambient-quiet
            className="pointer-events-auto w-fit max-w-xl"
          >
            <Reveal afterBoot stagger={0.12} y={16}>
              <h1
                id="hero-heading"
                className="text-[52px] leading-[0.98] font-semibold tracking-[-0.045em] text-ink normal-case md:text-7xl xl:text-[84px]"
              >
                Brown
                <br />
                Neurotech
              </h1>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-ink-soft md:mt-8">
                A student-led community exploring neurotechnology and
                brain-computer interfaces through hands-on projects and
                collaborative learning.
              </p>
              <ButtonLink href="/join" className="mt-8">
                Join the interest list
              </ButtonLink>
            </Reveal>
          </div>
        </PageContainer>
      </div>
    </section>
  );
}
