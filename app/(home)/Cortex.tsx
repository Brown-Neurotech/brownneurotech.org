"use client";

import { useLayoutEffect, useRef } from "react";
import { mountCortex } from "./cortex-motion";

export default function Cortex() {
  const art = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    if (canvas.current && art.current)
      return mountCortex(canvas.current, art.current);
  }, []);

  return (
    <>
      <div ref={art} className="spectrum-art" aria-hidden="true" />
      <canvas ref={canvas} className="spectrum-marks" aria-hidden="true" />
    </>
  );
}
