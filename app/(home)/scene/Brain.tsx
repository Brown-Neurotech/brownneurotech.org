"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { BrainModel } from "./brain/geometry";
import type { BrainPlacement } from "./brain/placement";
import { brainOpacity, type Stage } from "./stage";

const INK = "#5A86BE";
const INK_OPACITY = 0.45;

type BrainProps = {
  model: BrainModel;
  placement: BrainPlacement;
  stage: React.RefObject<Stage>;
};

const ignoreRaycast = () => {};

/**
 * The procedural brain, a matte surface lit by <AmbientLights>. Fades with the
 * stage so only the array remains up close.
 */
export default function Brain({ model, placement, stage }: BrainProps) {
  const group = useRef<THREE.Group>(null);
  const fill = useRef<THREE.MeshLambertMaterial>(null);
  const ink = useRef<THREE.LineBasicMaterial>(null);

  useEffect(() => model.dispose, [model]);

  useFrame(() => {
    const opacity = brainOpacity(stage.current.progress);
    if (group.current) group.current.visible = opacity > 0.01;
    if (fill.current) fill.current.opacity = opacity;
    if (ink.current) ink.current.opacity = opacity * INK_OPACITY;
  });

  return (
    <group
      ref={group}
      position={placement.position}
      quaternion={placement.quaternion}
      scale={placement.scale}
    >
      <mesh geometry={model.fill} raycast={ignoreRaycast} renderOrder={1}>
        <meshLambertMaterial
          ref={fill}
          vertexColors
          transparent
          polygonOffset
          polygonOffsetFactor={1}
          polygonOffsetUnits={1}
        />
      </mesh>
      <lineSegments
        geometry={model.lines}
        raycast={ignoreRaycast}
        renderOrder={2}
      >
        <lineBasicMaterial
          ref={ink}
          color={INK}
          transparent
          toneMapped={false}
        />
      </lineSegments>
    </group>
  );
}
