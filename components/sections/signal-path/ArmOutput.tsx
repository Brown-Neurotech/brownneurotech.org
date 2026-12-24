"use client";

import { useEffect, useRef } from "react";
import { DATA_COLORS, SPEECH_HIGHLIGHT } from "./palette";
import { LOOP_SECONDS } from "./simulation";
import { minimumJerk, smoothstep, type Clock } from "./timeline";

const WIDTH = 420;
const HEIGHT = 300;
const BASE = { x: 130, y: 240 };
const UPPER_ARM = 110;
const FOREARM = 100;
const LINK_WIDTH = 16;
const JOINT_RADIUS = 11;
/** Absolute gripper angle, in degrees: pointing down and slightly forward. */
const GRIPPER_ANGLE = -75;
const GRIPPER_REACH = 22;

/** Shoulder (from horizontal) and elbow (relative) angles in degrees, visited in a loop. */
const POSES: [number, number][] = [
  [105, -125],
  [60, -75],
  [32, -38],
  [78, -58],
];
const SEGMENT_SECONDS = LOOP_SECONDS / POSES.length;
const MOVE_SECONDS = 3;

const radians = (degrees: number) => (degrees * Math.PI) / 180;

/** Where the gripper's fingertips sit for a pose, in figure units. */
function fingertips([shoulder, elbow]: [number, number]) {
  const segments: [number, number][] = [
    [UPPER_ARM, shoulder],
    [FOREARM, shoulder + elbow],
    [GRIPPER_REACH, GRIPPER_ANGLE],
  ];
  return segments.reduce(
    (point, [length, angle]) => ({
      x: point.x + length * Math.cos(radians(angle)),
      y: point.y - length * Math.sin(radians(angle)),
    }),
    BASE,
  );
}

function Link({ length }: { length: number }) {
  return (
    <rect
      x={-LINK_WIDTH / 2}
      y={-LINK_WIDTH / 2}
      width={length + LINK_WIDTH}
      height={LINK_WIDTH}
      rx={LINK_WIDTH / 2}
      strokeWidth={1.5}
      stroke={DATA_COLORS.blue}
      className="fill-white"
    />
  );
}

function Joint() {
  return (
    <>
      <circle
        r={JOINT_RADIUS}
        strokeWidth={1.5}
        stroke={DATA_COLORS.blue}
        className="fill-white"
      />
      <circle r={3} fill={DATA_COLORS.blue} />
    </>
  );
}

export default function ArmOutput({ clock }: { clock: Clock }) {
  const shoulderRef = useRef<SVGGElement>(null);
  const elbowRef = useRef<SVGGElement>(null);
  const wristRef = useRef<SVGGElement>(null);
  const goalRef = useRef<SVGCircleElement>(null);

  useEffect(() => {
    const shoulder = shoulderRef.current;
    const elbow = elbowRef.current;
    const wrist = wristRef.current;
    const goal = goalRef.current;
    if (!shoulder || !elbow || !wrist || !goal) return;

    return clock.subscribe((time) => {
      const phase = time % LOOP_SECONDS;
      const segment = Math.floor(phase / SEGMENT_SECONDS);
      const local = phase - segment * SEGMENT_SECONDS;
      const from = POSES[segment];
      const to = POSES[(segment + 1) % POSES.length];
      const progress = minimumJerk(local / MOVE_SECONDS);
      const shoulderAngle = from[0] + (to[0] - from[0]) * progress;
      const elbowAngle = from[1] + (to[1] - from[1]) * progress;

      // SVG rotates clockwise, so angles measured upward are negated.
      shoulder.setAttribute("transform", `rotate(${-shoulderAngle})`);
      elbow.setAttribute(
        "transform",
        `translate(${UPPER_ARM} 0) rotate(${-elbowAngle})`,
      );
      wrist.setAttribute(
        "transform",
        `translate(${FOREARM} 0) rotate(${-(GRIPPER_ANGLE - shoulderAngle - elbowAngle)})`,
      );

      // The goal marks each reach away from rest; the return to rest has none.
      const target = fingertips(to);
      const returning = segment === POSES.length - 1;
      const visibility = returning
        ? 0
        : smoothstep(local / 0.6) *
          (1 - smoothstep((local - SEGMENT_SECONDS + 0.8) / 0.6));
      goal.setAttribute("cx", target.x.toFixed(2));
      goal.setAttribute("cy", target.y.toFixed(2));
      goal.setAttribute("stroke-opacity", visibility.toFixed(3));
    });
  }, [clock]);

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label="Schematic robotic arm reaching smoothly toward a sequence of goal positions"
      className="block h-full w-auto"
    >
      <line
        x1={40}
        y1={BASE.y + 30}
        x2={WIDTH - 40}
        y2={BASE.y + 30}
        strokeWidth={1}
        className="stroke-rule"
      />
      <circle
        ref={goalRef}
        r={9}
        strokeWidth={1.5}
        strokeOpacity={0}
        fill="none"
        stroke={SPEECH_HIGHLIGHT}
      />
      <path
        d={`M${BASE.x - 30} ${BASE.y + 30} L${BASE.x - 18} ${BASE.y + 6} H${BASE.x + 18} L${BASE.x + 30} ${BASE.y + 30} Z`}
        strokeWidth={1.5}
        stroke={DATA_COLORS.blue}
        className="fill-white"
      />
      <g transform={`translate(${BASE.x} ${BASE.y})`}>
        <g ref={shoulderRef}>
          <Link length={UPPER_ARM} />
          <g ref={elbowRef}>
            <Link length={FOREARM} />
            <g ref={wristRef}>
              <path
                d="M0 -10 V10 M0 -10 L16 -12 M0 10 L16 12"
                strokeWidth={1.5}
                fill="none"
                stroke={DATA_COLORS.blue}
              />
            </g>
            <Joint />
          </g>
          <Joint />
        </g>
      </g>
    </svg>
  );
}
