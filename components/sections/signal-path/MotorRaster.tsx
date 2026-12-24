"use client";

import { useEffect, useRef } from "react";
import { BASELINE, VELOCITY_COLOR, cosineDrive, type Intent } from "./NeuralPopulation";
import { DATA_COLORS } from "./palette";
import ScrollingCanvas from "./ScrollingCanvas";
import {
  LOOP_PX,
  LOOP_SECONDS,
  SCROLL_PX_PER_SECOND,
  createRandom,
} from "./simulation";
import type { Clock } from "./timeline";

export type Phase = { label: string; start: number };

/** Visible window width in CSS pixels; its right edge is the present moment. */
const WINDOW_PX = 200;
const UNIT_COUNT = 14;
const GRASP_UNIT_COUNT = 3;
/** Spikes per second at a normalized rate of 1. */
const PEAK_SPIKE_RATE = 32;
const SAMPLE_SECONDS = 0.004;
const BIN_SECONDS = 0.05;
const BIN_COUNT = Math.round(LOOP_SECONDS / BIN_SECONDS);
/** Gaussian smoothing of binned spike counts before decoding, in bins (standard deviation). */
const DECODE_SMOOTHING_BINS = 3;
/** A cosine-tuned population sums to a quarter of its size at full speed. */
const POPULATION_GAIN = 4 / (UNIT_COUNT * (1 - BASELINE));

/** Vertical bands, as fractions of the canvas height. */
const BANDS = {
  units: { top: 0, bottom: 0.58 },
  grasp: { top: 0.63, bottom: 0.75 },
  decoded: { top: 0.8, bottom: 1 },
};
const LABELS = [
  { text: "Units", center: (BANDS.units.top + BANDS.units.bottom) / 2 },
  { text: "Grasp", center: (BANDS.grasp.top + BANDS.grasp.bottom) / 2 },
  { text: "Decoded", center: (BANDS.decoded.top + BANDS.decoded.bottom) / 2 },
];
const GRASP_COLOR = DATA_COLORS.violet;

/** Units sorted by preferred direction, so a movement lights one band of rows. */
const PREFERRED = Array.from(
  { length: UNIT_COUNT },
  (_, index) => (2 * Math.PI * index) / UNIT_COUNT,
);

const wrap = (time: number) =>
  ((time % LOOP_SECONDS) + LOOP_SECONDS) % LOOP_SECONDS;

/** Canvas x of a moment, shifted so the window's right edge shows the current time. */
const xOf = (time: number) =>
  (wrap(time) * SCROLL_PX_PER_SECOND + WINDOW_PX) % LOOP_PX;

function smoothCircular(values: number[], sigma: number) {
  const radius = Math.ceil(sigma * 3);
  const kernel = Array.from({ length: radius * 2 + 1 }, (_, index) =>
    Math.exp(-((index - radius) ** 2) / (2 * sigma * sigma)),
  );
  const total = kernel.reduce((sum, weight) => sum + weight, 0);
  return values.map((_, center) =>
    kernel.reduce(
      (sum, weight, index) =>
        sum + weight * values[(center + index - radius + values.length) % values.length],
      0,
    ) / total,
  );
}

/**
 * Simulates one loop of spiking from `intentAt`, then decodes velocity and grip
 * back out of the binned spikes, so the decoded traces carry the raster's noise.
 */
function simulate(intentAt: (phase: number) => Intent) {
  const random = createRandom(31);
  const unitCount = UNIT_COUNT + GRASP_UNIT_COUNT;
  const spikes: number[][] = Array.from({ length: unitCount }, () => []);
  const counts = Array.from({ length: unitCount }, () => new Array<number>(BIN_COUNT).fill(0));

  for (let time = 0; time < LOOP_SECONDS; time += SAMPLE_SECONDS) {
    const { velocity, grip } = intentAt(time);
    const bin = Math.min(BIN_COUNT - 1, Math.floor(time / BIN_SECONDS));
    for (let unit = 0; unit < unitCount; unit++) {
      const drive = unit < UNIT_COUNT ? cosineDrive(velocity, PREFERRED[unit]) : grip;
      const rate = BASELINE + (1 - BASELINE) * drive;
      if (random() < rate * PEAK_SPIKE_RATE * SAMPLE_SECONDS) {
        spikes[unit].push(time);
        counts[unit][bin]++;
      }
    }
  }

  const rates = counts.map((unitCounts) =>
    smoothCircular(unitCounts, DECODE_SMOOTHING_BINS).map(
      (count) => count / (PEAK_SPIKE_RATE * BIN_SECONDS),
    ),
  );
  const decoded = Array.from({ length: BIN_COUNT }, (_, bin) => {
    let x = 0;
    let y = 0;
    PREFERRED.forEach((preferred, unit) => {
      const contribution = rates[unit][bin] - BASELINE;
      x += contribution * Math.cos(preferred);
      y += contribution * Math.sin(preferred);
    });
    const graspRate =
      rates.slice(UNIT_COUNT).reduce((sum, unitRates) => sum + unitRates[bin], 0) /
      GRASP_UNIT_COUNT;
    return {
      x: x * POPULATION_GAIN,
      y: y * POPULATION_GAIN,
      grip: Math.min(1, Math.max(0, (graspRate - BASELINE) / (1 - BASELINE))),
    };
  });
  return { spikes, decoded };
}

/** Builds the draw function for one loop of the raster; call once per figure, at module level. */
export function rasterDrawing(intentAt: (phase: number) => Intent, phases: Phase[]) {
  const { spikes, decoded } = simulate(intentAt);

  return (context: CanvasRenderingContext2D, width: number, height: number) => {
    context.strokeStyle = "#E1E7EE";
    context.lineWidth = 1;
    phases.slice(1).forEach(({ start }) => {
      const x = Math.round(xOf(start)) + 0.5;
      context.beginPath();
      context.moveTo(x, 0);
      context.lineTo(x, height);
      context.stroke();
    });

    const drawBand = (
      units: number[][],
      band: { top: number; bottom: number },
      color: string,
    ) => {
      const rowHeight = ((band.bottom - band.top) * height) / units.length;
      context.fillStyle = color;
      units.forEach((times, row) => {
        const y = band.top * height + row * rowHeight + rowHeight * 0.15;
        times.forEach((time) =>
          context.fillRect(xOf(time), y, 1.25, rowHeight * 0.7),
        );
      });
    };
    drawBand(spikes.slice(0, UNIT_COUNT), BANDS.units, DATA_COLORS.blue);
    drawBand(spikes.slice(UNIT_COUNT), BANDS.grasp, GRASP_COLOR);

    const { top, bottom } = BANDS.decoded;
    const middle = ((top + bottom) / 2) * height;
    const amplitude = ((bottom - top) / 2) * height * 0.9;
    const sample = (x: number) => {
      const position = (wrap((x - WINDOW_PX) / SCROLL_PX_PER_SECOND) / BIN_SECONDS) % BIN_COUNT;
      const lower = Math.floor(position);
      const mix = position - lower;
      const a = decoded[lower];
      const b = decoded[(lower + 1) % BIN_COUNT];
      return {
        x: a.x + (b.x - a.x) * mix,
        y: a.y + (b.y - a.y) * mix,
        grip: a.grip + (b.grip - a.grip) * mix,
      };
    };
    const traces: { value: (point: ReturnType<typeof sample>) => number; color: string; alpha: number }[] = [
      { value: (point) => point.grip * 2 - 1, color: GRASP_COLOR, alpha: 0.7 },
      { value: (point) => point.y, color: VELOCITY_COLOR, alpha: 0.45 },
      { value: (point) => point.x, color: VELOCITY_COLOR, alpha: 1 },
    ];
    context.lineWidth = 1.5;
    context.lineJoin = "round";
    traces.forEach(({ value, color, alpha }) => {
      context.strokeStyle = color;
      context.globalAlpha = alpha;
      context.beginPath();
      for (let x = 0; x <= width; x += 2) {
        const y = middle - value(sample(x)) * amplitude;
        if (x === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.stroke();
    });
    context.globalAlpha = 1;
  };
}

/**
 * A spike raster of motor cortex units over the last few seconds, as in BCI
 * papers: direction-tuned units above, grasp units below, and the velocity and
 * grip decoded from them at the bottom. The right edge is the present.
 */
export default function MotorRaster({
  clock,
  draw,
  phases,
  className = "",
}: {
  clock: Clock;
  draw: ReturnType<typeof rasterDrawing>;
  phases: Phase[];
  className?: string;
}) {
  const phaseRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const label = phaseRef.current;
    if (!label) return;
    return clock.subscribe((time) => {
      const phase = wrap(time);
      const current = phases.findLast(({ start }) => phase >= start) ?? phases[0];
      if (label.textContent !== current.label) label.textContent = current.label;
    });
  }, [clock, phases]);

  return (
    <div className={`flex min-h-0 flex-col items-center gap-2 ${className}`}>
      <p className="text-caption font-medium text-ink-soft">Motor cortex</p>
      <div className="flex min-h-0 flex-1 gap-2.5">
        <div aria-hidden className="relative w-[58px]">
          {LABELS.map((label) => (
            <div
              key={label.text}
              className="absolute right-0 -translate-y-1/2"
              style={{ top: `${label.center * 100}%` }}
            >
              <span className="text-caption text-ink-faint">{label.text}</span>
            </div>
          ))}
        </div>
        <div
          role="img"
          aria-label="Spike raster of simulated motor cortex units, sorted by preferred direction, with grasp units and the decoded velocity and grip below"
          className="relative min-h-0"
        >
          {/* Width matches WINDOW_PX, which aligns the present moment with the right edge. */}
          <ScrollingCanvas clock={clock} draw={draw} className="h-full w-[200px]" />
          <div aria-hidden className="absolute inset-y-0 right-0 w-px bg-ink" />
        </div>
      </div>
      <p className="text-caption font-medium text-cobalt">
        <span ref={phaseRef}>{phases[0].label}</span>
      </p>
    </div>
  );
}
