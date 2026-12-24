import * as THREE from "three";
import type { BrainModel } from "./geometry";

/** Cerebrum length in scene units. The array is 4.2 wide, so the brain dwarfs it. */
const BRAIN_SCALE = 55;
/** Turn about the vertical axis, chosen so the frontal lobe faces the viewer's left. */
const YAW = -2.2;
/**
 * Height of the cortical surface in scene units. The implanted array hangs tips
 * down from its base, so the surface sits just under the base and the shanks are
 * buried in the cortex.
 */
const SURFACE_Y = 0.55;

export type BrainPlacement = {
  position: THREE.Vector3;
  quaternion: THREE.Quaternion;
  scale: number;
  /** Brain centre in the scene, relative to the implant site at the origin. */
  center: THREE.Vector3;
};

/** Seats the brain so its implant site sits under the origin with its normal pointing up. */
export function placeBrain(brain: BrainModel): BrainPlacement {
  const up = new THREE.Vector3(0, 1, 0);
  const quaternion = new THREE.Quaternion()
    .setFromAxisAngle(up, YAW)
    .multiply(new THREE.Quaternion().setFromUnitVectors(brain.normal, up));

  const toScene = (local: THREE.Vector3) =>
    local.clone().multiplyScalar(BRAIN_SCALE).applyQuaternion(quaternion);

  const position = toScene(brain.site)
    .negate()
    .setY(-toScene(brain.site).y + SURFACE_Y);
  const center = toScene(brain.center).add(position);

  return { position, quaternion, scale: BRAIN_SCALE, center };
}
