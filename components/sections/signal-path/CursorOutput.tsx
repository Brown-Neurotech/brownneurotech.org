"use client";

import { useEffect, useRef } from "react";
import { DATA_COLORS, SPEECH_HIGHLIGHT } from "./palette";
import { LOOP_SECONDS } from "./simulation";
import { minimumJerk, smoothstep, type Clock } from "./timeline";

const SIZE = 300;
const CENTER = SIZE / 2;
const TARGET_DISTANCE = 110;
const TARGET_RADIUS = 17;
/** Targets reached in order, one per reach; must divide evenly into the loop. */
const REACH_ORDER = [0, 5, 2, 7];
const REACH_SECONDS = LOOP_SECONDS / REACH_ORDER.length;
const CUE = 0.4;
const ARRIVE = 2.0;
const LEAVE = 3.4;
const RETURN = 4.9;
/** Sideways bow of each reach, in figure units; real reaches are rarely straight. */
const CURVATURE = [9, -7, 6, -8];

const TARGETS = Array.from({ length: 8 }, (_, index) => {
  const angle = (index * Math.PI) / 4;
  return {
    x: CENTER + Math.cos(angle) * TARGET_DISTANCE,
    y: CENTER - Math.sin(angle) * TARGET_DISTANCE,
  };
});

export default function CursorOutput({ clock }: { clock: Clock }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const cursorRef = useRef<SVGCircleElement>(null);

  useEffect(() => {
    const targets = Array.from(
      svgRef.current?.querySelectorAll<SVGCircleElement>("[data-target]") ?? [],
    );
    const cursor = cursorRef.current;
    if (!cursor) return;

    return clock.subscribe((time) => {
      const phase = time % LOOP_SECONDS;
      const reach = Math.floor(phase / REACH_SECONDS);
      const local = phase - reach * REACH_SECONDS;
      const goal = TARGETS[REACH_ORDER[reach]];

      const progress =
        local < ARRIVE
          ? minimumJerk((local - CUE) / (ARRIVE - CUE))
          : 1 - minimumJerk((local - LEAVE) / (RETURN - LEAVE));
      const dx = goal.x - CENTER;
      const dy = goal.y - CENTER;
      const bow =
        (CURVATURE[reach] * Math.sin(Math.PI * progress)) / TARGET_DISTANCE;
      cursor.setAttribute("cx", (CENTER + dx * progress - dy * bow).toFixed(2));
      cursor.setAttribute("cy", (CENTER + dy * progress + dx * bow).toFixed(2));

      const cue =
        smoothstep(local / CUE) * (1 - smoothstep((local - LEAVE) / 0.5));
      const acquired =
        smoothstep((local - ARRIVE) / 0.3) *
        (1 - smoothstep((local - LEAVE) / 0.4));
      targets.forEach((target, index) => {
        const active = index === REACH_ORDER[reach];
        target.setAttribute(
          "stroke-opacity",
          (0.3 + (active ? 0.7 * cue : 0)).toFixed(3),
        );
        target.setAttribute(
          "fill-opacity",
          (active ? 0.1 * cue + 0.35 * acquired : 0).toFixed(3),
        );
      });
    });
  }, [clock]);

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      role="img"
      aria-label="Center-out reaching task: a cursor moves from the center to one of eight surrounding targets, holds, and returns"
      className="block h-full w-auto"
    >
      {TARGETS.map((target, index) => (
        <circle
          key={index}
          data-target
          cx={target.x}
          cy={target.y}
          r={TARGET_RADIUS}
          strokeWidth={1.5}
          strokeOpacity={0.3}
          fillOpacity={0}
          fill={SPEECH_HIGHLIGHT}
          stroke={DATA_COLORS.blue}
        />
      ))}
      <circle
        cx={CENTER}
        cy={CENTER}
        r={10}
        strokeWidth={1}
        strokeDasharray="3 3"
        fill="none"
        className="stroke-ink-faint"
      />
      <circle
        ref={cursorRef}
        cx={CENTER}
        cy={CENTER}
        r={6}
        fill={DATA_COLORS.blue}
      />
    </svg>
  );
}
