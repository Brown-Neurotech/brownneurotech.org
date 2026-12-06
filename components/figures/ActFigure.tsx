import FigureCanvas, { INK, INK_FAINT, INK_SOFT, LIVE, Note } from "./FigureCanvas";

/**
 * Step 4: one decoded command stream, three things it can drive: a game, a robotic
 * arm, and text. Everything is drawn in its finished state; the timeline in
 * animations.ts replays the run from the start.
 */

/**
 * The arm is drawn lying flat along +X and posed with two rotations, so the
 * animation only ever has to change two angles.
 */
export const ARM = {
  shoulder: { x: 150, y: 318 },
  elbow: { x: 300, y: 318 },
  wrist: { x: 430, y: 318 },
  /** Resting pose, before the command arrives. */
  rest: { shoulder: -104, elbow: 128 },
  /** Reaching pose: the gripper closes on the target. */
  reach: { shoulder: -62, elbow: 75 },
} as const;

export function armTransforms(shoulder: number, elbow: number) {
  return {
    upper: `rotate(${shoulder.toFixed(2)} ${ARM.shoulder.x} ${ARM.shoulder.y})`,
    fore: `rotate(${elbow.toFixed(2)} ${ARM.elbow.x} ${ARM.elbow.y})`,
  };
}

/** Where the player's ship sits and points once it has reached the goal. */
export const SHIP_END = { x: 246, y: 128, angle: -52 };

export function shipTransform(x: number, y: number, angle: number) {
  return `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)})`;
}

const POSE = armTransforms(ARM.reach.shoulder, ARM.reach.elbow);
const TARGET = { x: 369, y: 220 };

const PANEL = { top: 98, height: 196 };
const GAME = { x: 40, width: 232 };
const ROBOT = { x: 288, width: 232 };
const TEXT = { x: 40, y: 308, width: 480, height: 58 };

/** Route the ship flies: around the obstacles, through the pickups, to the goal. */
const TRACK = "M64 266C104 268 98 214 134 208S176 252 204 224S212 152 246 128";
const OBSTACLES = [
  { x: 112, y: 232, w: 34, h: 34 },
  { x: 150, y: 152, w: 30, h: 44 },
  { x: 222, y: 198, w: 30, h: 30 },
  { x: 70, y: 146, w: 40, h: 26 },
];
const PICKUPS = [
  { x: 101, y: 226 },
  { x: 158, y: 222 },
  { x: 213, y: 184 },
];

const TYPED = "hello, world".split("");

function Panel({ x, width, title }: { x: number; width: number; title: string }) {
  return (
    <>
      <rect x={x} y={PANEL.top} width={width} height={PANEL.height} fill="#fff" stroke={INK} strokeOpacity=".45" />
      <path d={`M${x} ${PANEL.top + 22}h${width}`} stroke={INK} strokeOpacity=".18" />
      <Note x={x + 10} y={PANEL.top + 15} fill={INK}>
        {title}
      </Note>
    </>
  );
}

export default function ActFigure() {
  const { shoulder, elbow, wrist } = ARM;

  return (
    <FigureCanvas label="A decoded command drives three outputs: a ship steering through a game level, a robotic arm reaching a target, and text being typed">
      {/* Command bus feeding every output */}
      <Note x={40} y={46}>
        Decoded command
      </Note>
      <g data-fade>
        <path d="M40 66h56" stroke={LIVE} strokeWidth="2" />
        <path d="M90 60l7 6-7 6" stroke={LIVE} strokeWidth="2" />
        <Note x={108} y={69} fill={LIVE}>
          v = (0.62, 0.50)
        </Note>
        <path
          d={`M240 66H404M156 66v32M404 66v32M240 66h-84M280 66v228M280 294v14`}
          stroke={LIVE}
          strokeOpacity=".45"
          strokeDasharray="3 4"
        />
      </g>

      {/* Output 1: game */}
      <Panel x={GAME.x} width={GAME.width} title="Game" />
      <Note x={GAME.x + GAME.width - 10} y={PANEL.top + 15} anchor="end">
        Score 0420
      </Note>
      {OBSTACLES.map((block) => (
        <rect
          key={`${block.x}-${block.y}`}
          x={block.x}
          y={block.y}
          width={block.w}
          height={block.h}
          fill="#DEEBFA"
          stroke={INK}
          strokeOpacity=".6"
        />
      ))}
      <path d={TRACK} stroke={INK} strokeOpacity=".2" strokeDasharray="2 5" />
      <path
        data-draw
        data-track
        d={TRACK}
        pathLength={1}
        strokeDasharray={1}
        stroke={LIVE}
        strokeWidth="1.6"
      />
      {PICKUPS.map((pickup) => (
        <path
          key={pickup.x}
          data-pickup
          d={`M${pickup.x} ${pickup.y - 6}l6 6-6 6-6-6Z`}
          fill={LIVE}
          stroke="none"
        />
      ))}
      <circle cx={SHIP_END.x} cy={SHIP_END.y} r="15" stroke={INK} strokeDasharray="3 4" />
      <g data-ship transform={shipTransform(SHIP_END.x, SHIP_END.y, SHIP_END.angle)}>
        <path d="M11 0L-8 -7L-4 0L-8 7Z" fill={INK} stroke={INK} strokeWidth="1" />
      </g>
      <Note x={GAME.x + 10} y={PANEL.top + PANEL.height - 9}>
        P1 · no hands
      </Note>

      {/* Output 2: robotic arm, drawn at full size and scaled into its panel */}
      <Panel x={ROBOT.x} width={ROBOT.width} title="Robot arm" />
      <g transform="translate(226 78) scale(0.56)">
        <path d="M130 352H500" stroke={INK} strokeOpacity=".5" strokeWidth="1.6" />
        <path d={`M${shoulder.x - 34} 352v-18h68v18`} fill="#fff" stroke={INK} strokeWidth="1.8" />
        <rect x={TARGET.x - 13} y={TARGET.y - 13} width="26" height="26" fill="#DEEBFA" stroke={INK} strokeWidth="1.8" />
        <circle data-ping cx={TARGET.x} cy={TARGET.y} r="28" stroke={LIVE} strokeWidth="1.8" strokeDasharray="4 5" />
        <path d={`M${TARGET.x} ${TARGET.y + 14}V352`} stroke={INK} strokeOpacity=".3" strokeDasharray="4 5" strokeWidth="1.6" />

        <g data-upper transform={POSE.upper}>
          <path
            d={`M${shoulder.x} ${shoulder.y - 11}H${elbow.x}a11 11 0 0 1 0 22H${shoulder.x}a11 11 0 0 1 0-22Z`}
            fill="#EDF4FB"
            stroke={INK}
            strokeWidth="2"
          />
          <g data-fore transform={POSE.fore}>
            <path
              d={`M${elbow.x} ${elbow.y - 8}H${wrist.x}a8 8 0 0 1 0 16H${elbow.x}a8 8 0 0 1 0-16Z`}
              fill="#DEEBFA"
              stroke={INK}
              strokeWidth="2"
            />
            <path
              d={`M${wrist.x} ${wrist.y}h10M${wrist.x + 10} ${wrist.y - 16}v32M${wrist.x + 10} ${wrist.y - 16}h22M${wrist.x + 10} ${wrist.y + 16}h22`}
              stroke={INK}
              strokeWidth="2.6"
            />
            <circle cx={elbow.x} cy={elbow.y} r="5" fill="#fff" stroke={INK} strokeWidth="2" />
            <circle cx={wrist.x} cy={wrist.y} r="3.5" fill="#fff" stroke={INK} strokeWidth="2" />
          </g>
          <circle cx={shoulder.x} cy={shoulder.y} r="6.5" fill={INK_SOFT} stroke={INK} strokeWidth="2" />
        </g>
      </g>
      <Note x={ROBOT.x + 10} y={PANEL.top + PANEL.height - 9}>
        2 joints · reach
      </Note>

      {/* Output 3: text */}
      <rect x={TEXT.x} y={TEXT.y} width={TEXT.width} height={TEXT.height} fill="#fff" stroke={INK} strokeOpacity=".45" />
      <Note x={TEXT.x + 10} y={TEXT.y + 15} fill={INK}>
        Text
      </Note>
      {TYPED.map((letter, index) => (
        <text
          key={index}
          data-key
          x={TEXT.x + 64 + index * 17}
          y={TEXT.y + 40}
          fill={INK}
          stroke="none"
          className="font-mono text-[22px]"
        >
          {letter}
        </text>
      ))}
      <rect
        data-fade
        x={TEXT.x + 64 + TYPED.length * 17 + 2}
        y={TEXT.y + 22}
        width="10"
        height="22"
        fill={LIVE}
        stroke="none"
      />
      <Note x={TEXT.x + TEXT.width - 10} y={TEXT.y + 15} anchor="end">
        12 characters
      </Note>

      <Note x={520} y={387} anchor="end" fill={INK_FAINT}>
        One command, three outputs
      </Note>
    </FigureCanvas>
  );
}
