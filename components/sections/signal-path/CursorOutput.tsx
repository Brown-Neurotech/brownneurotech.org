"use client";

import { useEffect, useRef } from "react";
import { BCI_DEMO } from "@/lib/content";
import NeuralPopulation, {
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
import { DATA_COLORS } from "./palette";
import { LOOP_SECONDS } from "./simulation";
import { minimumJerk, smoothstep, type Clock } from "./timeline";

const WIDTH = 420;
const HEIGHT = 320;
const KEY_ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
const KEY = { width: 34, height: 28, gap: 4 };
const KEYBOARD_TOP = 204;
const THREAD_LEFT = 30;
const THREAD_RIGHT = 390;
const BUBBLE_HEIGHT = 30;
const FIELD = { x: THREAD_LEFT, y: 154, width: 288, height: 32 };
const SEND = { x: 328, y: 154, width: 62, height: 32 };
const HOME = { x: 232, y: 120 };

const FIRST_REACH_AT = 2;
const REACH_INTERVAL = 3;
const MOVE_SECONDS = 1.6;
/** The click lands once the cursor has settled on its target. */
const CLICK_DELAY = 0.35;
const RETURN_DELAY = 0.8;
const RETURN_SECONDS = 1.6;
const CLEAR_AT = 20;
const CLEAR_DURATION = 1.5;
/** Cursor speed, in figure units per second, that drives the population at full strength. */
const FULL_SPEED = 220;
const CURSOR_ARROW_LENGTH = 30;

const { message, reply } = BCI_DEMO.cursorExchange;

const KEYS = new Map(
  KEY_ROWS.flatMap((row, rowIndex) => {
    const rowWidth = row.length * (KEY.width + KEY.gap) - KEY.gap;
    const left = (WIDTH - rowWidth) / 2;
    return Array.from(row, (letter, column) => [
      letter,
      {
        x: left + column * (KEY.width + KEY.gap),
        y: KEYBOARD_TOP + rowIndex * (KEY.height + KEY.gap),
      },
    ] as const);
  }),
);

function keyCenter(letter: string): Point {
  const key = KEYS.get(letter);
  if (!key) throw new Error(`The cursor demo keyboard has no key for "${letter}"`);
  return { x: key.x + KEY.width / 2, y: key.y + KEY.height / 2 };
}

/** The reply's keys, then Send. */
const TARGETS = [
  ...Array.from(reply, keyCenter),
  { x: SEND.x + SEND.width / 2, y: SEND.y + SEND.height / 2 },
];
const CLICK_TIMES = TARGETS.map(
  (_, index) =>
    FIRST_REACH_AT + index * REACH_INTERVAL + MOVE_SECONDS + CLICK_DELAY,
);
const SEND_AT = CLICK_TIMES[CLICK_TIMES.length - 1];
const RETURN_AT = SEND_AT + RETURN_DELAY;

/** Rough text width at 13px, so bubbles size identically on server and client. */
const bubbleWidth = (text: string) => Math.round(text.length * 6.9 + 28);

/**
 * A decoded reach rarely lands exactly: the main movement misses slightly and a
 * small corrective movement, guided by what the participant sees, finishes it.
 */
function reach(from: Point, to: Point, progress: number, index: number): Point {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy) || 1;
  const side = index % 2 ? 1 : -1;
  const miss = {
    x: (dx / length) * 5 - (dy / length) * 7 * side,
    y: (dy / length) * 5 + (dx / length) * 7 * side,
  };
  const main = minimumJerk(progress / 0.8);
  const correction = minimumJerk((progress - 0.6) / 0.4);
  return {
    x: from.x + (dx + miss.x) * main - miss.x * correction,
    y: from.y + (dy + miss.y) * main - miss.y * correction,
  };
}

function cursorAt(phase: number): Point {
  if (phase < FIRST_REACH_AT) return HOME;
  const last = TARGETS.length - 1;
  if (phase >= RETURN_AT) {
    return reach(TARGETS[last], HOME, (phase - RETURN_AT) / RETURN_SECONDS, last + 1);
  }
  const index = Math.min(last, Math.floor((phase - FIRST_REACH_AT) / REACH_INTERVAL));
  const from = index > 0 ? TARGETS[index - 1] : HOME;
  const progress = (phase - FIRST_REACH_AT - index * REACH_INTERVAL) / MOVE_SECONDS;
  return reach(from, TARGETS[index], progress, index);
}

/** Squeeze activity builds just before each click and fades right after it. */
const clickIntent = (phase: number, at: number) =>
  smoothstep((phase - at + 0.3) / 0.15) * (1 - smoothstep((phase - at - 0.05) / 0.2));

const pressed = (phase: number, at: number) =>
  smoothstep((phase - at) / 0.05) * (1 - smoothstep((phase - at - 0.1) / 0.45));

function intentAt(phase: number): Intent {
  return {
    velocity: velocityAt(cursorAt, phase, FULL_SPEED),
    grip: Math.max(...CLICK_TIMES.map((at) => clickIntent(phase, at))),
  };
}

/** Point-and-click messaging on a tablet, after Nuyujukian et al. (2018) and Pandarinath et al. (2017). */
export default function CursorOutput({ clock }: { clock: Clock }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const cursorRef = useRef<SVGCircleElement>(null);
  const arrowRef = useRef<SVGLineElement>(null);
  const arrowHeadRef = useRef<SVGPathElement>(null);
  const placeholderRef = useRef<SVGTextElement>(null);
  const typedRef = useRef<SVGTextElement>(null);
  const sentRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const cursor = cursorRef.current;
    const arrow = arrowRef.current;
    const arrowHead = arrowHeadRef.current;
    const placeholder = placeholderRef.current;
    const sent = sentRef.current;
    const letters = Array.from(typedRef.current?.children ?? []) as SVGTSpanElement[];
    if (!svg || !cursor || !arrow || !arrowHead || !placeholder || !sent) return;
    const targets = [
      ...Array.from(reply, (letter) =>
        svg.querySelector<SVGRectElement>(`[data-key="${letter}"]`),
      ),
      svg.querySelector<SVGRectElement>("[data-send]"),
    ];

    return clock.subscribe((time) => {
      const phase = time % LOOP_SECONDS;
      const clear = 1 - smoothstep((phase - CLEAR_AT) / CLEAR_DURATION);
      const isSent = smoothstep((phase - SEND_AT) / 0.2);

      letters.forEach((letter, index) => {
        const typed = smoothstep((phase - CLICK_TIMES[index]) / 0.12);
        letter.style.opacity = (typed * (1 - isSent)).toFixed(3);
      });
      const empty = Math.max(1 - smoothstep((phase - CLICK_TIMES[0]) / 0.12), isSent);
      placeholder.style.opacity = empty.toFixed(3);
      sent.style.opacity = (smoothstep((phase - SEND_AT - 0.1) / 0.3) * clear).toFixed(3);

      targets.forEach((target, index) => {
        target?.setAttribute(
          "fill-opacity",
          (0.35 * pressed(phase, CLICK_TIMES[index])).toFixed(3),
        );
      });

      const position = cursorAt(phase);
      cursor.setAttribute("cx", position.x.toFixed(2));
      cursor.setAttribute("cy", position.y.toFixed(2));
      drawArrow(
        arrow,
        arrowHead,
        position,
        velocityAt(cursorAt, phase, FULL_SPEED),
        CURSOR_ARROW_LENGTH,
      );
    });
  }, [clock]);

  const sentWidth = bubbleWidth(reply);

  return (
    <div className={DEMO_LAYOUT}>
      <NeuralPopulation
        clock={clock}
        intentAt={intentAt}
        gripLabel="Hand squeeze · click"
        className={DEMO_NEURAL}
      />
      <svg
        ref={svgRef}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`A tablet messaging app. The decoded cursor selects the keys of "${reply}", then Send, in reply to "${message}"`}
        className={DEMO_SCENE}
      >
        <rect
          x={10}
          y={10}
          width={WIDTH - 20}
          height={HEIGHT - 20}
          rx={16}
          fill="white"
          strokeWidth={1.25}
          className="stroke-rule"
        />
        <rect
          x={THREAD_LEFT}
          y={36}
          width={bubbleWidth(message)}
          height={BUBBLE_HEIGHT}
          rx={BUBBLE_HEIGHT / 2}
          className="fill-mist"
        />
        <text x={THREAD_LEFT + 14} y={56} fontSize={13} className="fill-ink">
          {message}
        </text>
        <g ref={sentRef} style={{ opacity: 0 }}>
          <rect
            x={THREAD_RIGHT - sentWidth}
            y={78}
            width={sentWidth}
            height={BUBBLE_HEIGHT}
            rx={BUBBLE_HEIGHT / 2}
            fill={DATA_COLORS.blue}
          />
          <text x={THREAD_RIGHT - sentWidth + 14} y={98} fontSize={13} fill="white">
            {reply}
          </text>
        </g>

        <rect
          {...FIELD}
          rx={FIELD.height / 2}
          fill="white"
          strokeWidth={1}
          className="stroke-rule"
        />
        <text
          ref={placeholderRef}
          x={FIELD.x + 16}
          y={FIELD.y + 21}
          fontSize={13}
          className="fill-ink-faint"
        >
          Message
        </text>
        <text ref={typedRef} x={FIELD.x + 16} y={FIELD.y + 21} fontSize={13} className="fill-ink">
          {Array.from(reply, (letter, index) => (
            <tspan key={index} style={{ opacity: 0 }}>
              {letter}
            </tspan>
          ))}
        </text>
        <rect
          data-send
          {...SEND}
          rx={SEND.height / 2}
          fill={VELOCITY_COLOR}
          fillOpacity={0}
          stroke={DATA_COLORS.blue}
          strokeWidth={1.25}
        />
        <text
          x={SEND.x + SEND.width / 2}
          y={SEND.y + 21}
          fontSize={13}
          fontWeight={600}
          textAnchor="middle"
          fill={DATA_COLORS.blue}
        >
          Send
        </text>

        {Array.from(KEYS, ([letter, key]) => (
          <g key={letter}>
            <rect
              data-key={letter}
              x={key.x}
              y={key.y}
              width={KEY.width}
              height={KEY.height}
              rx={4}
              fill={VELOCITY_COLOR}
              fillOpacity={0}
              strokeWidth={1}
              className="stroke-rule"
            />
            <text
              x={key.x + KEY.width / 2}
              y={key.y + KEY.height / 2 + 4.5}
              fontSize={12}
              textAnchor="middle"
              className="fill-ink-soft"
            >
              {letter}
            </text>
          </g>
        ))}

        <line
          ref={arrowRef}
          stroke={VELOCITY_COLOR}
          strokeWidth={2}
          strokeLinecap="round"
          style={{ opacity: 0 }}
        />
        <path ref={arrowHeadRef} d={ARROW_HEAD} fill={VELOCITY_COLOR} style={{ opacity: 0 }} />
        <circle
          ref={cursorRef}
          cx={HOME.x}
          cy={HOME.y}
          r={6}
          stroke="white"
          strokeWidth={1.5}
          className="fill-cobalt"
        />
      </svg>
    </div>
  );
}
