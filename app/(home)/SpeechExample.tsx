"use client";

import { useEffect, useRef, useState } from "react";
import { createRandom } from "./signal-path/simulation";

const words = ["let’s", "get", "coffee", "after", "class."];
const colors = ["#4062bd", "#6762cf", "#9756bd", "#5867c7", "#247ab0"];
const duration = 4600;
const channels = 32;

// Synthetic spikes and scripted words share a timeline. No participant data or live decoder.
function drawRaster(canvas: HTMLCanvasElement) {
  const { clientWidth: width, clientHeight: height } = canvas;
  const context = canvas.getContext("2d");
  if (!context || !width || !height) return;
  const ratio = Math.max(2, window.devicePixelRatio);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  context.scale(ratio, ratio);
  const random = createRandom(150);
  const pitch = height / channels;
  const step = width / words.length;
  const peaks = [0.28, 0.58, 0.39, 0.67, 0.42];
  const lineWidth = width < 430 ? 1 : 1.35;
  for (let row = 0; row < channels; row++) {
    const baseline = 0.026 + 0.032 * random();
    for (let word = 0; word < words.length; word++) {
      const peak =
        peaks[word] +
        0.21 * Math.sin(row * 0.19 + word * 2) +
        0.13 * (random() - 0.5);
      const peak2 = 1 - peak + 0.18 * (random() - 0.5);
      const strength = random() ** 1.2;
      const secondary = random() ** 2;
      for (let x = random() * 2; x < step; x += 1.1) {
        const time = x / step;
        const rate =
          baseline +
          0.46 * strength * Math.exp(-(((time - peak) / 0.145) ** 2)) +
          0.31 * secondary * Math.exp(-(((time - peak2) / 0.11) ** 2));
        if (random() > rate) continue;
        context.fillStyle = colors[word];
        context.globalAlpha = 0.54 + random() * 0.46;
        context.fillRect(
          word * step + x,
          row * pitch + 0.1 * pitch,
          lineWidth,
          0.77 * pitch,
        );
        x += 1;
      }
    }
  }
}

export default function SpeechExample() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(100);
  const start = useRef(0);

  useEffect(() => {
    const chart = canvas.current;
    if (!chart) return;
    const observer = new ResizeObserver(() => drawRaster(chart));
    observer.observe(chart);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    const tick = (now: number) => {
      const value = Math.min(
        100,
        Math.max(0, ((now - start.current) / duration) * 100),
      );
      setPosition(value);
      if (value < 100) frame = requestAnimationFrame(tick);
      else setPlaying(false);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  function toggle() {
    if (playing) return setPlaying(false);
    const from = position === 100 ? 0 : position;
    setPosition(from);
    start.current = performance.now() - (from / 100) * duration;
    setPlaying(true);
  }

  const shown = Math.min(
    words.length,
    Math.floor((position / 100) * words.length + 0.25),
  );
  return (
    <figure className="speech-example">
      <figcaption className="flex items-center justify-between gap-2">
        <span>simulated neural activity</span>
        <button
          type="button"
          onClick={toggle}
          className="group flex min-h-11 cursor-pointer items-center gap-2 font-semibold text-cobalt"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="currentColor"
            aria-hidden
          >
            {playing ? (
              <path d="M3 2H6V12H3ZM8 2H11V12H8Z" />
            ) : (
              <path d="M3 1.5L12 7L3 12.5Z" />
            )}
          </svg>
          <span className="underline-offset-4 group-hover:underline">
            {playing
              ? "pause"
              : position === 100 || position === 0
                ? "play"
                : "resume"}
          </span>
        </button>
      </figcaption>
      <div className="speech-chart">
        <canvas ref={canvas} aria-hidden />
        <div
          className="speech-pending"
          style={{ width: 100 - position + "%" }}
        />
        <div className="speech-marker" style={{ left: position + "%" }} />
        <input
          type="range"
          min="0"
          max="100"
          step="1"
          value={Math.round(position)}
          aria-label="Scrub the simulated speech recording"
          aria-valuetext={
            shown ? words.slice(0, shown).join(" ") : "Start of recording"
          }
          onPointerDown={() => setPlaying(false)}
          onChange={(event) => {
            setPlaying(false);
            setPosition(event.target.valueAsNumber);
          }}
        />
      </div>
      <div aria-hidden className="speech-words">
        {words.map((word, i) => (
          <span key={word} style={{ opacity: i < shown ? 1 : 0 }}>
            {word}
          </span>
        ))}
      </div>
      <p className="sr-only">
        In this illustration, each row represents a recording channel. The
        simulated spikes line up with the example sentence “let’s get coffee
        after class.”
      </p>
    </figure>
  );
}
