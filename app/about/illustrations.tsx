import {
  IllustrationFrame,
  type IllustrationProps,
} from "@/components/illustrations";
import { TRACES } from "@/components/workshop-traces";

const GRID = [0, 1, 2, 3];
/** The column recorded from in each row of the array. */
const RECORDING_COLUMNS = [3, 1, 2, 0];

/** A 4 by 4 electrode array, with the waveform recorded from one site in each row. */
export function RecordingIllustration({ tone, className }: IllustrationProps) {
  return (
    <IllustrationFrame tone={tone} className={className}>
      <rect x="20" y="36" width="88" height="88" rx="4" fill={tone.fills[0]} />
      {GRID.map((row) => {
        const y = 50 + row * 20;
        const recording = RECORDING_COLUMNS[row];
        return (
          <g key={row}>
            <path d={`M${34 + recording * 20} ${y}H122`} opacity=".4" />
            {GRID.map((column) => (
              <circle
                key={column}
                cx={34 + column * 20}
                cy={y}
                r="4"
                fill={column === recording ? tone.ink : tone.fills[1]}
              />
            ))}
            <path
              d={TRACES[row]}
              transform="translate(106 30) scale(.58 .625)"
              vectorEffect="non-scaling-stroke"
            />
          </g>
        );
      })}
    </IllustrationFrame>
  );
}

const LAYERS = [
  { x: 92, nodes: [48, 80, 112] },
  { x: 132, nodes: [32, 64, 96, 128] },
  { x: 172, nodes: [64, 96] },
];

const CONNECTIONS = LAYERS.slice(1).flatMap((layer, index) =>
  LAYERS[index].nodes.flatMap((from) =>
    layer.nodes.map((to) => `M${LAYERS[index].x} ${from}L${layer.x} ${to}`),
  ),
);

/** A decoder: spikes on three channels, a small network, and the cursor path it predicts. */
export function DecoderIllustration({ tone, className }: IllustrationProps) {
  return (
    <IllustrationFrame tone={tone} className={className}>
      {LAYERS[0].nodes.map((y, index) => (
        <path
          key={y}
          d={`M14 ${y}h${10 + index * 9}l3 -9l4 16l3 -7h${32 - index * 9}H${LAYERS[0].x}`}
        />
      ))}
      <path d={CONNECTIONS.join("")} opacity=".35" />
      {LAYERS.flatMap(({ x, nodes }) =>
        nodes.map((y) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="6" fill={tone.fills[1]} />
        )),
      )}
      <path d="M178 64L204 80M178 96L204 80" opacity=".35" />
      <rect x="204" y="48" width="62" height="64" rx="4" fill={tone.fills[0]} />
      <path d="M215 100C219 76 238 92 248 67" strokeDasharray="3 4" />
      <circle cx="215" cy="100" r="2.5" fill={tone.ink} />
      <circle cx="249" cy="63" r="6" fill={tone.fills[2]} />
    </IllustrationFrame>
  );
}
