import { ambientNow } from "./motion";

/**
 * Shared ambient light for the homepage hero. The electrode-grid background
 * draws these bands and the 3D scene is lit by them, both reading the same
 * clock, so the brain brightens as a band of colour passes behind it.
 */

export type RGB = [number, number, number];

/** Every motion completes a whole number of cycles in this many seconds, so it loops seamlessly. */
const LOOP = 240;
/** The moment shown, unchanging, to visitors who prefer reduced motion. */
const STILL = 40;
const TAU = Math.PI * 2;

type Band = {
  color: RGB;
  /** Direction of travel, in radians on screen (x right, y down). */
  angle: number;
  sway: number;
  swayCycles: number;
  wavelength: number;
  /** Fronts that pass any point per loop. */
  cycles: number;
  bend: number;
  bendCycles: number;
};

export const BANDS: readonly Band[] = [
  {
    color: [118, 166, 232],
    angle: 0.35,
    sway: 0.25,
    swayCycles: 1,
    wavelength: 620,
    cycles: 12,
    bend: 1.3,
    bendCycles: 3,
  },
  {
    color: [104, 200, 226],
    angle: 2.2,
    sway: 0.3,
    swayCycles: 2,
    wavelength: 760,
    cycles: 9,
    bend: 1.6,
    bendCycles: 2,
  },
  {
    color: [128, 186, 176],
    angle: 4.1,
    sway: 0.2,
    swayCycles: 3,
    wavelength: 540,
    cycles: 10,
    bend: 1.1,
    bendCycles: 4,
  },
];

/** Seconds into the loop, on the page's shared clock. */
export function ambientTime(reducedMotion: boolean) {
  return reducedMotion ? STILL : (ambientNow() / 1000) % LOOP;
}

export function bandAngle(band: Band, t: number) {
  return (
    band.angle +
    band.sway * Math.sin((TAU * band.swayCycles * t) / LOOP + band.angle)
  );
}

/**
 * Strength of a band, 0 to 1, at a point in hero pixels: a soft travelling front
 * whose wavefronts curve as they go, like propagating cortical activity.
 */
export function bandStrength(band: Band, x: number, y: number, t: number) {
  const angle = bandAngle(band, t);
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const along = x * dx + y * dy;
  const across = -x * dy + y * dx;
  const phase =
    TAU * (along / band.wavelength - (band.cycles * t) / LOOP) +
    band.bend * Math.sin(across / 340 + (TAU * band.bendCycles * t) / LOOP);
  return (0.5 + 0.5 * Math.sin(phase)) ** 3;
}
