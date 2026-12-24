"use client";

import { useEffect, useRef } from "react";
import {
  BIN_PX,
  DECODER_INPUTS,
  LOOP_PX,
  SCROLL_PX_PER_SECOND,
  createRandom,
  getSimulation,
} from "./simulation";
import { DATA_COLORS, SURFACE } from "./palette";
import { approach, type Clock } from "./timeline";

const LAYERS = [DECODER_INPUTS, 7, 4];
const LAYER_COLORS = [DATA_COLORS.blue, DATA_COLORS.teal, DATA_COLORS.green];
const WIDTH = 600;
const HEIGHT = 300;
const LAYER_X = [90, 300, 510];
const NODE_SPACING = 38;
const NODE_RADIUS = 8;
/** Seconds each layer takes to follow the one before it; the lag reads as propagation. */
const LAYER_RESPONSE = [0.35, 0.6, 0.9];
/** Where in the visible heatmap the decoder reads its features, in CSS pixels. */
const READ_POSITION_PX = 720;
const EDGE_OPACITY = { idle: 0.1, active: 0.75 };

const random = createRandom(7);
const WEIGHTS = LAYERS.slice(1).map((size, layer) =>
  Array.from({ length: size }, () =>
    Array.from({ length: LAYERS[layer] }, () => (random() * 2 - 1) * 1.6),
  ),
);

const NODES = LAYERS.map((size, layer) =>
  Array.from({ length: size }, (_, index) => ({
    x: LAYER_X[layer],
    y: HEIGHT / 2 + (index - (size - 1) / 2) * NODE_SPACING,
  })),
);

const EDGES = WEIGHTS.flatMap((layer, from) =>
  layer.flatMap((row, target) =>
    row.map((weight, source) => ({ from, source, target, weight })),
  ),
);

const sigmoid = (value: number) => 1 / (1 + Math.exp(-value));

/** Activation of `layer` (1 or 2) given the values shown in the layer before it. */
function activate(layer: number, previous: number[]) {
  const sums = WEIGHTS[layer - 1].map(
    (row) =>
      row.reduce(
        (sum, weight, source) => sum + weight * (previous[source] * 2 - 1),
        0,
      ) / Math.sqrt(row.length),
  );
  if (layer < LAYERS.length - 1) return sums.map((sum) => sigmoid(sum * 2));
  const exponents = sums.map((sum) => Math.exp(sum * 3));
  const largest = Math.max(...exponents);
  return exponents.map((value) => value / largest);
}

export default function DecoderNetwork({ clock }: { clock: Clock }) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const nodes = Array.from(
      svg.querySelectorAll<SVGCircleElement>("[data-node]"),
    );
    const edges = Array.from(
      svg.querySelectorAll<SVGLineElement>("[data-edge]"),
    );
    const { decoderInputs } = getSimulation();
    const shown = LAYERS.map((size) => new Array<number>(size).fill(0));

    return clock.subscribe((time, delta) => {
      const position =
        (time * SCROLL_PX_PER_SECOND + READ_POSITION_PX) % LOOP_PX;
      const bin = Math.floor(position / BIN_PX);
      const inputs = decoderInputs.map((input) => sigmoid(input[bin] * 1.6));

      // Each layer follows the displayed values of the one before, so activity
      // visibly travels from inputs to outputs.
      shown.forEach((layer, index) => {
        const target = index === 0 ? inputs : activate(index, shown[index - 1]);
        layer.forEach((value, node) => {
          layer[node] = approach(
            value,
            target[node],
            delta,
            LAYER_RESPONSE[index],
          );
        });
      });

      let n = 0;
      shown.forEach((layer) =>
        layer.forEach((value) =>
          nodes[n++].setAttribute("fill-opacity", value.toFixed(3)),
        ),
      );
      EDGES.forEach((edge, index) => {
        const strength =
          shown[edge.from][edge.source] *
          Math.min(1, Math.abs(edge.weight) / 1.6);
        const opacity =
          EDGE_OPACITY.idle +
          (EDGE_OPACITY.active - EDGE_OPACITY.idle) * strength ** 2;
        edges[index].setAttribute("stroke-opacity", opacity.toFixed(3));
      });
    });
  }, [clock]);

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label="A three-layer neural network whose nodes brighten as simulated features pass from the input layer to the outputs"
      className="block h-full w-full"
    >
      {EDGES.map((edge, index) => {
        const start = NODES[edge.from][edge.source];
        const end = NODES[edge.from + 1][edge.target];
        return (
          <line
            key={index}
            data-edge
            x1={start.x}
            y1={start.y}
            x2={end.x}
            y2={end.y}
            stroke={LAYER_COLORS[edge.from]}
            strokeWidth={1}
            strokeOpacity={EDGE_OPACITY.idle}
          />
        );
      })}
      {NODES.flatMap((layer, layerIndex) =>
        layer.map((node, index) => (
          <g key={`${layerIndex}-${index}`}>
            {/* Opaque backing so connections don't show through a partly filled node. */}
            <circle cx={node.x} cy={node.y} r={NODE_RADIUS} fill={SURFACE} />
            <circle
              data-node
              cx={node.x}
              cy={node.y}
              r={NODE_RADIUS}
              fill={LAYER_COLORS[layerIndex]}
              stroke={LAYER_COLORS[layerIndex]}
              strokeWidth={1.5}
              fillOpacity={0}
            />
          </g>
        )),
      )}
    </svg>
  );
}
