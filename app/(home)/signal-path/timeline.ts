type Frame = (time: number, delta: number) => void;

/**
 * Shared time for every figure in the demo, so switching applications or pausing
 * never restarts one animation out of step with the others. Subscribers draw
 * directly on each frame; nothing here touches React state.
 */
export function createClock() {
  const frames = new Set<Frame>();
  let time = 0;
  let running = false;
  let last = 0;
  let handle = 0;

  const tick = (now: number) => {
    // A frame's timestamp can precede the moment the clock started; time never runs backwards.
    const delta = Math.min(Math.max((now - last) / 1000, 0), 0.1);
    last = now;
    time += delta;
    frames.forEach((frame) => frame(time, delta));
    handle = requestAnimationFrame(tick);
  };

  return {
    /** Draws immediately, with an infinite delta so eased values settle at once. */
    subscribe(frame: Frame) {
      frames.add(frame);
      frame(time, Infinity);
      return () => {
        frames.delete(frame);
      };
    },
    seek(next: number) {
      time = next;
      frames.forEach((frame) => frame(time, Infinity));
    },
    setRunning(next: boolean) {
      if (next === running) return;
      running = next;
      if (running) {
        last = performance.now();
        handle = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(handle);
      }
    },
  };
}

export type Clock = ReturnType<typeof createClock>;

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export function smoothstep(value: number) {
  const x = clamp01(value);
  return x * x * (3 - 2 * x);
}

/** Minimum-jerk profile: the bell-shaped velocity of natural reaching movements. */
export function minimumJerk(value: number) {
  const x = clamp01(value);
  return x * x * x * (10 - 15 * x + 6 * x * x);
}

/** Exponential approach toward a target with time constant `seconds`. */
export function approach(
  current: number,
  target: number,
  delta: number,
  seconds: number,
) {
  return current + (target - current) * (1 - Math.exp(-delta / seconds));
}
