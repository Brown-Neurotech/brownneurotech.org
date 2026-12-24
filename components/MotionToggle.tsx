"use client";

import {
  toggleAmbientMotion,
  useAmbientPaused,
  useReducedMotion,
} from "@/lib/motion";

/** Stops or resumes the moving backgrounds and hero scene. Absent when motion is already reduced. */
export default function MotionToggle({ className }: { className: string }) {
  const paused = useAmbientPaused();
  const reducedMotion = useReducedMotion();
  if (reducedMotion) return null;

  return (
    <button
      type="button"
      onClick={toggleAmbientMotion}
      className={`min-h-6 transition-colors ${className}`}
    >
      {paused ? "Resume motion" : "Pause motion"}
    </button>
  );
}
