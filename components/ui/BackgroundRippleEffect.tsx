"use client";

import { useEffect, useRef } from "react";

type RGB = [number, number, number];

const BASE: RGB = [246, 249, 253]; // frosted white
const ICE: RGB = [214, 230, 246]; // ice blue
const TEAL: RGB = [170, 206, 204]; // muted teal
const COBALT: RGB = [7, 85, 233];
const LINE = "rgba(205, 219, 234, 0.75)";

const WAVE_SPEED = 220; // px/s
const WAVE_LIFE = 3.6; // s
const MAX_WAVES = 8;

type Wave = { x: number; y: number; dx: number; dy: number; born: number };
type Pulse = Omit<Wave, "born">;

const listeners = new Set<(pulse: Pulse) => void>();

/**
 * Sends a directional wave through the grid. Coordinates are viewport (client)
 * pixels; (dx, dy) is the direction the wave travels.
 */
export function emitGridPulse(x: number, y: number, dx: number, dy: number) {
  const length = Math.hypot(dx, dy) || 1;
  const pulse = { x, y, dx: dx / length, dy: dy / length };
  listeners.forEach((listener) => listener(pulse));
}

type BackgroundRippleEffectProps = {
  cellSize?: number;
  /** Element whose area gets a calmer, lower-contrast grid (e.g. the hero copy). */
  quietZoneRef?: React.RefObject<HTMLElement | null>;
  reducedMotion?: boolean;
};

export function BackgroundRippleEffect({
  cellSize = 40,
  quietZoneRef,
  reducedMotion = false,
}: BackgroundRippleEffectProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let originX = 0;
    let hover = new Float32Array(0);
    let quiet = new Float32Array(0);
    let rect = canvas.getBoundingClientRect();
    let pointer: { x: number; y: number } | null = null;
    let visible = true;
    let frame = 0;
    let lastDraw = 0;
    const waves: Wave[] = [];
    const start = performance.now();

    function measureQuietZone() {
      quiet = new Float32Array(cols * rows).fill(1);
      const zone = quietZoneRef?.current?.getBoundingClientRect();
      if (!zone) return;

      const left = zone.left - rect.left;
      const right = zone.right - rect.left;
      const top = zone.top - rect.top;
      const bottom = zone.bottom - rect.top;
      const falloff = cellSize * 3;

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const cx = originX + (col + 0.5) * cellSize;
          const cy = (row + 0.5) * cellSize;
          const ox = Math.max(left - cx, 0, cx - right);
          const oy = Math.max(top - cy, 0, cy - bottom);
          const outside = Math.min(Math.hypot(ox, oy) / falloff, 1);
          quiet[row * cols + col] = 0.35 + 0.65 * outside * outside;
        }
      }
    }

    function resize() {
      rect = canvas!.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.ceil(width / cellSize) + 1;
      rows = Math.ceil(height / cellSize);
      originX = (width - cols * cellSize) / 2;
      hover = new Float32Array(cols * rows);
      measureQuietZone();
      draw(performance.now(), 0);
    }

    // Two slow, low-frequency fields so neighbouring cells share color and the
    // patches drift rather than flicker.
    function field(col: number, row: number, t: number) {
      const x = col * 0.16;
      const y = row * 0.2;
      const ice =
        0.5 +
        0.3 * Math.sin(x * 0.9 + t * 0.05 + Math.sin(y * 0.7 + t * 0.03) * 1.4) +
        0.2 * Math.sin(y * 1.1 - x * 0.4 - t * 0.04);
      const teal =
        0.5 +
        0.35 * Math.sin(y * 0.8 - t * 0.035 + Math.sin(x * 0.6 - t * 0.02) * 1.6) +
        0.15 * Math.sin(x * 1.3 + y * 0.5 + t * 0.045);
      return [smooth(ice, 0.35, 1), smooth(teal, 0.55, 1)] as const;
    }

    function waveAt(cx: number, cy: number, now: number) {
      let total = 0;
      for (const wave of waves) {
        const age = (now - wave.born) / 1000;
        const rx = cx - wave.x;
        const ry = cy - wave.y;
        const along = rx * wave.dx + ry * wave.dy;
        if (along < -cellSize) continue;

        const across = rx * -wave.dy + ry * wave.dx;
        const front = WAVE_SPEED * age;
        const spread = cellSize * 1.5 + along * 0.45;
        const lateral = Math.exp(-((across / spread) ** 2));
        const band = Math.exp(-(((along - front) / (cellSize * 1.4)) ** 2));
        const wake = along < front ? Math.exp(-(front - along) / (WAVE_SPEED * 0.5)) * 0.45 : 0;
        const life = (1 - age / WAVE_LIFE) ** 2;
        total += Math.max(band, wake) * lateral * life;
      }
      return Math.min(total, 1);
    }

    function draw(now: number, dt: number) {
      const t = reducedMotion ? 0 : (now - start) / 1000;
      while (waves.length && now - waves[0].born > WAVE_LIFE * 1000) waves.shift();

      let hoverCol = -1;
      let hoverRow = -1;
      if (pointer) {
        hoverCol = Math.floor((pointer.x - rect.left - originX) / cellSize);
        hoverRow = Math.floor((pointer.y - rect.top) / cellSize);
      }

      const approach = reducedMotion ? 1 : 1 - Math.exp(-dt * 10);
      ctx!.clearRect(0, 0, width, height);

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const i = row * cols + col;
          const distance = Math.max(Math.abs(col - hoverCol), Math.abs(row - hoverRow));
          const hoverTarget = distance === 0 ? 1 : distance === 1 ? 0.3 : 0;
          hover[i] += (hoverTarget - hover[i]) * approach;

          const [ice, teal] = field(col, row, t);
          const cx = originX + (col + 0.5) * cellSize;
          const cy = (row + 0.5) * cellSize;
          const wave = waves.length ? waveAt(cx, cy, now) : 0;
          const q = quiet[i];

          let color = mix(BASE, ICE, ice * 0.75 * q);
          color = mix(color, TEAL, teal * 0.32 * q);
          color = mix(color, ICE, hover[i] * 0.55 * q);
          color = mix(color, ICE, wave * 0.6 * q);
          color = mix(color, COBALT, (hover[i] * 0.08 + wave * 0.38) * q);

          ctx!.fillStyle = `rgb(${color[0] | 0},${color[1] | 0},${color[2] | 0})`;
          ctx!.fillRect(originX + col * cellSize, row * cellSize, cellSize, cellSize);
        }
      }

      ctx!.beginPath();
      for (let col = 0; col <= cols; col++) {
        const x = Math.round(originX + col * cellSize) + 0.5;
        ctx!.moveTo(x, 0);
        ctx!.lineTo(x, height);
      }
      for (let row = 0; row <= rows; row++) {
        const y = row * cellSize + 0.5;
        ctx!.moveTo(0, y);
        ctx!.lineTo(width, y);
      }
      ctx!.strokeStyle = LINE;
      ctx!.lineWidth = 1;
      ctx!.stroke();
    }

    function settled() {
      if (waves.length) return false;
      for (let i = 0; i < hover.length; i++) if (hover[i] > 0.002 && hover[i] < 0.998) return false;
      return true;
    }

    function loop(now: number) {
      frame = requestAnimationFrame(loop);
      // The idle drift is slow, so ~30fps is plenty until something is moving.
      if (settled() && now - lastDraw < 33) return;
      draw(now, Math.min((now - lastDraw) / 1000, 0.1));
      lastDraw = now;
    }

    function startLoop() {
      if (reducedMotion || frame || !visible) return;
      lastDraw = performance.now();
      frame = requestAnimationFrame(loop);
    }

    function stopLoop() {
      cancelAnimationFrame(frame);
      frame = 0;
    }

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer = { x: event.clientX, y: event.clientY };
      if (reducedMotion) draw(performance.now(), 0);
    };
    const onPointerLeave = () => {
      pointer = null;
      if (reducedMotion) draw(performance.now(), 0);
    };
    const onScroll = () => {
      rect = canvas.getBoundingClientRect();
    };
    const onPulse = (pulse: Pulse) => {
      if (reducedMotion) return;
      const now = performance.now();
      const local = { ...pulse, x: pulse.x - rect.left, y: pulse.y - rect.top };
      waves.push({ ...local, born: now });
      if (waves.length > MAX_WAVES) waves.shift();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const zone = quietZoneRef?.current;
    if (zone) resizeObserver.observe(zone);

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) startLoop();
      else stopLoop();
    });
    visibility.observe(canvas);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    listeners.add(onPulse);
    startLoop();

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      visibility.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("scroll", onScroll);
      listeners.delete(onPulse);
    };
  }, [cellSize, quietZoneRef, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

function mix(a: RGB, b: RGB, amount: number): RGB {
  const k = Math.max(0, Math.min(1, amount));
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}

function smooth(value: number, from: number, to: number) {
  const k = Math.max(0, Math.min(1, (value - from) / (to - from)));
  return k * k * (3 - 2 * k);
}
