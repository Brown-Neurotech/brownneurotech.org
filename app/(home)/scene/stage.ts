import * as THREE from "three";

/**
 * Shared, mutable camera state for the hero scene. `progress` runs from 0 (whole
 * brain in view) to 1 (the electrode array fills the frame) and is tweened by GSAP;
 * the derived values are recomputed every frame and read by the scene's parts.
 */
export type Stage = {
  progress: number;
  /** Multiplier on the zoom that fits the array: 1 at the array, tiny at the brain. */
  zoom: number;
  /** World translation that slides the brain's centre to the middle of the view. */
  shift: THREE.Vector3;
};

/** Zoom multiplier at progress 0. Smaller shows the brain smaller. */
const ZOOM_OUT = 0.05;

/** Progress beyond which the array accepts hover and selection. */
export const INTERACTIVE_FROM = 0.92;

export function createStage(progress: number): Stage {
  return { progress, zoom: 1, shift: new THREE.Vector3() };
}

/**
 * Zoom is exponential in progress so the dive feels constant-speed, and the shift
 * is chosen so the implant site travels to the centre of the screen in a straight,
 * evenly paced line (screen offset = shift × zoom, which decays linearly).
 */
export function updateStage(stage: Stage, brainCenter: THREE.Vector3) {
  const remaining = 1 - stage.progress;
  stage.zoom = Math.pow(ZOOM_OUT, remaining);
  stage.shift
    .copy(brainCenter)
    .multiplyScalar((-remaining * ZOOM_OUT) / stage.zoom);
}

/** The brain fades out through the middle of the dive, leaving the array on paper. */
export function brainOpacity(progress: number) {
  return 1 - THREE.MathUtils.smoothstep(progress, 0.45, 0.85);
}

/**
 * The array is implanted tips-down, as it sits in the cortex. As the brain fades
 * it turns over, so up close its electrodes face the viewer. Returns the turn
 * about the X axis: π when implanted, 0 when presented.
 */
export function implantTurn(progress: number) {
  return Math.PI * (1 - THREE.MathUtils.smootherstep(progress, 0.3, 0.82));
}
