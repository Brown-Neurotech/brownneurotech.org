import groups from "./cortex.json";

const colors = [
  "#8365f7",
  "#888bff",
  "#89b4ff",
  "#62d6fa",
  "#86e6ff",
  "#d0f5ff",
  "#f45e9d",
  "#ff8dad",
  "#ffd4c0",
];
const duration = 2.65;
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
function ease(t: number) {
  const u = clamp(t);
  return u * u * (3 - 2 * u);
}
function tint(a: string, b: string, t: number) {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const part = (color: string, i: number) =>
    parseInt(color.slice(i, i + 2), 16);
  return (
    "rgb(" +
    [1, 3, 5].map((i) => Math.round(mix(part(a, i), part(b, i), t))).join(",") +
    ")"
  );
}

type Position = { x: number; y: number };
type Field = Position & { scale: number; width: number; height: number };

// Marks are stored as [x, y, radius, color index, extra horizontal length].
function mark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  fill: string,
  tail: number,
) {
  if (r < 0.2) return;
  ctx.beginPath();
  ctx.fillStyle = fill;
  if (tail < 0.3) ctx.arc(x, y, r, 0, 2 * Math.PI);
  else ctx.roundRect(x - r - tail / 2, y - r, 2 * r + tail, 2 * r, r);
  ctx.fill();
}

// Each electrode leads one cluster of nearby marks into place.
function paintCortex(
  ctx: CanvasRenderingContext2D,
  field: Field,
  time: number,
  pointer: Position | null = null,
) {
  const { width, height, x, y, scale } = field;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (time >= duration) {
    for (const points of groups) {
      for (const [px, py, r, c, tail] of points) {
        const k = pointer
          ? ease(1 - Math.hypot(px - pointer.x, py - pointer.y) / 108)
          : 0;
        mark(
          ctx,
          px,
          py,
          r * (1 + 0.23 * k),
          tint(colors[c], colors[c < 6 ? 7 : 5], k),
          tail * (1 + 0.55 * k),
        );
      }
    }
  } else {
    const unit = (width < 768 ? 0.87 : 1) / scale;
    groups.forEach(([lead, ...neighbors], i) => {
      const col = (i % 10) - 4.5,
        row = Math.floor(i / 10) - 4.5;
      const delay = Math.abs((Math.sin(i * 31.87) * 43758.54) % 1);
      const on = time - delay * 0.81 - 0.045;
      const base = tint("#30244f", colors[2], ease(on / 0.24));
      const flash = ease((on - 0.05) / 0.15) * (1 - ease((on - 0.2) / 0.26));
      const elapsed = time - 1.02 - (4.5 - col) * 0.013 - delay * 0.12;
      const u = clamp(elapsed / 1.18);
      const progress = u * u * u * (u * (u * 6 - 15) + 10);
      const bend = Math.sin(progress * Math.PI);
      const [lx, ly, lr, lc, tail] = lead;
      const px =
        mix((width / 2 - x) / scale + col * unit * 17, lx, progress) +
        bend * col * 7;
      const py =
        mix((height / 2 - y) / scale + row * unit * 17, ly, progress) +
        bend * (row * 10 - 32 + 14 * Math.sin((col + 4.5) * 0.57));
      const r = mix(unit * (4.15 + 0.6 * flash), lr, progress) + bend * 0.9;
      const fill = tint(
        tint(base, colors[5], flash),
        colors[lc],
        ease((progress - 0.04) / 0.39),
      );
      mark(ctx, px, py, r, fill, tail * ease((elapsed - 0.51) / 0.74));
      if (elapsed < 0.5) return;
      neighbors.forEach(([dx, dy, dr, dc, w], j) => {
        const growth = ease((elapsed - 0.54 - 0.045 * (j % 5)) / 0.55);
        const spread = 1 - (1 - growth) ** 2;
        mark(
          ctx,
          px + (dx - lx) * spread,
          py + (dy - ly) * spread,
          dr * growth,
          colors[dc],
          w * growth,
        );
      });
    });
  }
  ctx.restore();
}

export function mountCortex(canvas: HTMLCanvasElement, area: HTMLElement) {
  const root = document.documentElement;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const context = canvas.getContext("2d");
  if (!context) {
    root.dataset.boot = "skip";
    return;
  }
  const ctx = context;
  const start = performance.now();
  let intro = root.dataset.boot === "cortex" && !motion.matches && scrollY < 2;
  let pointer: Position | null = null;
  let id = 0;
  let field: Field;
  const abort = new AbortController();
  const { signal } = abort;
  function request() {
    if (!id) id = requestAnimationFrame(draw);
  }
  function draw(now: number) {
    id = 0;
    const time = intro ? Math.max(0, now - start) / 1000 : duration;
    if (time >= duration) {
      intro = false;
      if (root.dataset.boot === "cortex") root.dataset.boot = "skip";
    } else {
      const light = ease((time - 0.64) / 2);
      area.style.setProperty("--light", String(light));
      if (time > 1.24 && !("formed" in root.dataset)) root.dataset.formed = "";
      request();
    }
    ctx.clearRect(0, 0, field.width, canvas.clientHeight);
    paintCortex(ctx, field, time, pointer);
  }
  function resize() {
    const box = canvas.getBoundingClientRect();
    const art = area.getBoundingClientRect();
    const pixel = Math.min(devicePixelRatio || 1, 2, 3200 / box.width);
    canvas.width = Math.round(box.width * pixel);
    canvas.height = Math.round(box.height * pixel);
    ctx.setTransform(pixel, 0, 0, pixel, 0, 0);
    field = {
      x: art.left - box.left,
      y: art.top - box.top,
      scale: art.width / 720,
      width: box.width,
      height: Math.min(innerHeight, box.height),
    };
    request();
  }
  function skip() {
    if (!intro) return;
    intro = false;
    request();
  }
  function move(e: PointerEvent) {
    if (motion.matches || intro) return;
    const rect = area.getBoundingClientRect();
    pointer = {
      x: (e.clientX - rect.left) / field.scale,
      y: (e.clientY - rect.top) / field.scale,
    };
    request();
  }
  function reset() {
    pointer = null;
    request();
  }
  area.addEventListener("pointermove", move, { signal });
  area.addEventListener("pointerdown", move, { signal });
  area.addEventListener("pointerleave", reset, { signal });
  area.addEventListener("pointercancel", reset, { signal });
  area.addEventListener(
    "pointerup",
    (e) => {
      if (e.pointerType === "touch") reset();
    },
    { signal },
  );
  motion.addEventListener(
    "change",
    () => {
      skip();
      reset();
    },
    { signal },
  );
  for (const type of ["keydown", "pointerdown", "scroll", "focusin"]) {
    window.addEventListener(type, skip, { signal, passive: true, once: true });
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  observer.observe(area);
  resize();
  canvas.dataset.drawn = "";
  return () => {
    abort.abort();
    observer.disconnect();
    cancelAnimationFrame(id);
  };
}
