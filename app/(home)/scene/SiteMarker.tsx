"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import type { Stage } from "./stage";

type SiteMarkerProps = {
  visible: boolean;
  /** Stops the pulse. */
  still: boolean;
  ref: React.Ref<HTMLDivElement>;
};

/**
 * Pulsing ring and caption over the implant site. Plain DOM laid over the canvas
 * (position it in a container that covers the canvas); <SiteTracker> moves it.
 */
export default function SiteMarker({ visible, still, ref }: SiteMarkerProps) {
  return (
    <div
      ref={ref}
      aria-hidden
      className={`pointer-events-none absolute top-0 left-0 transition-opacity duration-500 will-change-transform ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <span
        className={`absolute -top-4 -left-4 size-8 rounded-full border border-signal ${still ? "" : "animate-site-ping"}`}
      />
      <span className="absolute -top-[3px] -left-[3px] size-[6px] rounded-full bg-signal" />
      <span className="absolute top-0 left-6 h-px w-10 bg-cobalt" />
      <span className="absolute -top-[13px] left-[68px] border border-cobalt-mid bg-white/90 px-2 py-1 font-mono text-[11px] whitespace-nowrap text-cobalt tracking-wider">
        Implant site
      </span>
    </div>
  );
}

function moveTo(element: HTMLElement, left: number, top: number) {
  element.style.transform = `translate3d(${left}px, ${top}px, 0)`;
}

type SiteTrackerProps = {
  stage: React.RefObject<Stage>;
  marker: React.RefObject<HTMLDivElement | null>;
};

/**
 * Lives inside the canvas and keeps the DOM marker on the implant site, which is
 * the scene origin moved by the stage's pan. Mount it after the array so the
 * camera has already been updated for the frame.
 */
export function SiteTracker({ stage, marker }: SiteTrackerProps) {
  const point = useRef(new THREE.Vector3());

  useFrame(({ camera, size }) => {
    if (!marker.current) return;
    const { x, y } = point.current.copy(stage.current.shift).project(camera);
    const left = (x * 0.5 + 0.5) * size.width;
    const top = (-y * 0.5 + 0.5) * size.height;
    moveTo(marker.current, left, top);
  });

  return null;
}
