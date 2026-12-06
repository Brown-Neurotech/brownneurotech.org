import FigureCanvas, { INK, INK_FAINT, INK_SOFT, LIVE, Note } from "./FigureCanvas";
import { RECORDING, SPAN, tracePath } from "./signal-data";

const LEFT = 66;
const TRACE_Y = 62;
const THRESHOLD = 9;

const FEATURED = RECORDING[2];

/** Feature-extraction network: eight channels in, three learned features out. */
const NET = { top: 150, bottom: 366, xs: [LEFT + 24, 236, 372, 500], sizes: [8, 6, 4, 3] };
const FEATURES = ["F1", "F2", "F3"];

type Node = { x: number; y: number };

const LAYERS: Node[][] = NET.sizes.map((size, layer) => {
  const height = NET.bottom - NET.top;
  const gap = Math.min(height / (NET.sizes[0] - 1), 44);
  const start = NET.top + (height - gap * (size - 1)) / 2;
  return Array.from({ length: size }, (_, i) => ({ x: NET.xs[layer], y: start + i * gap }));
});

/**
 * Pseudo-weight for an edge, fixed by its position so every render matches.
 * Strong edges are drawn in the live colour to suggest what the network kept.
 */
function weight(layer: number, from: number, to: number) {
  const value = Math.sin(layer * 12.9898 + from * 78.233 + to * 37.719) * 43758.5453;
  return value - Math.floor(value);
}

const EDGES = LAYERS.slice(0, -1).flatMap((nodes, layer) =>
  nodes.flatMap((from, i) =>
    LAYERS[layer + 1].map((to, j) => ({ layer, from, to, weight: weight(layer, i, j) })),
  ),
);

/** Step 2: one channel filtered, then all eight fed to a network that extracts features. */
export default function ProcessFigure() {
  return (
    <FigureCanvas label="A filtered voltage trace above a neural network that takes eight channels in and outputs three extracted features">
      <Note x={LEFT - 12} y={TRACE_Y + 3} anchor="end">
        {FEATURED.label}
      </Note>
      <path
        d={tracePath(FEATURED.raw, LEFT, TRACE_Y)}
        stroke={INK_SOFT}
        strokeOpacity=".55"
        strokeWidth="1"
      />
      <path
        data-draw
        d={tracePath(FEATURED.filtered, LEFT, TRACE_Y)}
        pathLength={1}
        strokeDasharray={1}
        stroke={INK}
        strokeWidth="1.3"
      />
      <g data-fade>
        <path
          d={`M${LEFT} ${TRACE_Y + THRESHOLD}H${LEFT + SPAN}`}
          stroke={LIVE}
          strokeDasharray="4 4"
        />
        <Note x={LEFT + SPAN} y={TRACE_Y - 24} anchor="end" fill={INK_FAINT}>
          Raw, filtered
        </Note>
      </g>

      <path d={`M${LEFT} 112H${LEFT + SPAN}`} stroke={INK} strokeOpacity=".15" />
      <Note x={LEFT} y={130}>
        Feature extraction
      </Note>

      {EDGES.map(({ layer, from, to, weight: w }) => {
        const strong = w > 0.82;
        return (
          <path
            key={`${layer}-${from.y}-${to.y}`}
            data-edge
            data-layer={layer}
            d={`M${from.x} ${from.y.toFixed(1)}L${to.x} ${to.y.toFixed(1)}`}
            pathLength={1}
            strokeDasharray={1}
            stroke={strong ? LIVE : INK}
            strokeOpacity={strong ? 0.9 : (0.1 + w * 0.22).toFixed(2)}
            strokeWidth={strong ? 1.4 : 0.8}
          />
        );
      })}

      {LAYERS.map((nodes, layer) =>
        nodes.map((node, i) => (
          <g key={`${layer}-${i}`}>
            <circle
              data-node
              data-layer={layer}
              cx={node.x}
              cy={node.y.toFixed(1)}
              r={layer === 0 ? 5 : 6.5}
              fill={layer === LAYERS.length - 1 ? LIVE : "#fff"}
              stroke={layer === LAYERS.length - 1 ? LIVE : INK}
              strokeWidth="1.2"
            />
            {layer === 0 && (
              <Note x={node.x - 14} y={node.y + 3} anchor="end">
                {RECORDING[i].label}
              </Note>
            )}
            {layer === LAYERS.length - 1 && (
              <Note x={node.x + 14} y={node.y + 3} fill={LIVE}>
                {FEATURES[i]}
              </Note>
            )}
          </g>
        )),
      )}

      <Note x={NET.xs[1]} y={387} anchor="middle" fill={INK_FAINT}>
        Hidden
      </Note>
      <Note x={NET.xs[2]} y={387} anchor="middle" fill={INK_FAINT}>
        Hidden
      </Note>
      <Note x={NET.xs[3]} y={387} anchor="middle" fill={INK_FAINT}>
        Features
      </Note>
      <Note x={NET.xs[0]} y={387} anchor="middle" fill={INK_FAINT}>
        Channels
      </Note>
    </FigureCanvas>
  );
}
