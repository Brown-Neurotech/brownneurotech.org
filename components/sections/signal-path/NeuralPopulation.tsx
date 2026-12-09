"use client";

import { useEffect, useRef } from "react";
import { DATA_COLORS, SPEECH_HIGHLIGHT } from "./palette";
import { LOOP_SECONDS, createRandom } from "./simulation";
import { approach, clamp01, type Clock } from "./timeline";

export type Point = { x: number; y: number };

/** What the participant is attempting: velocity in screen axes (unit = full speed) and grip from 0 to 1. */
export type Intent = { velocity: Point; grip: number };

export const VELOCITY_COLOR = SPEECH_HIGHLIGHT;

const SIZE = 220;
const CENTER = SIZE / 2;
const RING_RADIUS = 80;
const NEURON_COUNT = 12;
const NEURON_RADIUS = 8;
const GRIP_NEURON_COUNT = 3;
const GRIP_ROW_Y = SIZE + 34;
const HEIGHT = GRIP_ROW_Y + NEURON_RADIUS + 6;
/** Normalized firing rate when the neuron's preferred movement is not being attempted. */
export const BASELINE = 0.12;
/** Spikes per second at a normalized rate of 1. */
const PEAK_SPIKE_RATE = 30;
const RATE_SMOOTHING = 0.12;
const RATE_NOISE = 0.1;
const SPIKE_FADE = 0.15;
/** A cosine-tuned population sums to a quarter of its size at full speed. */
const POPULATION_GAIN = 4 / (NEURON_COUNT * (1 - BASELINE));
const ARROW_LENGTH = RING_RADIUS * 0.75;

const round = (value: number) => Math.round(value * 100) / 100;

const random = createRandom(23);
/** Preferred directions, counterclockwise from rightward, evenly spread with slight jitter. */
const PREFERRED = Array.from(
  { length: NEURON_COUNT },
  (_, index) => (2 * Math.PI * (index + (random() - 0.5) * 0.4)) / NEURON_COUNT,
);
const NEURONS = PREFERRED.map((angle) => ({
  x: round(CENTER + RING_RADIUS * Math.cos(angle)),
  y: round(CENTER - RING_RADIUS * Math.sin(angle)),
}));
const GRIP_NEURONS = Array.from({ length: GRIP_NEURON_COUNT }, (_, index) => ({
  x: CENTER + (index - (GRIP_NEURON_COUNT - 1) / 2) * 26,
  y: GRIP_ROW_Y,
}));

/**
 * Cosine tuning: how strongly attempted `velocity` drives a neuron whose preferred
 * direction is `preferred` (radians, counterclockwise from rightward), from 0 to 1.
 */
export function cosineDrive(velocity: Point, preferred: number) {
  const speed = Math.min(1, Math.hypot(velocity.x, velocity.y));
  // Screen y points down; preferred directions are counterclockwise.
  const direction = Math.atan2(-velocity.y, velocity.x);
  return Math.max(0, Math.cos(direction - preferred)) * speed;
}

/** Velocity of a scripted path at `phase`, as a fraction of `fullSpeed` (figure units per second). */
export function velocityAt(
  position: (phase: number) => Point,
  phase: number,
  fullSpeed: number,
): Point {
  const step = 0.02;
  const before = position(phase - step);
  const after = position(phase + step);
  return {
    x: (after.x - before.x) / (2 * step * fullSpeed),
    y: (after.y - before.y) / (2 * step * fullSpeed),
  };
}

/** Points an arrow (a line and a head path) from `origin` along `vector`, scaled by `length`. */
export function drawArrow(
  line: SVGLineElement,
  head: SVGPathElement,
  origin: Point,
  vector: Point,
  length: number,
) {
  const magnitude = Math.hypot(vector.x, vector.y);
  const tip = {
    x: origin.x + vector.x * length,
    y: origin.y + vector.y * length,
  };
  const visible = clamp01((magnitude * length - 6) / 8);
  line.setAttribute("x1", origin.x.toFixed(2));
  line.setAttribute("y1", origin.y.toFixed(2));
  line.setAttribute("x2", tip.x.toFixed(2));
  line.setAttribute("y2", tip.y.toFixed(2));
  const angle = (Math.atan2(vector.y, vector.x) * 180) / Math.PI;
  head.setAttribute(
    "transform",
    `translate(${tip.x.toFixed(2)} ${tip.y.toFixed(2)}) rotate(${angle.toFixed(1)})`,
  );
  line.style.opacity = visible.toFixed(3);
  head.style.opacity = visible.toFixed(3);
}

export const ARROW_HEAD = "M1 0 L-6 -4 L-6 4 Z";

/** Neural activity on the left and the task on the right; stacked on narrow screens. */
export const DEMO_LAYOUT =
  "flex h-full flex-col items-center justify-center gap-4 p-5 sm:flex-row sm:gap-8 sm:px-8 sm:py-6 lg:gap-14 lg:px-12";
export const DEMO_NEURAL = "h-[46%] shrink-0 sm:h-full";
export const DEMO_SCENE = "block min-h-0 w-full flex-1 sm:h-full sm:min-w-0 sm:max-w-[600px]";

/**
 * Motor cortex neurons, each placed on the ring at the movement direction it prefers.
 * Firing follows cosine tuning to the attempted velocity; the spokes show each
 * neuron's contribution and the arrow is their sum, the population vector.
 * A separate group responds to attempted hand closing, decoded as a discrete state.
 */
export default function NeuralPopulation({
  clock,
  intentAt,
  gripLabel,
  className = "",
}: {
  clock: Clock;
  intentAt: (phase: number) => Intent;
  gripLabel: string;
  className?: string;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const arrowRef = useRef<SVGLineElement>(null);
  const arrowHeadRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const arrow = arrowRef.current;
    const arrowHead = arrowHeadRef.current;
    if (!svg || !arrow || !arrowHead) return;
    const cells = Array.from(svg.querySelectorAll<SVGCircleElement>("[data-cell]"));
    const spikes = Array.from(svg.querySelectorAll<SVGCircleElement>("[data-spike]"));
    const spokes = Array.from(svg.querySelectorAll<SVGLineElement>("[data-spoke]"));
    const rates = new Array<number>(NEURON_COUNT + GRIP_NEURON_COUNT).fill(BASELINE);
    const flashes = new Array<number>(rates.length).fill(0);

    return clock.subscribe((time, delta) => {
      const { velocity, grip } = intentAt(time % LOOP_SECONDS);
      const settled = !Number.isFinite(delta);

      const tuned = [
        ...PREFERRED.map((preferred) => cosineDrive(velocity, preferred)),
        ...GRIP_NEURONS.map(() => grip),
      ];
      let sumX = 0;
      let sumY = 0;
      tuned.forEach((drive, index) => {
        const noise = settled ? 0 : (Math.random() - 0.5) * 2 * RATE_NOISE;
        const target = clamp01(BASELINE + (1 - BASELINE) * drive + noise * drive);
        rates[index] = approach(rates[index], target, delta, RATE_SMOOTHING);
        const spiked =
          !settled && Math.random() < rates[index] * PEAK_SPIKE_RATE * delta;
        flashes[index] = spiked
          ? 1
          : settled
            ? 0
            : Math.max(0, flashes[index] - delta / SPIKE_FADE);

        cells[index].setAttribute("fill-opacity", (0.06 + 0.8 * rates[index]).toFixed(3));
        spikes[index].setAttribute("stroke-opacity", flashes[index].toFixed(3));
        if (index < NEURON_COUNT) {
          const contribution = rates[index] - BASELINE;
          sumX += contribution * Math.cos(PREFERRED[index]);
          sumY += contribution * Math.sin(PREFERRED[index]);
          spokes[index].setAttribute(
            "stroke-opacity",
            (0.08 + 0.6 * clamp01(contribution / (1 - BASELINE))).toFixed(3),
          );
        }
      });

      drawArrow(
        arrow,
        arrowHead,
        { x: CENTER, y: CENTER },
        { x: sumX * POPULATION_GAIN, y: -sumY * POPULATION_GAIN },
        ARROW_LENGTH,
      );
    });
  }, [clock, intentAt]);

  return (
    <div className={`flex min-h-0 flex-col items-center gap-2 ${className}`}>
      <p className="text-caption font-medium text-ink-soft">Motor cortex</p>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${SIZE} ${HEIGHT}`}
        aria-hidden
        className="block min-h-0 w-auto flex-1"
      >
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RING_RADIUS}
          fill="none"
          strokeWidth={1}
          strokeDasharray="2 4"
          className="stroke-rule"
        />
        {NEURONS.map((neuron, index) => (
          <line
            key={index}
            data-spoke
            x1={CENTER}
            y1={CENTER}
            x2={neuron.x}
            y2={neuron.y}
            stroke={DATA_COLORS.blue}
            strokeWidth={1}
            strokeOpacity={0.08}
          />
        ))}
        {[...NEURONS, ...GRIP_NEURONS].map((neuron, index) => (
          <g key={index}>
            <circle
              data-spike
              cx={neuron.x}
              cy={neuron.y}
              r={NEURON_RADIUS + 3.5}
              fill="none"
              stroke={DATA_COLORS.blue}
              strokeWidth={1}
              strokeOpacity={0}
            />
            <circle cx={neuron.x} cy={neuron.y} r={NEURON_RADIUS} fill="white" />
            <circle
              data-cell
              cx={neuron.x}
              cy={neuron.y}
              r={NEURON_RADIUS}
              fill={DATA_COLORS.blue}
              fillOpacity={0.06}
              stroke={DATA_COLORS.blue}
              strokeWidth={1.25}
            />
          </g>
        ))}
        <circle cx={CENTER} cy={CENTER} r={2.5} className="fill-ink-faint" />
        <line
          ref={arrowRef}
          stroke={VELOCITY_COLOR}
          strokeWidth={2.5}
          strokeLinecap="round"
          style={{ opacity: 0 }}
        />
        <path ref={arrowHeadRef} d={ARROW_HEAD} fill={VELOCITY_COLOR} style={{ opacity: 0 }} />
      </svg>
      <p className="text-caption text-ink-faint">{gripLabel}</p>
    </div>
  );
}
