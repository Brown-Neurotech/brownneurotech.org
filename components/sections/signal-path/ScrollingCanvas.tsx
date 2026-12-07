"use client";

import { useEffect, useRef } from "react";
import { LOOP_PX, SCROLL_PX_PER_SECOND } from "./simulation";
import type { Clock } from "./timeline";

type ScrollingCanvasProps = {
  clock: Clock;
  /** Draws one loop, `LOOP_PX` wide, in CSS pixels. */
  draw: (
    context: CanvasRenderingContext2D,
    width: number,
    height: number,
  ) => void;
  className?: string;
};

/**
 * Renders one loop of data twice, side by side, then only slides the canvas, so
 * scrolling is a GPU transform with no per-frame redraw and no visible seam.
 */
export default function ScrollingCanvas({
  clock,
  draw,
  className = "",
}: ScrollingCanvasProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const frame = frameRef.current;
    const canvas = canvasRef.current;
    if (!frame || !canvas) return;

    let renderedFor = "";
    const render = () => {
      const height = frame.clientHeight;
      const ratio = window.devicePixelRatio || 1;
      const key = `${height}@${ratio}`;
      if (!height || key === renderedFor) return;
      renderedFor = key;

      const loopWidth = Math.round(LOOP_PX * ratio);
      canvas.width = loopWidth * 2;
      canvas.height = Math.round(height * ratio);
      const context = canvas.getContext("2d");
      if (!context) return;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(context, LOOP_PX, height);
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.drawImage(
        canvas,
        0,
        0,
        loopWidth,
        canvas.height,
        loopWidth,
        0,
        loopWidth,
        canvas.height,
      );
    };

    const observer = new ResizeObserver(render);
    observer.observe(frame);
    const unsubscribe = clock.subscribe((time) => {
      const offset = (time * SCROLL_PX_PER_SECOND) % LOOP_PX;
      canvas.style.transform = `translate3d(${-offset}px, 0, 0)`;
    });

    return () => {
      observer.disconnect();
      unsubscribe();
    };
  }, [clock, draw]);

  return (
    <div ref={frameRef} className={`relative overflow-hidden ${className}`}>
      <canvas
        ref={canvasRef}
        className="absolute inset-y-0 left-0 h-full will-change-transform"
        style={{ width: LOOP_PX * 2 }}
      />
    </div>
  );
}
