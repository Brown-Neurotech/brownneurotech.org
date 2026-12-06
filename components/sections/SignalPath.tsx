"use client";

import { useRef, useState } from "react";
import { buildFigureTimeline } from "@/components/figures/animations";
import { SIGNAL_FIGURES } from "@/components/figures";
import PageContainer from "@/components/layout/PageContainer";
import FigureLabel from "@/components/ui/FigureLabel";
import SectionHeader from "@/components/ui/SectionHeader";
import { SIGNAL_STEPS } from "@/lib/content";
import { REDUCED_MOTION, ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";

const DESKTOP = "(min-width: 1024px)";

const number = (index: number) => String(index + 1).padStart(2, "0");

/**
 * The four stages of a brain-computer interface. On desktop the copy scrolls past
 * a sticky figure that redraws itself for each stage; on mobile every stage
 * carries its own static figure.
 */
export default function SignalPath() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const media = gsap.matchMedia();

      media.add({ desktop: DESKTOP, reduced: REDUCED_MOTION }, (context) => {
        const { desktop, reduced } = context.conditions as Record<string, boolean>;
        if (!desktop) return;

        const steps = gsap.utils.toArray<HTMLElement>("[data-step]");
        const panels = gsap.utils.toArray<HTMLElement>("[data-panel]");
        const cleanups: (() => void)[] = [];

        let shown = -1;
        const show = (index: number) => {
          if (index === shown) return;
          shown = index;
          setActive(index);
          gsap.to(panels, {
            autoAlpha: (i) => (i === index ? 1 : 0),
            duration: reduced ? 0 : 0.35,
            overwrite: true,
          });
        };

        // Re-read every range on any change instead of trusting the order in which
        // callbacks fire, so jumping (anchor links, dragging the scrollbar) cannot
        // leave the figure and the copy out of step. Past the last step it holds.
        const ranges: ScrollTrigger[] = [];
        const sync = () => {
          const index = ranges.findIndex((range) => range.isActive);
          if (index >= 0) show(index);
        };

        steps.forEach((step, index) => {
          ranges.push(
            ScrollTrigger.create({
              trigger: step,
              start: "top 55%",
              end: "bottom 55%",
              onToggle: sync,
              onRefresh: sync,
            }),
          );

          if (reduced) return;
          const timeline = gsap.timeline({
            // Starts as the figure swaps in, so the whole run is seen.
            scrollTrigger: { trigger: step, start: "top 55%", end: "top 8%", scrub: 0.5 },
          });
          cleanups.push(buildFigureTimeline(SIGNAL_STEPS[index].id, panels[index], timeline));
        });

        return () => cleanups.forEach((cleanup) => cleanup());
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="signal-path" className="border-y border-rule bg-mist">
      <PageContainer className="py-20 lg:pt-28 lg:pb-16">
        <SectionHeader
          eyebrow="02 / Signal path"
          title="From a neuron firing to a hand moving."
          lede="Every brain-computer interface runs the same four steps. Our project teams build all of them."
        />

        <div className="mt-12 lg:mt-4 lg:grid lg:grid-cols-12 lg:gap-x-12">
          <ol className="lg:col-span-5">
            {SIGNAL_STEPS.map((step, index) => {
              const Figure = SIGNAL_FIGURES[step.id];
              return (
                <li
                  key={step.id}
                  data-step
                  data-active={active === index ? "" : undefined}
                  className="border-t border-rule py-12 transition-opacity duration-500 first:border-t-0 lg:flex lg:min-h-[78vh] lg:flex-col lg:justify-center lg:border-t-0 lg:py-0 lg:opacity-30 lg:data-[active]:opacity-100 motion-reduce:transition-none"
                >
                  <FigureLabel className="text-cobalt">Step {number(index)}</FigureLabel>
                  <h3 className="mt-4 font-display text-5xl tracking-[-0.055em] text-ink md:text-7xl">
                    {step.title}
                  </h3>
                  <p className="mt-5 max-w-md text-base leading-relaxed text-ink md:text-lg">
                    {step.body}
                  </p>
                  <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink-soft md:text-base">
                    {step.detail}
                  </p>
                  <ul className="mt-6 max-w-md border-t border-rule">
                    {step.points.map((point) => (
                      <li
                        key={point}
                        className="flex gap-3 border-b border-rule py-2.5 font-mono text-[11px] uppercase leading-relaxed tracking-[0.1em] text-ink-soft"
                      >
                        <span aria-hidden className="text-cobalt">
                          +
                        </span>
                        {point}
                      </li>
                    ))}
                  </ul>

                  <figure className="mt-10 border border-rule bg-paper p-4 lg:hidden">
                    <Figure />
                    <FigureLabel as="figcaption" className="mt-3 text-ink-faint">
                      Fig. 02.{index + 1} · {step.note}
                    </FigureLabel>
                  </figure>
                </li>
              );
            })}
          </ol>

          <div className="hidden lg:col-span-7 lg:block">
            <div className="sticky top-[max(96px,calc(50vh-270px))] border border-rule bg-paper">
              <div className="flex items-center justify-between border-b border-rule px-6 py-4">
                <FigureLabel>
                  Fig. 02.{active + 1} · {SIGNAL_STEPS[active].note}
                </FigureLabel>
                <ol aria-hidden className="flex gap-1.5">
                  {SIGNAL_STEPS.map((step, index) => (
                    <li
                      key={step.id}
                      className={`h-[3px] w-7 transition-colors duration-300 ${
                        index <= active ? "bg-cobalt" : "bg-rule"
                      }`}
                    />
                  ))}
                </ol>
              </div>

              <div className="relative h-[min(52vh,440px)]">
                {SIGNAL_STEPS.map((step, index) => {
                  const Figure = SIGNAL_FIGURES[step.id];
                  return (
                    <div
                      key={step.id}
                      data-panel
                      aria-hidden={active !== index}
                      className={`absolute inset-0 flex items-center justify-center p-6 ${
                        index === 0 ? "" : "invisible opacity-0"
                      }`}
                    >
                      <div className="aspect-[7/5] h-full max-w-full">
                        <Figure />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </PageContainer>
    </section>
  );
}
