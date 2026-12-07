import { heatmapTable } from "./palette";
import ScrollingCanvas from "./ScrollingCanvas";
import { BIN_COUNT, getSimulation } from "./simulation";
import type { Clock } from "./timeline";

function drawHeatmap(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
) {
  const { features } = getSimulation();
  const table = heatmapTable();
  const image = new ImageData(BIN_COUNT, features.length);
  features.forEach((row, y) => {
    row.forEach((value, x) => {
      const color = Math.round(value * 255) * 3;
      const pixel = (y * BIN_COUNT + x) * 4;
      image.data[pixel] = table[color];
      image.data[pixel + 1] = table[color + 1];
      image.data[pixel + 2] = table[color + 2];
      image.data[pixel + 3] = 255;
    });
  });

  const source = document.createElement("canvas");
  source.width = BIN_COUNT;
  source.height = features.length;
  source.getContext("2d")?.putImageData(image, 0, 0);

  // Nearest-neighbour scaling keeps every bin and channel row crisp.
  context.imageSmoothingEnabled = false;
  context.drawImage(source, 0, 0, width, height);
}

export default function FeatureHeatmap({
  clock,
  className,
}: {
  clock: Clock;
  className: string;
}) {
  return (
    <div
      role="img"
      aria-label="Heatmap of simulated threshold crossings and spike-band power for 24 channels, scrolling over time"
    >
      <ScrollingCanvas clock={clock} draw={drawHeatmap} className={className} />
    </div>
  );
}
