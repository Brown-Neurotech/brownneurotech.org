"use client";

import { useEffect, useRef, useState } from "react";
import { DATA_COLORS, SPEECH_HIGHLIGHT } from "./palette";
import { LOOP_SECONDS, createRandom } from "./simulation";
import { clamp01, smoothstep, type Clock } from "./timeline";

/** Typed one per cycle; keep each to eight words or fewer. */
const SENTENCES = [
  "It's good to hear my voice again.",
  "Can we go outside this afternoon?",
  "Thank you for being here with me.",
  "I want to tell you about my day.",
  "Please turn the music up a little.",
];

const FIRST_WORD_AT = 1.5;
const WORD_INTERVAL = 1.25;
/** Typing pace within a word, and how long each character takes to fade in. */
const CHARACTER_INTERVAL = 0.08;
const CHARACTER_FADE = 0.18;
/** Seconds the caret stays solid after the last keystroke, then its blink period. */
const CARET_HOLD = 0.4;
const CARET_BLINK_PERIOD = 1.05;
/** How long the newest word's waveform takes to settle from teal back to blue. */
const HIGHLIGHT_FADE = 0.6;
const CLEAR_AT = 20;
const CLEAR_DURATION = 1.5;
const WAVE_FADE_IN = 1;

const BARS_PER_LETTER = 4;
const BARS_BETWEEN_WORDS = 3;
const BAR_PITCH = 4;
const BAR_WIDTH = 2;
const WAVE_HEIGHT = 44;
/** Opacity of waveform segments for words not yet decoded. */
const PENDING_OPACITY = 0.18;

/** Bar heights for each word: a rounded envelope with irregular syllable texture. */
function waveform(words: string[]) {
  const random = createRandom(11);
  let x = 0;
  const segments = words.map((word) => {
    const count = word.length * BARS_PER_LETTER;
    const bars = Array.from({ length: count }, (_, index) => {
      const envelope = Math.sin((Math.PI * (index + 0.5)) / count) ** 0.7;
      // Rounded so server and browser, whose Math.sin can differ in the last digit, render identical markup.
      const height =
        Math.round(
          Math.max(2, envelope * (0.35 + 0.65 * random()) * WAVE_HEIGHT) * 100,
        ) / 100;
      return { x: x + index * BAR_PITCH, height };
    });
    x += (count + BARS_BETWEEN_WORDS) * BAR_PITCH;
    return bars;
  });
  return { segments, width: x - BARS_BETWEEN_WORDS * BAR_PITCH };
}

const mix = (color: string, base: string, amount: number) =>
  `color-mix(in srgb, ${color} ${(amount * 100).toFixed(1)}%, ${base})`;

/** Types one sentence per demonstration cycle, moving through `SENTENCES` in turn. */
export default function SpeechOutput({ clock }: { clock: Clock }) {
  const [sentenceIndex, setSentenceIndex] = useState(0);
  const sentence = SENTENCES[sentenceIndex];
  const sentenceRef = useRef<HTMLParagraphElement>(null);
  const waveRef = useRef<SVGSVGElement>(null);
  const caretRef = useRef<HTMLSpanElement>(null);
  const words = sentence.split(" ");
  const wave = waveform(words);

  useEffect(() => {
    const characters = Array.from(
      sentenceRef.current?.children ?? [],
      (word) => Array.from(word.children) as HTMLElement[],
    );
    const segments = Array.from(
      waveRef.current?.children ?? [],
    ) as SVGGElement[];
    const caret = caretRef.current;
    if (!caret) return;

    return clock.subscribe((time) => {
      // The sentence changes between cycles, while the viewport is empty. React then
      // renders the new words and this effect re-reads them.
      const cycle = Math.floor(time / LOOP_SECONDS) % SENTENCES.length;
      if (cycle !== sentenceIndex) {
        setSentenceIndex(cycle);
        return;
      }

      const phase = time % LOOP_SECONDS;
      const clear = 1 - smoothstep((phase - CLEAR_AT) / CLEAR_DURATION);
      // The faint waveform also fades out and back in, so a new sentence's shape never pops in.
      const presence = clear * smoothstep(phase / WAVE_FADE_IN);
      let lastTyped: HTMLElement | null = null;
      let lastTypedAt = 0;

      characters.forEach((wordCharacters, index) => {
        const start = FIRST_WORD_AT + index * WORD_INTERVAL;
        let typed = 0;
        wordCharacters.forEach((character, position) => {
          const shown =
            smoothstep(
              (phase - start - position * CHARACTER_INTERVAL) / CHARACTER_FADE,
            ) * clear;
          character.style.opacity = shown.toFixed(3);
          typed += shown / wordCharacters.length;
          if (shown > 0.5) {
            lastTyped = character;
            lastTypedAt = start + position * CHARACTER_INTERVAL;
          }
        });
        // The newest word's waveform is teal until the next word arrives, then settles to blue.
        const newest =
          Math.min(1, typed * 4) *
          (1 - smoothstep((phase - start - WORD_INTERVAL) / HIGHLIGHT_FADE));

        const segment = segments[index];
        segment.style.fill = mix(SPEECH_HIGHLIGHT, DATA_COLORS.blue, newest);
        segment.style.opacity = (
          (PENDING_OPACITY + (1 - PENDING_OPACITY) * typed * 0.85) *
          presence
        ).toFixed(3);
      });

      // The caret sits after the last typed character, or before the first one.
      const anchor: HTMLElement = lastTyped ?? characters[0][0];
      const left = lastTyped
        ? anchor.offsetLeft + anchor.offsetWidth + 3
        : anchor.offsetLeft - 5;
      caret.style.height = `${anchor.offsetHeight * 0.74}px`;
      caret.style.transform = `translate(${left}px, ${anchor.offsetTop + anchor.offsetHeight * 0.13}px)`;

      // Solid while typing, blinking once the typing pauses.
      const idle = lastTyped ? phase - lastTypedAt - CARET_HOLD : phase;
      const blink =
        idle < 0
          ? 1
          : clamp01(
              0.5 + 2 * Math.cos((2 * Math.PI * idle) / CARET_BLINK_PERIOD),
            );
      caret.style.opacity = (blink * clear).toFixed(3);
    });
  }, [clock, sentenceIndex]);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-5 px-2 text-center">
      <p className="sr-only">Decoded sentence: {sentence}</p>
      <div className="relative">
        <p
          ref={sentenceRef}
          aria-hidden
          className="text-[26px] leading-[1.2] font-medium tracking-[-0.015em] text-ink md:text-[28px]"
        >
          {words.map((word, index) => (
            <span key={index}>
              {Array.from(word, (character, position) => (
                <span key={position} style={{ opacity: 0 }}>
                  {character}
                </span>
              ))}
              {index < words.length - 1 && " "}
            </span>
          ))}
        </p>
        <span
          ref={caretRef}
          aria-hidden
          className="absolute top-0 left-0 w-[2px] bg-ink"
          style={{ opacity: 0 }}
        />
      </div>
      <svg
        ref={waveRef}
        aria-hidden
        viewBox={`0 0 ${wave.width} ${WAVE_HEIGHT}`}
        className="h-9 w-full max-w-sm md:h-10"
        preserveAspectRatio="none"
      >
        {wave.segments.map((word, index) => (
          <g
            key={index}
            style={{ opacity: PENDING_OPACITY, fill: DATA_COLORS.blue }}
          >
            {word.map((bar) => (
              <rect
                key={bar.x}
                x={bar.x}
                y={(WAVE_HEIGHT - bar.height) / 2}
                width={BAR_WIDTH}
                height={bar.height}
              />
            ))}
          </g>
        ))}
      </svg>
    </div>
  );
}
