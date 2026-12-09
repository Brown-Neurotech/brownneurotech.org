"use client";

import { useEffect, useRef } from "react";
import MotorRaster, { rasterDrawing, type Phase } from "./MotorRaster";
import {
  ARROW_HEAD,
  DEMO_LAYOUT,
  DEMO_NEURAL,
  DEMO_SCENE,
  VELOCITY_COLOR,
  drawArrow,
  velocityAt,
  type Intent,
  type Point,
} from "./NeuralPopulation";
import { LOOP_SECONDS } from "./simulation";
import { clamp01, minimumJerk, smoothstep, type Clock } from "./timeline";

const WIDTH = 440;
const HEIGHT = 300;
const SHOULDER = { x: 300, y: 250 };
const UPPER_ARM = 135;
const FOREARM = 125;
const LINK_WIDTH = 14;
const JOINT_RADIUS = 10;
/** The gripper always points straight down (SVG degrees) unless the cup is tilted. */
const GRIPPER_DOWN = 90;
const FINGER_LENGTH = 16;
const GRIP_OPEN = 16;
const GRIP_CLOSED = 12.5;
const CUP = { width: 22, height: 28, offset: 10 };
const DRINK_TILT = -28;
/** Wrist speed, in figure units per second, that drives the population at full strength. */
const FULL_SPEED = 180;
const WRIST_ARROW_LENGTH = 34;

type Pose = { shoulder: number; elbow: number };

/** Shoulder (from horizontal) and elbow (relative) angles in degrees, counterclockwise. */
const REST: Pose = { shoulder: 110, elbow: -110 };
const GRASP: Pose = { shoulder: 75, elbow: -125 };
const MOUTH: Pose = { shoulder: 150, elbow: -25 };

const MOVES = [
  { from: REST, to: GRASP, start: 1.5, seconds: 3 },
  { from: GRASP, to: MOUTH, start: 6, seconds: 3.6 },
  { from: MOUTH, to: GRASP, start: 12, seconds: 3.4 },
  { from: GRASP, to: REST, start: 16.6, seconds: 2.6 },
];
const GRASP_AT = 5;
const RELEASE_AT = 15.6;
const DRINK = { start: 9.6, seconds: 2.4 };

const radians = (degrees: number) => (degrees * Math.PI) / 180;

function wristOf({ shoulder, elbow }: Pose): Point {
  return {
    x:
      SHOULDER.x +
      UPPER_ARM * Math.cos(radians(shoulder)) +
      FOREARM * Math.cos(radians(shoulder + elbow)),
    y:
      SHOULDER.y -
      UPPER_ARM * Math.sin(radians(shoulder)) -
      FOREARM * Math.sin(radians(shoulder + elbow)),
  };
}

function poseAt(phase: number): Pose {
  let pose = REST;
  for (const move of MOVES) {
    if (phase < move.start) break;
    const progress = minimumJerk((phase - move.start) / move.seconds);
    pose = {
      shoulder: move.from.shoulder + (move.to.shoulder - move.from.shoulder) * progress,
      elbow: move.from.elbow + (move.to.elbow - move.from.elbow) * progress,
    };
  }
  return pose;
}

const wristAt = (phase: number) => wristOf(poseAt(phase));

const round = (value: number) => Math.round(value * 100) / 100;
const CUP_HOME = wristOf(GRASP);
const MOUTH_WRIST = wristOf(MOUTH);
const TABLE_Y = round(CUP_HOME.y + CUP.offset + CUP.height);
/** The cup rim meets the mouth, on the lower right of the head. */
const HEAD = { x: round(MOUTH_WRIST.x - 38), y: round(MOUTH_WRIST.y + 2), radius: 24 };

/** Grasp activity peaks as the hand closes, stays up while holding, and drops at release. */
const graspIntent = (phase: number) =>
  smoothstep((phase - GRASP_AT + 0.4) / 0.4) *
  (0.7 + 0.3 * (1 - smoothstep((phase - GRASP_AT - 0.2) / 0.6))) *
  (1 - smoothstep((phase - RELEASE_AT + 0.2) / 0.4));

const gripperClosed = (phase: number) =>
  smoothstep((phase - GRASP_AT) / 0.6) * (1 - smoothstep((phase - RELEASE_AT) / 0.5));

const tiltAt = (phase: number) =>
  DRINK_TILT * Math.sin(Math.PI * clamp01((phase - DRINK.start) / DRINK.seconds)) ** 2;

function intentAt(phase: number): Intent {
  return {
    velocity: velocityAt(wristAt, phase, FULL_SPEED),
    grip: graspIntent(phase),
  };
}

const PHASES: Phase[] = [
  { label: "Rest", start: 0 },
  { label: "Reach", start: MOVES[0].start },
  { label: "Grasp", start: GRASP_AT - 0.4 },
  { label: "Bring to mouth", start: MOVES[1].start },
  { label: "Drink", start: DRINK.start },
  { label: "Set down", start: MOVES[2].start },
  { label: "Release", start: RELEASE_AT - 0.2 },
  { label: "Return", start: MOVES[3].start },
  { label: "Rest", start: MOVES[3].start + MOVES[3].seconds },
];
const DRAW_RASTER = rasterDrawing(intentAt, PHASES);

function fingers(gap: number) {
  return `M-6 0 H0 M0 ${-gap} V${gap} M0 ${-gap} H${FINGER_LENGTH} M0 ${gap} H${FINGER_LENGTH}`;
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
      className="fill-paper stroke-cobalt"
    />
  );
}

function Joint() {
  return (
    <>
      <circle r={JOINT_RADIUS} strokeWidth={1.5} className="fill-paper stroke-cobalt" />
      <circle r={3} className="fill-cobalt" />
    </>
  );
}

/** A robotic arm brings a drink to the participant, after Hochberg et al. (2012). */
export default function ArmOutput({ clock }: { clock: Clock }) {
  const shoulderRef = useRef<SVGGElement>(null);
  const elbowRef = useRef<SVGGElement>(null);
  const wristRef = useRef<SVGGElement>(null);
  const fingersRef = useRef<SVGPathElement>(null);
  const cupRef = useRef<SVGGElement>(null);
  const arrowRef = useRef<SVGLineElement>(null);
  const arrowHeadRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const shoulder = shoulderRef.current;
    const elbow = elbowRef.current;
    const wrist = wristRef.current;
    const fingerPath = fingersRef.current;
    const cup = cupRef.current;
    const arrow = arrowRef.current;
    const arrowHead = arrowHeadRef.current;
    if (!shoulder || !elbow || !wrist || !fingerPath || !cup || !arrow || !arrowHead) return;

    return clock.subscribe((time) => {
      const phase = time % LOOP_SECONDS;
      const pose = poseAt(phase);
      const tilt = tiltAt(phase);

      // SVG rotates clockwise, so counterclockwise joint angles are negated.
      shoulder.setAttribute("transform", `rotate(${-pose.shoulder})`);
      elbow.setAttribute("transform", `translate(${UPPER_ARM} 0) rotate(${-pose.elbow})`);
      wrist.setAttribute(
        "transform",
        `translate(${FOREARM} 0) rotate(${GRIPPER_DOWN + tilt + pose.shoulder + pose.elbow})`,
      );
      const closed = gripperClosed(phase);
      fingerPath.setAttribute("d", fingers(GRIP_OPEN - (GRIP_OPEN - GRIP_CLOSED) * closed));

      const hand = wristOf(pose);
      const anchor = closed > 0.9 ? hand : CUP_HOME;
      cup.setAttribute(
        "transform",
        `translate(${anchor.x.toFixed(2)} ${anchor.y.toFixed(2)}) rotate(${tilt.toFixed(2)}) translate(0 ${CUP.offset})`,
      );
      drawArrow(arrow, arrowHead, hand, velocityAt(wristAt, phase, FULL_SPEED), WRIST_ARROW_LENGTH);
    });
  }, [clock]);

  return (
    <div className={DEMO_LAYOUT}>
      <MotorRaster
        clock={clock}
        draw={DRAW_RASTER}
        phases={PHASES}
        className={DEMO_NEURAL}
      />
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label="A robotic arm controlled by decoded reach and grasp intentions picks up a cup, brings it to the participant to drink, and sets it back down"
        className={DEMO_SCENE}
      >
        <line x1={10} y1={TABLE_Y} x2={WIDTH - 10} y2={TABLE_Y} strokeWidth={1} className="stroke-rule" />
        <g fill="none" strokeWidth={1.5} className="stroke-ink-faint" opacity={0.7}>
          <circle cx={HEAD.x} cy={HEAD.y} r={HEAD.radius} />
          <path
            d={`M${HEAD.x - 52} ${TABLE_Y} C${HEAD.x - 50} ${HEAD.y + 70} ${HEAD.x - 28} ${HEAD.y + 48} ${HEAD.x} ${HEAD.y + 48} C${HEAD.x + 28} ${HEAD.y + 48} ${HEAD.x + 50} ${HEAD.y + 70} ${HEAD.x + 52} ${TABLE_Y}`}
          />
        </g>
        <g ref={cupRef} transform={`translate(${round(CUP_HOME.x)} ${round(CUP_HOME.y)}) translate(0 ${CUP.offset})`}>
          <path
            d={`M${-CUP.width / 2} 0 H${CUP.width / 2} L${CUP.width / 2 - 2.5} ${CUP.height} H${-CUP.width / 2 + 2.5} Z`}
            strokeWidth={1.5}
            strokeLinejoin="round"
            className="fill-paper stroke-cobalt"
          />
          <line x1={-CUP.width / 2 + 2} y1={7} x2={CUP.width / 2 - 2} y2={7} strokeWidth={1.5} className="stroke-cobalt-soft" />
        </g>
        <path
          d={`M${SHOULDER.x - 28} ${TABLE_Y} L${SHOULDER.x - 16} ${SHOULDER.y + 2} H${SHOULDER.x + 16} L${SHOULDER.x + 28} ${TABLE_Y} Z`}
          strokeWidth={1.5}
          className="fill-paper stroke-cobalt"
        />
        <g transform={`translate(${SHOULDER.x} ${SHOULDER.y})`}>
          <g ref={shoulderRef} transform={`rotate(${-REST.shoulder})`}>
            <Link length={UPPER_ARM} />
            <g ref={elbowRef} transform={`translate(${UPPER_ARM} 0) rotate(${-REST.elbow})`}>
              <Link length={FOREARM} />
              <g
                ref={wristRef}
                transform={`translate(${FOREARM} 0) rotate(${GRIPPER_DOWN + REST.shoulder + REST.elbow})`}
              >
                <path
                  ref={fingersRef}
                  d={fingers(GRIP_OPEN)}
                  fill="none"
                  strokeWidth={2}
                  strokeLinecap="round"
                  className="stroke-cobalt"
                />
              </g>
              <Joint />
            </g>
            <Joint />
          </g>
        </g>
        <line
          ref={arrowRef}
          stroke={VELOCITY_COLOR}
          strokeWidth={2}
          strokeLinecap="round"
          style={{ opacity: 0 }}
        />
        <path ref={arrowHeadRef} d={ARROW_HEAD} fill={VELOCITY_COLOR} style={{ opacity: 0 }} />
      </svg>
    </div>
  );
}
