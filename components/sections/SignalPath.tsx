"use client";

import { useReducedMotion } from "motion/react";
import { Fragment, useEffect, useRef, useState } from "react";
import Reveal from "@/components/motion/Reveal";
import AccentText from "@/components/ui/AccentText";
import { Card } from "@/components/ui/Card";
import SectionHeading, { SECTION_BODY } from "@/components/ui/SectionHeading";
import { BCI_DEMO, type BciApplicationId } from "@/lib/content";
import ArmOutput from "./signal-path/ArmOutput";
import CursorOutput from "./signal-path/CursorOutput";
import DecoderNetwork from "./signal-path/DecoderNetwork";
import FeatureHeatmap from "./signal-path/FeatureHeatmap";
import { SURFACE } from "./signal-path/palette";
import RecordingTraces from "./signal-path/RecordingTraces";
import SpeechOutput from "./signal-path/SpeechOutput";
import { createClock, type Clock } from "./signal-path/timeline";

/** Frame shown when motion is reduced: the decoded sentence is complete. */
const STATIC_TIME = 11;
const OUTPUT_PANEL_ID = "bci-output";
/** The three pipeline figures share one size. */
const FIGURE_HEIGHT = "h-40 lg:h-44";
const FIGURE = `overflow-hidden rounded-md ${FIGURE_HEIGHT}`;
const FADE =
  "transition-opacity duration-500 ease-in-out motion-reduce:transition-none";
const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt";
const PANEL_TEXT = "text-[15px] leading-snug text-ink-soft";

const OUTPUTS: Record<BciApplicationId, (clock: Clock) => React.ReactNode> = {
  speech: (clock) => (
    <SpeechOutput clock={clock} sentences={BCI_DEMO.sentences} />
  ),
  cursor: (clock) => <CursorOutput clock={clock} />,
  motor: (clock) => <ArmOutput clock={clock} />,
};

/** Arrow between pipeline stages: pointing right beside them, down when stacked. */
function FlowArrow() {
  return (
    <li aria-hidden className="flex items-center justify-center lg:h-44">
      <svg
        viewBox="0 0 20 10"
        className="w-5 rotate-90 stroke-ink-faint lg:rotate-0"
        fill="none"
      >
        <path d="M1 5h17M14 1.5 18 5l-4 3.5" strokeWidth={1.5} />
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

  const figures = [
    <RecordingTraces key="record" clock={clock} className={FIGURE_HEIGHT} />,
    <FeatureHeatmap key="process" clock={clock} className={FIGURE_HEIGHT} />,
    <div key="decode" className="h-full px-6 py-4">
      <DecoderNetwork clock={clock} />
    </div>,
  ];

  return (
    <section
      ref={root}
      id="signal-path"
      aria-labelledby="signal-path-heading"
      className="relative"
    >
      <Reveal y={10}>
        <Card>
          <div className="mx-auto max-w-[700px] text-center">
            <SectionHeading id="signal-path-heading" title={BCI_DEMO.heading} />
            <p className={`mt-3 ${SECTION_BODY}`}>
              <AccentText segments={BCI_DEMO.intro} />
            </p>
          </div>

          <ol className="mt-8 grid gap-y-3 lg:grid-cols-[minmax(0,1fr)_2.5rem_minmax(0,1fr)_2.5rem_minmax(0,1fr)] lg:items-start">
            {stages.map((stage, index) => (
              <Fragment key={stage.title}>
                {index > 0 && <FlowArrow />}
                <li className="text-center">
                  <div className={FIGURE} style={{ backgroundColor: SURFACE }}>
                    {figures[index]}
                  </div>
                  <h3 className="mt-3 text-[15px] font-semibold text-ink">
                    {stage.title}
                  </h3>
                  <p className={`mt-1 ${PANEL_TEXT}`}>{stage.body}</p>
                </li>
              </Fragment>
            ))}
          </ol>

          <div className="mx-auto mt-10 max-w-3xl">
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
              <div
                role="tablist"
                aria-label="Application"
                className="flex flex-wrap justify-center gap-1"
              >
                {applications.map((item, index) => {
                  const selected = item.id === application;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      id={`bci-tab-${item.id}`}
                      aria-selected={selected}
                      aria-controls={OUTPUT_PANEL_ID}
                      tabIndex={selected ? 0 : -1}
                      onClick={() => setApplication(item.id)}
                      onKeyDown={(event) => selectByKey(event, index)}
                      className={`h-8 rounded-md px-3 text-sm font-medium transition-colors duration-200 motion-reduce:transition-none ${FOCUS} ${
                        selected
                          ? "bg-cobalt text-white"
                          : "text-ink-soft hover:bg-mist hover:text-ink"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center gap-2 text-caption text-ink-faint">
                <span>{BCI_DEMO.caption}</span>
                <button
                  type="button"
                  onClick={() => setPausedByVisitor(playing)}
                  aria-label={
                    playing ? "Pause demonstration" : "Play demonstration"
                  }
                  className={`flex size-8 items-center justify-center rounded-md text-cobalt transition-colors duration-200 hover:bg-mist motion-reduce:transition-none ${FOCUS}`}
                >
                  <svg
                    aria-hidden
                    viewBox="0 0 12 12"
                    className="size-3 fill-current"
                  >
                    {playing ? (
                      <path d="M2.5 1.5h2.25v9H2.5zM7.25 1.5H9.5v9H7.25z" />
                    ) : (
                      <path d="M3 1.25v9.5L10.5 6z" />
                    )}
                  </svg>
                </button>
              </div>
            </div>

            <div
              id={OUTPUT_PANEL_ID}
              role="tabpanel"
              aria-labelledby={`bci-tab-${application}`}
              className="relative mt-4 h-[220px] overflow-hidden rounded-md"
              style={{ backgroundColor: SURFACE }}
            >
              {applications.map((item) => (
                <div
                  key={item.id}
                  aria-hidden={item.id !== application}
                  inert={item.id !== application}
                  className={`absolute inset-0 flex items-center justify-center p-4 ${FADE} ${
                    item.id === application ? "opacity-100" : "opacity-0"
                  }`}
                >
                  {OUTPUTS[item.id](clock)}
                </div>
              ))}
            </div>

            <div className={`mt-3 grid text-center ${PANEL_TEXT}`}>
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
          </div>
        </Card>
      </Reveal>
    </section>
  );
}
