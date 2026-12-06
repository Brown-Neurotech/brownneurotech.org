import FigureCanvas, { INK, INK_FAINT, INK_SOFT, LIVE, Note } from "./FigureCanvas";
import { RATES, RECORDING } from "./signal-data";

const BAR_LEFT = 66;
const BAR_MAX = 150;
const BAR_TOP = 70;
const ROW = 32;

const DIAL = { x: 436, y: 196, r: 92 };
/** Decoded direction of intended movement, as a unit-circle fraction of the dial. */
const INTENT = { x: 0.62, y: -0.5 };
const TIP = { x: DIAL.x + INTENT.x * DIAL.r, y: DIAL.y + INTENT.y * DIAL.r };

const TICKS = Array.from({ length: 12 }, (_, i) => {
  const angle = (i / 12) * Math.PI * 2;
  const inner = DIAL.r - (i % 3 === 0 ? 9 : 5);
  const point = (radius: number) =>
    `${(DIAL.x + Math.cos(angle) * radius).toFixed(1)} ${(DIAL.y + Math.sin(angle) * radius).toFixed(1)}`;
  return `M${point(inner)}L${point(DIAL.r)}`;
}).join("");

/** Step 3: firing rates in, intended velocity out. */
export default function DecodeFigure() {
  return (
    <FigureCanvas label="Firing rates from eight channels pass through a decoder that outputs a direction of intended movement">
      <Note x={BAR_LEFT} y={46}>
        Firing rate
      </Note>
      {RECORDING.map((channel, row) => {
        const y = BAR_TOP + row * ROW;
        return (
          <g key={channel.label}>
            <Note x={BAR_LEFT - 12} y={y + 11} anchor="end">
              {channel.label}
            </Note>
            <rect x={BAR_LEFT} y={y} width={BAR_MAX} height="16" stroke={INK} strokeOpacity=".18" />
            <rect
              data-bar
              x={BAR_LEFT}
              y={y}
              width={(RATES[row] * BAR_MAX).toFixed(1)}
              height="16"
              fill={INK_SOFT}
              stroke={INK}
            />
          </g>
        );
      })}

      <g data-fade>
        <path d="M232 196h46" stroke={INK} />
        <path d="M272 190l7 6-7 6" stroke={INK} />
        <rect x="286" y="170" width="52" height="52" fill="#fff" stroke={INK} />
        <Note x={312} y={200} anchor="middle" fill={INK}>
          Model
        </Note>
        <path d="M338 196h-4" stroke={INK} />
      </g>

      <Note x={DIAL.x} y={46} anchor="middle">
        Intended velocity
      </Note>
      <circle cx={DIAL.x} cy={DIAL.y} r={DIAL.r} stroke={INK} strokeOpacity=".5" />
      <circle cx={DIAL.x} cy={DIAL.y} r={DIAL.r / 2} stroke={INK} strokeOpacity=".18" />
      <path
        d={`M${DIAL.x - DIAL.r} ${DIAL.y}h${DIAL.r * 2}M${DIAL.x} ${DIAL.y - DIAL.r}v${DIAL.r * 2}`}
        stroke={INK}
        strokeOpacity=".18"
      />
      <path d={TICKS} stroke={INK} strokeOpacity=".5" />
      <circle cx={DIAL.x} cy={DIAL.y} r="3" fill={INK} />

      <path
        data-draw
        d={`M${DIAL.x} ${DIAL.y}L${TIP.x.toFixed(1)} ${TIP.y.toFixed(1)}`}
        pathLength={1}
        strokeDasharray={1}
        stroke={LIVE}
        strokeWidth="2"
      />
      <g data-fade>
        <circle cx={TIP.x} cy={TIP.y} r="5" fill={LIVE} />
        <circle cx={TIP.x} cy={TIP.y} r="11" stroke={LIVE} strokeOpacity=".4" />
        <Note x={DIAL.x} y={DIAL.y + DIAL.r + 26} anchor="middle" fill={LIVE}>
          v = (0.62, 0.50)
        </Note>
      </g>

      <Note x={BAR_LEFT + 470} y={387} anchor="end" fill={INK_FAINT}>
        Decoder
      </Note>
    </FigureCanvas>
  );
}
