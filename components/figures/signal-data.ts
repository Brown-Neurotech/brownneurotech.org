/**
 * Synthetic recording shared by the signal-path figures, generated from a fixed
 * seed so server and client render identical markup. Illustrative, not real data.
 */

export const CHANNELS = 8;
/** Trace length in figure units (one unit = one horizontal pixel of the viewBox). */
export const SPAN = 470;
const STEP = 2.5;

function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round = (value: number) => Math.round(value * 10) / 10;

/** Biphasic spike waveform: sharp negative dip, slower positive rebound. */
function spikeAt(distance: number) {
  if (distance < -2 || distance > 9) return 0;
  if (distance < 2) return -Math.exp(-(distance * distance) / 1.6);
  return 0.42 * Math.exp(-Math.pow(distance - 4.5, 2) / 6);
}

export type Channel = {
  /** Channel number on the 100-site array. */
  label: string;
  /** Spike times, in figure units from the start of the trace. */
  spikes: number[];
  /** Voltage samples as [x, y] offsets from the channel baseline; y is up-negative. */
  raw: [number, number][];
  filtered: [number, number][];
};

const random = seeded(2026);
const SITES = [4, 17, 23, 38, 51, 66, 79, 92];

export const RECORDING: Channel[] = SITES.map((site, index) => {
  const rate = 3 + Math.floor(random() * 7);
  const spikes = Array.from({ length: rate }, () => round(14 + random() * (SPAN - 30))).sort(
    (a, b) => a - b,
  );
  const drift = 0.6 + random() * 0.8;
  const phase = random() * Math.PI * 2;

  const raw: [number, number][] = [];
  const filtered: [number, number][] = [];
  for (let x = 0; x <= SPAN; x += STEP) {
    const spike = spikes.reduce((sum, time) => sum + spikeAt(x - time), 0);
    const noise = (random() - 0.5) * 2;
    const wander = Math.sin(x / (38 * drift) + phase) * 3.2 + Math.sin(x / 11 + index) * 1.4;
    raw.push([round(x), round(spike * 13 + noise * 2.6 + wander)]);
    filtered.push([round(x), round(spike * 15 + noise * 0.9)]);
  }

  return { label: `Ch ${String(site).padStart(3, "0")}`, spikes, raw, filtered };
});

/** SVG path for a trace drawn from (x, y). */
export function tracePath(samples: [number, number][], x: number, y: number) {
  return samples
    .map(([dx, dy], i) => `${i === 0 ? "M" : "L"}${round(x + dx)} ${round(y + dy)}`)
    .join("");
}

/** Firing rate per channel, normalised to the busiest channel. */
export const RATES = RECORDING.map(
  (channel) => channel.spikes.length / Math.max(...RECORDING.map((c) => c.spikes.length)),
);
