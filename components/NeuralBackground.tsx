"use client";

import { useAmbientPaused, useReducedMotion } from "@/lib/motion";
import { useEffect, useRef } from "react";
import { ambientTime, BANDS, bandStrength, type RGB } from "@/lib/ambient";

const DOT_SPACING = 32;
const FIELD_STEP = 16;
/** The ambient drift is slow, so ~30fps is plenty; scrolling redraws every frame. */
const FRAME_INTERVAL = 33;

type Variant = {
  /** Fixed to the viewport, drawing the visible part of a page-wide pattern; else fills its parent. */
  fixed: boolean;
  dotRest: RGB;
  dotActive: RGB;
  /** Peak opacity of the light bands, and the dots' resting opacity. */
  bandAlpha: number;
  dotAlpha: number;
  /** How strongly dots brighten as activity passes, from 0 (not at all) to 1. */
  response: number;
};

const VARIANTS = {
  page: {
    fixed: true,
    dotRest: [150, 168, 190],
    dotActive: [20, 75, 155],
    bandAlpha: 0.2,
    dotAlpha: 0.24,
    response: 1,
  },
  footer: {
    fixed: false,
    dotRest: [140, 165, 200],
    dotActive: [160, 190, 225],
    bandAlpha: 0.12,
    dotAlpha: 0.1,
    response: 0.3,
  },
} satisfies Record<string, Variant>;
/** Strength kept behind `data-ambient-quiet` text, and the distance over which it returns. */
const QUIET_FLOOR = 0.3;
const QUIET_FALLOFF = 160;

const WAVE_SPEED = 220;
const WAVE_LIFE = 3.6;
const MAX_WAVES = 8;

type Wave = { x: number; y: number; dx: number; dy: number; born: number };
type Pulse = Omit<Wave, "born">;

const listeners = new Set<(pulse: Pulse) => void>();

/**
 * Sends a directional wave across the electrode grid. Coordinates are viewport
 * (client) pixels; (dx, dy) is the direction the wave travels.
 */
export function emitGridPulse(x: number, y: number, dx: number, dy: number) {
  const length = Math.hypot(dx, dy) || 1;
  const pulse = { x, y, dx: dx / length, dy: dy / length };
  listeners.forEach((listener) => listener(pulse));
}

/**
 * Ambient "recording": the shared light bands (see lib/ambient) travel slowly
 * across the parent, and an electrode dot grid above them lights up where the
 * activity passes, as in a spatial heatmap. Mount it as the first child of the
 * element it should cover.
 *
 * `page` (behind the homepage) is fixed to the viewport and draws the visible
 * part of one page-wide pattern, so it costs the same however long the page is;
 * anything with its own background simply covers it. `footer` fills its parent
 * (which must be positioned) with a quieter version for a dark surface.
 * Elements in the parent marked `data-ambient-quiet` dim it behind them.
 */
export default function NeuralBackground({
  variant = "page",
}: {
  variant?: keyof typeof VARIANTS;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion();
  const paused = useAmbientPaused();
  const still = reducedMotion || paused;
  const { fixed, dotRest, dotActive, bandAlpha, dotAlpha, response }: Variant =
    VARIANTS[variant];

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    const fieldCanvas = document.createElement("canvas");
    const fieldCtx = fieldCanvas.getContext("2d");
    if (!canvas || !root || !ctx || !fieldCtx) return;

    // Everything below is in page coordinates: pixels from the root's top-left.
    // The offset maps them onto the canvas, which is the viewport or the root.
    let viewWidth = 0;
    let viewHeight = 0;
    let rootLeft = 0;
    let rootTop = 0;
    let offsetX = 0;
    let offsetY = 0;
    let cols = 0;
    let pageRows = 0;
    let originX = 0;
    let fieldImage = fieldCtx.createImageData(1, 1);
    let hover = new Float32Array(0);
    let zones: { left: number; right: number; top: number; bottom: number }[] =
      [];
    let pointer: { x: number; y: number } | null = null;
    let visible = true;
    let frame = 0;
    let lastDraw = 0;
    let scrolled = false;
    const waves: Wave[] = [];
    const quietElements = Array.from(
      root.querySelectorAll<HTMLElement>("[data-ambient-quiet]"),
    );

    function locateRoot() {
      const bounds = root!.getBoundingClientRect();
      rootLeft = bounds.left;
      rootTop = bounds.top;
      offsetX = fixed ? rootLeft : 0;
      offsetY = fixed ? rootTop : 0;
      return bounds;
    }

    function measure() {
      const bounds = locateRoot();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      viewWidth = fixed ? window.innerWidth : bounds.width;
      viewHeight = fixed ? window.innerHeight : bounds.height;
      canvas!.width = Math.round(viewWidth * dpr);
      canvas!.height = Math.round(viewHeight * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      fieldCanvas.width = Math.ceil(viewWidth / FIELD_STEP) + 2;
      fieldCanvas.height = Math.ceil(viewHeight / FIELD_STEP) + 2;
      fieldImage = fieldCtx!.createImageData(
        fieldCanvas.width,
        fieldCanvas.height,
      );

      cols = Math.floor(bounds.width / DOT_SPACING);
      pageRows = Math.ceil(bounds.height / DOT_SPACING);
      originX = (bounds.width - (cols - 1) * DOT_SPACING) / 2;
      if (hover.length !== cols * pageRows)
        hover = new Float32Array(cols * pageRows);

      zones = quietElements.map((element) => {
        const zone = element.getBoundingClientRect();
        return {
          left: zone.left - bounds.left,
          right: zone.right - bounds.left,
          top: zone.top - bounds.top,
          bottom: zone.bottom - bounds.top,
        };
      });
      draw(performance.now(), 0);
    }

    function presence(x: number, y: number) {
      let strength = 1;
      for (const zone of zones) {
        const ox = Math.max(zone.left - x, 0, x - zone.right);
        const oy = Math.max(zone.top - y, 0, y - zone.bottom);
        const outside = Math.min(Math.hypot(ox, oy) / QUIET_FALLOFF, 1);
        strength *= QUIET_FLOOR + (1 - QUIET_FLOOR) * outside * outside;
      }
      return strength;
    }

    function totalActivity(x: number, y: number, t: number) {
      let total = 0;
      for (const band of BANDS) total += bandStrength(band, x, y, t);
      return Math.min(total, 1);
    }

    // Sampled on a coarse grid snapped to the page, then scaled up smoothly, so
    // the bands stay put relative to the content while scrolling.
    function drawField(t: number, viewTop: number) {
      const data = fieldImage.data;
      const w = fieldCanvas.width;
      const startX = -offsetX - FIELD_STEP;
      const startY = Math.floor(viewTop / FIELD_STEP) * FIELD_STEP - FIELD_STEP;
      const color: RGB = [0, 0, 0];

      for (let gy = 0; gy < fieldCanvas.height; gy++) {
        for (let gx = 0; gx < w; gx++) {
          const x = startX + gx * FIELD_STEP;
          const y = startY + gy * FIELD_STEP;
          let total = 0;
          color.fill(0);
          for (const band of BANDS) {
            const strength = bandStrength(band, x, y, t);
            total += strength;
            for (let c = 0; c < 3; c++) color[c] += band.color[c] * strength;
          }
          const i = (gy * w + gx) * 4;
          for (let c = 0; c < 3; c++) data[i + c] = color[c] / (total || 1);
          data[i + 3] = Math.min(total, 1) * bandAlpha * presence(x, y) * 255;
        }
      }

      fieldCtx!.putImageData(fieldImage, 0, 0);
      ctx!.imageSmoothingEnabled = true;
      ctx!.imageSmoothingQuality = "high";
      ctx!.drawImage(
        fieldCanvas,
        offsetX + startX - FIELD_STEP / 2,
        startY - viewTop - FIELD_STEP / 2,
        w * FIELD_STEP,
        fieldCanvas.height * FIELD_STEP,
      );
    }

    function waveAt(x: number, y: number, now: number) {
      let total = 0;
      for (const wave of waves) {
        const age = (now - wave.born) / 1000;
        const rx = x - wave.x;
        const ry = y - wave.y;
        const along = rx * wave.dx + ry * wave.dy;
        if (along < -DOT_SPACING) continue;

        const across = rx * -wave.dy + ry * wave.dx;
        const front = WAVE_SPEED * age;
        const spread = DOT_SPACING * 1.5 + along * 0.45;
        const lateral = Math.exp(-((across / spread) ** 2));
        const band = Math.exp(-(((along - front) / (DOT_SPACING * 1.4)) ** 2));
        const wake =
          along < front
            ? Math.exp(-(front - along) / (WAVE_SPEED * 0.5)) * 0.45
            : 0;
        const life = (1 - age / WAVE_LIFE) ** 2;
        total += Math.max(band, wake) * lateral * life;
      }
      return Math.min(total, 1);
    }

    function drawDots(now: number, t: number, dt: number, viewTop: number) {
      const approach = still ? 1 : 1 - Math.exp(-dt * 10);
      const px = pointer ? pointer.x - rootLeft : -1e4;
      const py = pointer ? pointer.y - rootTop : -1e4;
      const firstRow = Math.max(0, Math.floor(viewTop / DOT_SPACING));
      const lastRow = Math.min(
        pageRows,
        Math.ceil((viewTop + viewHeight) / DOT_SPACING) + 1,
      );

      for (let row = firstRow; row < lastRow; row++) {
        for (let col = 0; col < cols; col++) {
          const i = row * cols + col;
          const x = originX + col * DOT_SPACING;
          const y = DOT_SPACING / 2 + row * DOT_SPACING;

          const near = Math.hypot(x - px, y - py) / (DOT_SPACING * 2);
          hover[i] += (Math.max(1 - near, 0) ** 2 - hover[i]) * approach;

          const p = presence(x, y);
          const ambient = totalActivity(x, y, t) * p;
          const evoked = Math.min(
            hover[i] * 0.7 + (waves.length ? waveAt(x, y, now) : 0),
            1,
          );
          const level =
            Math.min(ambient * 0.55 + evoked * Math.max(p, 0.35), 1) * response;

          const r = dotRest[0] + (dotActive[0] - dotRest[0]) * level;
          const g = dotRest[1] + (dotActive[1] - dotRest[1]) * level;
          const b = dotRest[2] + (dotActive[2] - dotRest[2]) * level;
          const alpha = Math.min(
            dotAlpha * Math.max(p, 0.5) + dotAlpha * 2 * level,
            1,
          );

          ctx!.fillStyle = `rgba(${r | 0},${g | 0},${b | 0},${alpha})`;
          ctx!.beginPath();
          ctx!.arc(offsetX + x, y - viewTop, 1.1 + 1.1 * level, 0, Math.PI * 2);
          ctx!.fill();
        }
      }
    }

    function draw(now: number, dt: number) {
      const t = ambientTime(reducedMotion);
      while (waves.length && now - waves[0].born > WAVE_LIFE * 1000)
        waves.shift();
      locateRoot();
      const viewTop = -offsetY;
      ctx!.clearRect(0, 0, viewWidth, viewHeight);
      drawField(t, viewTop);
      drawDots(now, t, dt, viewTop);
      lastDraw = now;
      scrolled = false;
    }

    function loop(now: number) {
      frame = requestAnimationFrame(loop);
      if (!scrolled && now - lastDraw < FRAME_INTERVAL) return;
      draw(now, Math.min((now - lastDraw) / 1000, 0.1));
    }

    function startLoop() {
      if (still || frame || !visible) return;
      lastDraw = performance.now();
      frame = requestAnimationFrame(loop);
    }

    function stopLoop() {
      cancelAnimationFrame(frame);
      frame = 0;
    }

    // While still there is no loop, so redraw once per change instead.
    let pending = 0;
    function redrawSoon() {
      if (!still || pending) return;
      pending = requestAnimationFrame(() => {
        pending = 0;
        draw(performance.now(), 0);
      });
    }

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer = { x: event.clientX, y: event.clientY };
      redrawSoon();
    };
    const onPointerLeave = () => {
      pointer = null;
      redrawSoon();
    };
    const onScroll = () => {
      if (!fixed) return;
      scrolled = true;
      redrawSoon();
    };
    const onPulse = (pulse: Pulse) => {
      if (still) return;
      locateRoot();
      waves.push({
        ...pulse,
        x: pulse.x - rootLeft,
        y: pulse.y - rootTop,
        born: performance.now(),
      });
      if (waves.length > MAX_WAVES) waves.shift();
    };

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(root);
    quietElements.forEach((element) => resizeObserver.observe(element));
    window.addEventListener("resize", measure);

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) startLoop();
      else stopLoop();
    });
    visibility.observe(root);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    listeners.add(onPulse);
    startLoop();

    return () => {
      stopLoop();
      cancelAnimationFrame(pending);
      resizeObserver.disconnect();
      visibility.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener(
        "pointerleave",
        onPointerLeave,
      );
      window.removeEventListener("scroll", onScroll);
      listeners.delete(onPulse);
    };
  }, [
    reducedMotion,
    still,
    fixed,
    dotRest,
    dotActive,
    bandAlpha,
    dotAlpha,
    response,
  ]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none inset-0 h-full w-full ${fixed ? "fixed -z-10" : "absolute"}`}
    />
  );
}
