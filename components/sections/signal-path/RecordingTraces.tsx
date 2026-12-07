import { DATA_COLORS } from "./palette";
import ScrollingCanvas from "./ScrollingCanvas";
import { TRACE_CHANNELS, getSimulation } from "./simulation";
import type { Clock } from "./timeline";

/** Largest trough, as a share of one channel's row height. */
const TRACE_GAIN = 0.42;

function drawTraces(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
) {
  const { traces } = getSimulation();
  const rowHeight = height / TRACE_CHANNELS;
  const gain = rowHeight * TRACE_GAIN;
  context.strokeStyle = DATA_COLORS.blue;
  context.lineWidth = 1;
  context.lineJoin = "round";

  traces.forEach((trace, channel) => {
    const baseline = rowHeight * (channel + 0.5);
    const step = width / trace.length;
    context.beginPath();
    for (let i = 0; i <= trace.length; i++) {
      const y = baseline - trace[i % trace.length] * gain;
      if (i === 0) context.moveTo(0, y);
      else context.lineTo(i * step, y);
    }
    context.stroke();
  });
}

export default function RecordingTraces({
  clock,
  className,
}: {
  clock: Clock;
  className: string;
}) {
  return (
    <div
      role="img"
      aria-label="Ten channels of simulated extracellular voltage scrolling over time, with occasional spikes"
    >
      <ScrollingCanvas clock={clock} draw={drawTraces} className={className} />
    </div>
  );
}
