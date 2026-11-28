"use client";

import { useEffect, useRef } from "react";

const SPACING = 14;
const DOT = [124, 167, 208] as const;
const QUIET_FALLOFF = SPACING * 3;
const ACTIVE_RADIUS = 80;

/**
 * Fills its positioned parent, which also receives the pointer events. Descendants of
 * the parent marked `data-quiet` dim the dots behind them.
 */
export default function ElectrodeField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !container || !ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let xs = new Float32Array(0);
    let ys = new Float32Array(0);
    let radius = new Float32Array(0);
    let alpha = new Float32Array(0);
    let active = new Float32Array(0);
    let pointer: { x: number; y: number } | null = null;
    let frame = 0;
    let last = 0;

    function layout() {
      const rect = container!.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      const quiet = Array.from(container!.querySelectorAll("[data-quiet]"), (el) => {
        const r = el.getBoundingClientRect();
        return { left: r.left - rect.left, right: r.right - rect.left, top: r.top - rect.top, bottom: r.bottom - rect.top };
      });

      const cols = Math.ceil(width / SPACING);
      const rows = Math.ceil(height / SPACING);
      const originX = (width - (cols - 1) * SPACING) / 2;
      const originY = (height - (rows - 1) * SPACING) / 2;
      const count = cols * rows;
      xs = new Float32Array(count);
      ys = new Float32Array(count);
      radius = new Float32Array(count);
      alpha = new Float32Array(count);
      let n = 0;

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const x = originX + col * SPACING;
          const y = originY + row * SPACING;

          let distance = Infinity;
          for (const r of quiet) {
            const dx = Math.max(r.left - x, 0, x - r.right);
            const dy = Math.max(r.top - y, 0, y - r.bottom);
            distance = Math.min(distance, Math.hypot(dx, dy));
          }
          const open = smooth(Math.min(distance / QUIET_FALLOFF, 1));
          const density = clusterDensity(col, row) * (0.2 + 0.8 * open);
          const isolated = hash(col, row, 4) < 0.01;
          if (hash(col, row, 3) >= density && !isolated) continue;

          const strength = Math.max(density, 0.15);
          xs[n] = x;
          ys[n] = y;
          radius[n] = 1 + 1.5 * strength * (0.7 + 0.3 * hash(col, row, 5));
          alpha[n] = (0.12 + 0.4 * strength) * (0.35 + 0.65 * open);
          n++;
        }
      }
      xs = xs.subarray(0, n);
      ys = ys.subarray(0, n);
      radius = radius.subarray(0, n);
      alpha = alpha.subarray(0, n);
      active = new Float32Array(n);
      draw();
    }

    function draw() {
      ctx!.clearRect(0, 0, width, height);
      ctx!.fillStyle = `rgb(${DOT[0]}, ${DOT[1]}, ${DOT[2]})`;
      for (let i = 0; i < xs.length; i++) {
        ctx!.globalAlpha = Math.min(alpha[i] + active[i] * 0.35, 1);
        ctx!.beginPath();
        ctx!.arc(xs[i], ys[i], radius[i], 0, Math.PI * 2);
        ctx!.fill();
      }
      ctx!.globalAlpha = 1;
    }

    function tick(now: number) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const ease = 1 - Math.exp(-dt * 8);
      let moving = false;

      for (let i = 0; i < xs.length; i++) {
        let target = 0;
        if (pointer) {
          const d = Math.hypot(xs[i] - pointer.x, ys[i] - pointer.y);
          if (d < ACTIVE_RADIUS * 2) target = Math.exp(-((d / ACTIVE_RADIUS) ** 2) * 2.5);
        }
        active[i] += (target - active[i]) * ease;
        if (Math.abs(target - active[i]) > 0.002) moving = true;
      }

      draw();
      frame = moving || pointer ? requestAnimationFrame(tick) : 0;
    }

    function start() {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }

    function onPointerMove(event: PointerEvent) {
      if (event.pointerType === "touch" || reducedMotion.matches) return;
      const rect = container!.getBoundingClientRect();
      pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      start();
    }

    function onPointerLeave() {
      pointer = null;
      start();
    }

    const resizeObserver = new ResizeObserver(layout);
    resizeObserver.observe(container);
    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerleave", onPointerLeave);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

// Probability that a grid site holds a dot. Two octaves of value noise, thresholded so
// most of the grid is empty and dots gather in irregular clumps with scattered edges.
// Deterministic, so the pattern is identical on every render.
function clusterDensity(col: number, row: number) {
  const value = 0.6 * noise(col / 7, row / 6, 1) + 0.4 * noise(col / 3, row / 3, 2);
  return 0.9 * smooth(Math.min(Math.max((value - 0.56) / 0.26, 0), 1));
}

function noise(x: number, y: number, seed: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = smooth(x - xi);
  const fy = smooth(y - yi);
  const a = hash(xi, yi, seed);
  const b = hash(xi + 1, yi, seed);
  const c = hash(xi, yi + 1, seed);
  const d = hash(xi + 1, yi + 1, seed);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

function hash(x: number, y: number, seed: number) {
  let h = (x * 374761393 + y * 668265263 + seed * 982451653) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smooth(t: number) {
  return t * t * (3 - 2 * t);
}
