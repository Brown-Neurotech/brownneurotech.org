/**
 * Colors for the scientific figures only, kept apart from the site's brand palette.
 * Muted hues in the spirit of neuroscience papers and plotting libraries.
 */

export const DATA_COLORS = {
  blue: "#3266A8",
  teal: "#168B8B",
  green: "#6B9F64",
  ochre: "#B08C48",
  terracotta: "#B56555",
  violet: "#776DA6",
  cyan: "#438FAE",
  slate: "#52677C",
};

export const HEATMAP_STOPS = [
  "#352A87",
  "#31569C",
  "#287EA5",
  "#159B9B",
  "#36B58B",
  "#78CE62",
  "#DCE45B",
];

/** Marks a decoded result in every output: the newest word, an acquired target, a reach goal. */
export const SPEECH_HIGHLIGHT = "#278B79";

/** Background of the figure boxes; figures that need an opaque backing match it. */
export const SURFACE = "#F7F9FC";

/** 256-entry RGB lookup table interpolated through `HEATMAP_STOPS`. */
export function heatmapTable() {
  const stops = HEATMAP_STOPS.map((hex) =>
    [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)),
  );
  const table = new Uint8ClampedArray(256 * 3);
  for (let i = 0; i < 256; i++) {
    const position = (i / 255) * (stops.length - 1);
    const lower = Math.min(Math.floor(position), stops.length - 2);
    const mix = position - lower;
    for (let c = 0; c < 3; c++) {
      table[i * 3 + c] =
        stops[lower][c] + (stops[lower + 1][c] - stops[lower][c]) * mix;
    }
  }
  return table;
}
