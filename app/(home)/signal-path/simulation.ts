/**
 * Synthetic multichannel recording behind the "How BCIs Work" demo, generated once
 * from a fixed seed. Every series is periodic over one loop, so the scrolling
 * figures never show a seam. Illustrative only: not real neural data.
 */

/** One full demonstration cycle; outputs and scrolling data both repeat on it. */
export const LOOP_SECONDS = 24;
export const SCROLL_PX_PER_SECOND = 50;
export const LOOP_PX = LOOP_SECONDS * SCROLL_PX_PER_SECOND;

const SAMPLES_PER_PX = 2;
const SAMPLES = LOOP_PX * SAMPLES_PER_PX;

const CHANNEL_COUNT = 24;
export const TRACE_CHANNELS = 10;

/** Heatmap time bin width, in CSS pixels. */
export const BIN_PX = 2;
const SAMPLES_PER_BIN = BIN_PX * SAMPLES_PER_PX;
export const BIN_COUNT = LOOP_PX / BIN_PX;
export const DECODER_INPUTS = 5;

const SEED = 2026;
/** Baseline firing rate range, in spikes per pixel of scrolled trace. */
const FIRING_RATE = { min: 1 / 160, max: 1 / 60 };
/** How strongly firing follows the shared slow latent activity. */
const LATENT_TUNING = 0.45;
/** Firing increase during population events, for channels that take part. */
const EVENT_GAIN = 1;
/** Temporal smoothing of each feature, in heatmap bins (standard deviation). */
const FEATURE_SMOOTHING_BINS = { crossings: 9, power: 6 };
const REFRACTORY_SAMPLES = 10;
const BURST_PROBABILITY = 0.1;
const POPULATION_EVENTS = 4;
const POPULATION_EVENT_WIDTH = 60;
const WHITE_NOISE = 0.06;
const COLORED_NOISE = 0.05;

/** Above 1, the top of the colormap is kept for genuinely high activation. */
const COLORMAP_GAMMA = 1.25;

export function createRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Random = () => number;

function gaussian(random: Random) {
  return (
    Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random())
  );
}

function smoothCircular(values: Float32Array, sigma: number) {
  const radius = Math.ceil(sigma * 3);
  const kernel = Array.from({ length: radius * 2 + 1 }, (_, i) =>
    Math.exp(-((i - radius) ** 2) / (2 * sigma * sigma)),
  );
  const total = kernel.reduce((sum, weight) => sum + weight, 0);
  const length = values.length;
  const smoothed = new Float32Array(length);
  for (let i = 0; i < length; i++) {
    let sum = 0;
    for (let k = -radius; k <= radius; k++) {
      sum += values[(i + k + length) % length] * kernel[k + radius];
    }
    smoothed[i] = sum / total;
  }
  return smoothed;
}

/** Sum of sinusoids with whole cycles per loop, scaled to unit variance. */
function loopingWave(random: Random, cycles: number[]) {
  const phases = cycles.map(() => random() * Math.PI * 2);
  const scale = Math.sqrt(2 / cycles.length);
  const wave = new Float32Array(SAMPLES);
  for (let i = 0; i < SAMPLES; i++) {
    let sum = 0;
    cycles.forEach((count, index) => {
      sum += Math.sin((2 * Math.PI * count * i) / SAMPLES + phases[index]);
    });
    wave[i] = sum * scale;
  }
  return wave;
}

function populationEvents(random: Random) {
  const centers = Array.from(
    { length: POPULATION_EVENTS },
    () => random() * SAMPLES,
  );
  const events = new Float32Array(SAMPLES);
  for (let i = 0; i < SAMPLES; i++) {
    for (const center of centers) {
      const raw = Math.abs(i - center);
      const distance = Math.min(raw, SAMPLES - raw);
      events[i] += Math.exp(
        -(distance ** 2) / (2 * POPULATION_EVENT_WIDTH ** 2),
      );
    }
  }
  return events;
}

/** Extracellular waveform: optional small lead-in, sharp trough, slower rebound. */
function spikeTemplate(random: Random) {
  const width = 1.4 + random() * 0.8;
  const leadIn = random() < 0.5 ? 0.12 + random() * 0.1 : 0;
  const rebound = 0.22 + random() * 0.2;
  return (offset: number) => {
    const s = offset / width;
    return (
      -Math.exp(-(s * s) / 1.2) +
      leadIn * Math.exp(-((s + 2.2) ** 2)) +
      rebound * Math.exp(-((s - 3.4) ** 2) / 4.5)
    );
  };
}

type Spike = { sample: number; amplitude: number };

function spikeTrain(
  random: Random,
  drive: (sample: number) => number,
  amplitude: number,
) {
  const baseRate =
    FIRING_RATE.min + random() * (FIRING_RATE.max - FIRING_RATE.min);
  const spikes: Spike[] = [];
  let sample = 0;
  while (sample < SAMPLES) {
    const probability = (baseRate * Math.exp(drive(sample))) / SAMPLES_PER_PX;
    if (random() >= probability) {
      sample++;
      continue;
    }
    spikes.push({ sample, amplitude: amplitude * (0.9 + random() * 0.2) });
    if (random() < BURST_PROBABILITY) {
      const extra = 1 + Math.floor(random() * 2);
      for (let k = 1; k <= extra; k++) {
        sample += 7 + Math.floor(random() * 5);
        spikes.push({
          sample: sample % SAMPLES,
          amplitude: amplitude * 0.85 ** k,
        });
      }
    }
    sample += REFRACTORY_SAMPLES;
  }
  return spikes;
}

function normalizeRow(values: Float32Array) {
  const sorted = Array.from(values).sort((a, b) => a - b);
  const low = sorted[Math.floor(sorted.length * 0.05)];
  const high = sorted[Math.floor(sorted.length * 0.995)];
  return values.map(
    (value) =>
      Math.min(1, Math.max(0, (value - low) / (high - low || 1))) **
      COLORMAP_GAMMA,
  );
}

function zScore(values: Float32Array) {
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const variance =
    values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length;
  const deviation = Math.sqrt(variance) || 1;
  return values.map((value) => (value - mean) / deviation);
}

export type Simulation = {
  /** Broadband voltage per displayed channel, `SAMPLES` long, in arbitrary units. */
  traces: Float32Array[];
  /** Threshold crossings and spike-band power per channel, rows of 0–1 by time bin. */
  features: Float32Array[];
  /** Z-scored feature averages that drive the decoder's input layer, by time bin. */
  decoderInputs: Float32Array[];
};

function generate(): Simulation {
  const random = createRandom(SEED);
  const latents = [
    loopingWave(random, [2, 3, 5, 7]),
    loopingWave(random, [3, 4, 6, 9]),
    loopingWave(random, [1, 5, 8, 11]),
  ];
  const events = populationEvents(random);
  const sharedBaseline = loopingWave(random, [5, 9, 14]);

  const traces: Float32Array[] = [];
  const features: Float32Array[] = [];

  for (let channel = 0; channel < CHANNEL_COUNT; channel++) {
    const weights = latents.map(() => gaussian(random) * LATENT_TUNING);
    const participation = random() < 0.7 ? EVENT_GAIN : 0;
    const drive = (sample: number) =>
      weights.reduce((sum, weight, k) => sum + weight * latents[k][sample], 0) +
      participation * events[sample];

    const template = spikeTemplate(random);
    const spikes = spikeTrain(random, drive, 0.5 + random() * 0.5);

    const colored = smoothCircular(
      Float32Array.from({ length: SAMPLES }, () => gaussian(random)),
      2,
    );
    const highpass = Float32Array.from(
      { length: SAMPLES },
      (_, i) => gaussian(random) * WHITE_NOISE + colored[i] * COLORED_NOISE * 2,
    );
    for (const spike of spikes) {
      for (let offset = -8; offset <= 18; offset++) {
        const index = (spike.sample + offset + SAMPLES) % SAMPLES;
        highpass[index] += spike.amplitude * template(offset);
      }
    }

    const ownBaseline = loopingWave(random, [3, 7, 12, 20]);
    traces.push(
      highpass.map(
        (value, i) =>
          value +
          0.08 * sharedBaseline[i] +
          0.05 * ownBaseline[i] -
          (participation ? 0.12 : 0.04) * events[i],
      ),
    );

    const crossings = new Float32Array(BIN_COUNT);
    for (const spike of spikes)
      crossings[Math.floor(spike.sample / SAMPLES_PER_BIN)] += 1;
    const power = new Float32Array(BIN_COUNT);
    highpass.forEach((value, i) => {
      power[Math.floor(i / SAMPLES_PER_BIN)] +=
        Math.abs(value) / SAMPLES_PER_BIN;
    });
    features.push(
      normalizeRow(smoothCircular(crossings, FEATURE_SMOOTHING_BINS.crossings)),
    );
    features.push(
      normalizeRow(smoothCircular(power, FEATURE_SMOOTHING_BINS.power)),
    );
  }

  const rowsPerInput = Math.ceil(features.length / DECODER_INPUTS);
  const decoderInputs = Array.from({ length: DECODER_INPUTS }, (_, input) => {
    const rows = features.slice(
      input * rowsPerInput,
      (input + 1) * rowsPerInput,
    );
    return zScore(
      Float32Array.from(
        { length: BIN_COUNT },
        (_, bin) => rows.reduce((sum, row) => sum + row[bin], 0) / rows.length,
      ),
    );
  });

  return { traces: traces.slice(0, TRACE_CHANNELS), features, decoderInputs };
}

let simulation: Simulation | null = null;

export function getSimulation() {
  simulation ??= generate();
  return simulation;
}
