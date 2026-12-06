import FigureCanvas, { INK, INK_FAINT, Note } from "./FigureCanvas";
import { RECORDING, SPAN, tracePath } from "./signal-data";

const LEFT = 66;
const TOP = 44;
const ROW = 43;

/** Step 1: raw voltage from eight electrodes. */
export default function RecordFigure() {
  return (
    <FigureCanvas label="Eight raw voltage traces, one per electrode, each with occasional spikes">
      {RECORDING.map((channel, row) => {
        const y = TOP + row * ROW;
        return (
          <g key={channel.label}>
            <Note x={LEFT - 12} y={y + 3} anchor="end">
              {channel.label}
            </Note>
            <path d={`M${LEFT} ${y}H${LEFT + SPAN}`} stroke={INK} strokeOpacity=".12" />
            <path
              data-draw
              d={tracePath(channel.raw, LEFT, y)}
              pathLength={1}
              strokeDasharray={1}
              stroke={INK}
              strokeWidth="1.1"
            />
          </g>
        );
      })}

      <path d={`M${LEFT} 384h78`} stroke={INK_FAINT} />
      <path d={`M${LEFT} 380v8M${LEFT + 78} 380v8`} stroke={INK_FAINT} />
      <Note x={LEFT + 90} y={387}>
        100 ms
      </Note>
      <Note x={LEFT + SPAN} y={387} anchor="end">
        Raw voltage
      </Note>
    </FigureCanvas>
  );
}
