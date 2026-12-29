"use client";

import { useReducedMotion } from "@/lib/motion";
import { useEffect, useRef, useState } from "react";
import { handleTabListKeys } from "@/lib/tabs";
import ArrayViewer from "../scene/ArrayViewer";
import ArmOutput from "./ArmOutput";
import CursorOutput from "./CursorOutput";
import DecoderNetwork from "./DecoderNetwork";
import FeatureHeatmap from "./FeatureHeatmap";
import { SURFACE } from "./palette";
import RecordingTraces from "./RecordingTraces";
import SpeechOutput from "./SpeechOutput";
import { createClock, type Clock } from "./timeline";

/** Frame shown when motion is reduced: the decoded sentence is complete. */
const STATIC_TIME = 11;
const OUTPUT_PANEL_ID = "bci-output";
/** The three pipeline figures share one size. */
const FIGURE_HEIGHT = "h-40 lg:h-44";
const FIGURE = `overflow-hidden rounded-xl border border-rule ${FIGURE_HEIGHT}`;
const FADE = "transition-opacity duration-500 ease-in-out";
const PANEL_TEXT = "text-base leading-normal text-ink-soft";

const STAGES = [
  { title: "Record", body: "Capture electrical activity from the brain." },
  {
    title: "Process",
    body: "Find patterns in the signals.",
  },
  { title: "Decode", body: "Estimate the user's intended actions." },
];

type ApplicationId = "speech" | "cursor" | "motor";

const APPLICATIONS: {
  id: ApplicationId;
  label: string;
  caption: string;
  Output: React.ComponentType<{ clock: Clock }>;
}[] = [
  {
    id: "speech",
    label: "Speech decoding",
    caption: "Attempted speech is translated into words and sentences.",
    Output: SpeechOutput,
  },
  {
    id: "cursor",
    label: "Cursor control",
    caption: "Decoded movement intentions guide a computer cursor.",
    Output: CursorOutput,
  },
  {
    id: "motor",
    label: "Motor control",
    caption: "Decoded motor intentions control a robotic arm.",
    Output: ArmOutput,
  },
];

/** Points right between stages side by side, and down when they are stacked. */
function FlowArrow() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 10"
      className="mx-auto mb-3 w-5 rotate-90 stroke-ink-faint lg:absolute lg:top-22 lg:-left-5 lg:m-0 lg:-translate-1/2 lg:rotate-0"
      fill="none"
    >
      <path d="M1 5h17M14 1.5 18 5l-4 3.5" strokeWidth={1.5} />
    </svg>
  );
}

export default function SignalPath() {
  const root = useRef<HTMLDivElement>(null);
  const [clock] = useState(createClock);
  const [application, setApplication] = useState<ApplicationId>("speech");
  const reducedMotion = useReducedMotion();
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

  const figures = [
    <RecordingTraces key="record" clock={clock} className={FIGURE_HEIGHT} />,
    <FeatureHeatmap key="process" clock={clock} className={FIGURE_HEIGHT} />,
    <div key="decode" className="h-full px-6 py-4">
      <DecoderNetwork clock={clock} />
    </div>,
  ];

  return (
    <div ref={root} className="pb-stage">
      <ol className="grid gap-y-3 lg:grid-cols-3 lg:gap-x-10">
        {STAGES.map((stage, index) => (
          <li key={stage.title} className="relative text-center">
            {index > 0 && <FlowArrow />}
            <div className={FIGURE} style={{ backgroundColor: SURFACE }}>
              {figures[index]}
            </div>
            <h3 className="mt-4 text-xl font-semibold tracking-tight text-ink">
              {stage.title}
            </h3>
            <p className={`mt-1 ${PANEL_TEXT}`}>{stage.body}</p>
            {index === 0 && <ArrayViewer />}
          </li>
        ))}
      </ol>

      <div className="mx-auto mt-9 max-w-3xl border-t border-rule pt-8">
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
          <div
            role="tablist"
            aria-label="Application"
            onKeyDown={handleTabListKeys}
            className="flex w-full justify-center gap-2 min-[450px]:w-auto min-[450px]:gap-4"
          >
            {APPLICATIONS.map((item) => {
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
                  className={`min-h-11 cursor-pointer border-b-2 px-1 text-sm leading-tight font-semibold transition-colors sm:text-base ${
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
          <div className="flex items-center gap-2 text-caption text-ink-faint">
            <span>Simulation</span>
            <button
              type="button"
              onClick={() => setPausedByVisitor(playing)}
              aria-label={
                playing ? "Pause demonstration" : "Play demonstration"
              }
              className="grid size-10 cursor-pointer place-items-center rounded-md text-cobalt transition-colors hover:bg-periwinkle"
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
          tabIndex={0}
          aria-labelledby={`bci-tab-${application}`}
          className="relative mt-4 h-[220px] overflow-hidden rounded-xl border border-rule"
          style={{ backgroundColor: SURFACE }}
        >
          {APPLICATIONS.map((item) => (
            <div
              key={item.id}
              inert={item.id !== application}
              className={`absolute inset-0 flex items-center justify-center p-4 ${FADE} ${
                item.id === application ? "opacity-100" : "opacity-0"
              }`}
            >
              <item.Output clock={clock} />
            </div>
          ))}
        </div>

        <div className={`mt-3 grid text-center ${PANEL_TEXT}`}>
          {APPLICATIONS.map((item) => (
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
    </div>
  );
}
