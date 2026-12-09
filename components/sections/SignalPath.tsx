"use client";

import { useReducedMotion } from "motion/react";
import { Fragment, useEffect, useRef, useState } from "react";
import PageContainer from "@/components/layout/PageContainer";
import Reveal from "@/components/motion/Reveal";
import AccentText from "@/components/ui/AccentText";
import { BCI_DEMO, type BciApplicationId } from "@/lib/content";
import ArmOutput from "./signal-path/ArmOutput";
import CursorOutput from "./signal-path/CursorOutput";
import DecoderNetwork from "./signal-path/DecoderNetwork";
import FeatureHeatmap from "./signal-path/FeatureHeatmap";
import { SURFACE } from "./signal-path/palette";
import RecordingTraces from "./signal-path/RecordingTraces";
import SpeechOutput from "./signal-path/SpeechOutput";
import { createClock } from "./signal-path/timeline";

/** Frame shown when motion is reduced: the sentence is decoded, the reply is typed, and the arm is mid-drink. */
const STATIC_TIME = 11;
const OUTPUT_PANEL_ID = "bci-output";
const FIGURE_HEIGHT = "h-[168px] lg:h-[180px] xl:h-[200px]";
const FADE =
  "transition-opacity duration-500 ease-in-out motion-reduce:transition-none";
const LINK_FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt";

function FlowArrow() {
  return (
    <li aria-hidden className={`hidden items-center lg:flex ${FIGURE_HEIGHT}`}>
      <svg viewBox="0 0 20 10" className="w-5 stroke-ink-faint" fill="none">
        <path d="M1 5h17M14 1.5 18 5l-4 3.5" strokeWidth={1.25} />
      </svg>
    </li>
  );
}

export default function SignalPath() {
  const root = useRef<HTMLElement>(null);
  const [clock] = useState(createClock);
  const [application, setApplication] = useState<BciApplicationId>("speech");
  const reducedMotion = useReducedMotion() ?? false;
  const [pausedByVisitor, setPausedByVisitor] = useState<boolean | null>(null);
  const playing = pausedByVisitor === null ? !reducedMotion : !pausedByVisitor;

  useEffect(() => {
    if (reducedMotion) clock.seek(STATIC_TIME);
  }, [clock, reducedMotion]);

  // Runs only while playing, on screen, and in a visible tab.
  useEffect(() => {
    const section = root.current;
    if (!section) return;
    let onScreen = false;
    const update = () =>
      clock.setRunning(playing && onScreen && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    });
    observer.observe(section);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      clock.setRunning(false);
    };
  }, [clock, playing]);

  const { applications, stages } = BCI_DEMO;
  const selectByKey = (event: React.KeyboardEvent, index: number) => {
    const step =
      event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    const next = (index + step + applications.length) % applications.length;
    setApplication(applications[next].id);
    event.currentTarget.parentElement
      ?.querySelectorAll<HTMLElement>("[role=tab]")
      [next]?.focus();
  };

  const outputs: Record<BciApplicationId, React.ReactNode> = {
    speech: <SpeechOutput clock={clock} sentences={BCI_DEMO.sentences} />,
    cursor: <CursorOutput clock={clock} />,
    motor: <ArmOutput clock={clock} />,
  };

  const figures = [
    <RecordingTraces key="record" clock={clock} className={FIGURE_HEIGHT} />,
    <FeatureHeatmap key="process" clock={clock} className={FIGURE_HEIGHT} />,
    <div key="decode" className={FIGURE_HEIGHT}>
      <DecoderNetwork clock={clock} />
    </div>,
  ];

  return (
    <section
      ref={root}
      id="signal-path"
      aria-labelledby="signal-path-heading"
      className="border-y border-rule"
      style={{ backgroundColor: SURFACE }}
    >
      <PageContainer className="py-16 md:py-20 lg:py-24">
        <Reveal y={10}>
          <h2
            id="signal-path-heading"
            className="text-center text-section text-ink"
          >
            {BCI_DEMO.heading}
          </h2>
          <p className="mx-auto mt-5 max-w-[760px] text-center text-lead text-balance text-ink">
            <AccentText segments={BCI_DEMO.intro} />
          </p>
          <div
            role="tablist"
            aria-label="Application"
            className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-3"
          >
            {applications.map((item, index) => {
              const selected = item.id === application;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={OUTPUT_PANEL_ID}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setApplication(item.id)}
                  onKeyDown={(event) => selectByKey(event, index)}
                  className={`border-b-[1.5px] pb-1.5 text-link transition-colors duration-200 motion-reduce:transition-none ${LINK_FOCUS} ${
                    selected
                      ? "border-cobalt text-cobalt"
                      : "border-transparent text-ink-soft hover:text-ink"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </Reveal>

        <Reveal
          as="ol"
          y={10}
          className="mx-auto mt-14 grid max-w-xl gap-y-12 lg:mt-16 lg:max-w-none lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-x-6"
        >
          {stages.map((stage, index) => (
            <Fragment key={stage.title}>
              {index > 0 && <FlowArrow />}
              <li className="grid content-start gap-y-5 text-center">
                {figures[index]}
                <div>
                  <h3 className="text-subheading text-ink">{stage.title}</h3>
                  <p className="mx-auto mt-2 max-w-[26ch] text-body text-balance text-ink-soft">
                    {stage.body}
                  </p>
                </div>
              </li>
            </Fragment>
          ))}
        </Reveal>

        <Reveal y={10} className="mt-14 lg:mt-16">
          <div
            id={OUTPUT_PANEL_ID}
            role="tabpanel"
            aria-label={
              applications.find((item) => item.id === application)?.label
            }
            className="grid h-[460px] rounded-[2px] border border-[#E1E7EE] bg-white sm:h-[340px]"
          >
            {applications.map((item) => (
              <div
                key={item.id}
                aria-hidden={item.id !== application}
                className={`col-start-1 row-start-1 min-h-0 ${FADE} ${item.id === application ? "opacity-100" : "pointer-events-none opacity-0"}`}
              >
                {outputs[item.id]}
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center text-caption text-ink-faint">
            <div className="grid">
              {applications.map((item) => (
                <p
                  key={item.id}
                  aria-hidden={item.id !== application}
                  className={`col-start-1 row-start-1 ${FADE} ${item.id === application ? "opacity-100" : "opacity-0"}`}
                >
                  {item.caption}
                </p>
              ))}
            </div>
            <div className="flex items-center gap-4">
              <span>{BCI_DEMO.caption}</span>
              <button
                type="button"
                onClick={() => setPausedByVisitor(playing)}
                aria-label={
                  playing ? "Pause demonstration" : "Play demonstration"
                }
                className={`-m-1.5 p-1.5 text-cobalt transition-colors duration-200 hover:text-ink motion-reduce:transition-none ${LINK_FOCUS}`}
              >
                <svg aria-hidden viewBox="0 0 12 12" className="size-3 fill-current">
                  {playing ? (
                    <path d="M2.5 1.5h2.25v9H2.5zM7.25 1.5H9.5v9H7.25z" />
                  ) : (
                    <path d="M3 1.25v9.5L10.5 6z" />
                  )}
                </svg>
              </button>
            </div>
          </div>
        </Reveal>
      </PageContainer>
    </section>
  );
}
