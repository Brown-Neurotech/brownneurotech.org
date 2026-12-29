"use client";

import { useEffect, useRef, useState } from "react";
import PageContainer from "@/components/PageContainer";
import SectionHeading from "@/components/SectionHeading";
import SpeechExample from "./SpeechExample";
import SignalPath from "./signal-path/SignalPath";
import "./speech.css";

export default function Demo({ study }: { study?: string }) {
  const [open, setOpen] = useState(false);
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    if (open) section.current?.scrollIntoView({ block: "start" });
  }, [open]);

  return (
    <section
      ref={section}
      id="signal-path"
      aria-labelledby="signal-path-heading"
    >
      <PageContainer>
        <div
          className={
            open
              ? "flex flex-wrap items-center justify-between gap-4 py-8"
              : "speech-intro"
          }
        >
          <div>
            <SectionHeading
              id="signal-path-heading"
              title="How does a BCI work?"
            />
            {!open && (
              <p className="mt-5 text-body text-pretty text-ink-soft">
                Take speech, for example. When someone tries to speak,
                electrodes record their brain activity. A decoder predicts
                speech sounds, and a language model pieces them into words.
              </p>
            )}
          </div>
          {!open && <SpeechExample />}
          <div className="speech-actions">
            <button
              aria-expanded={open}
              aria-controls="simulation"
              onClick={() => setOpen(!open)}
              className="min-h-11 cursor-pointer font-semibold text-cobalt underline decoration-cobalt/35 underline-offset-4 transition-colors hover:decoration-cobalt"
            >
              {open ? "Close simulation" : "Try the simulation"}
            </button>
            {!open && study && (
              <a
                href={study}
                className="inline-flex min-h-11 items-center font-medium text-ink-soft underline decoration-ink-soft/35 underline-offset-4 hover:decoration-ink-soft"
                aria-label="Read the paper, Willett et al., Nature, 2023"
              >
                read the paper
              </a>
            )}
          </div>
        </div>
        <div id="simulation" hidden={!open}>
          {open && <SignalPath />}
        </div>
      </PageContainer>
    </section>
  );
}
