"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { ambientTime, BANDS, bandAngle, bandStrength } from "@/lib/ambient";

/** Peak intensity of one coloured band light on the brain. */
const BAND_INTENSITY = 1.8;
/** How quickly a band light follows its band, per second; low keeps changes gradual. */
const FOLLOW = 1.2;
const DISTANCE = 100;

/**
 * Lights the scene with neutral white plus one soft light per ambient band.
 * Each band light shines from the side its band is travelling from, as seen on
 * screen, and brightens as the band passes behind the figure.
 */
export default function AmbientLights({
  reducedMotion,
}: {
  reducedMotion: boolean;
}) {
  const lights = useRef<(THREE.DirectionalLight | null)[]>([]);
  const anchor = useRef({ x: 0, y: 0 });
  const right = useRef(new THREE.Vector3());
  const up = useRef(new THREE.Vector3());
  const toward = useRef(new THREE.Vector3());
  const canvas = useThree((state) => state.gl.domElement);

  // Where the figure sits in the hero, in the background's coordinates.
  useEffect(() => {
    const measure = () => {
      const own = canvas.getBoundingClientRect();
      const hero =
        canvas.closest("[data-ambient-root]")?.getBoundingClientRect() ?? own;
      anchor.current = {
        x: own.left + own.width / 2 - hero.left,
        y: own.top + own.height / 2 - hero.top,
      };
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [canvas]);

  useFrame(({ camera }, delta) => {
    const t = ambientTime(reducedMotion);
    camera.matrixWorld.extractBasis(right.current, up.current, toward.current);

    BANDS.forEach((band, index) => {
      const light = lights.current[index];
      if (!light) return;

      const angle = bandAngle(band, t);
      light.position
        .copy(right.current)
        .multiplyScalar(-Math.cos(angle))
        .addScaledVector(up.current, Math.sin(angle))
        .addScaledVector(toward.current, 0.9)
        .setLength(DISTANCE);

      const target =
        bandStrength(band, anchor.current.x, anchor.current.y, t) *
        BAND_INTENSITY;
      light.intensity = reducedMotion
        ? target
        : THREE.MathUtils.damp(light.intensity, target, FOLLOW, delta);
    });
  });

  return (
    <>
      <ambientLight intensity={1.1} />
      <hemisphereLight args={["#FFFFFF", "#DCE4EE", 0.8]} />
      <directionalLight position={[-40, 90, 60]} intensity={1.3} />
      {BANDS.map((band, index) => (
        <directionalLight
          key={index}
          ref={(light) => {
            lights.current[index] = light;
          }}
          color={`rgb(${band.color.join(",")})`}
          intensity={0}
        />
      ))}
    </>
  );
}
