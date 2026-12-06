"use client";

import type { SignalStepId } from "@/lib/content";
import { gsap } from "@/lib/gsap";
import { ARM, SHIP_END, armTransforms, shipTransform } from "./ActFigure";

type Timeline = gsap.core.Timeline;

/**
 * Entrance choreography for each signal-path figure. Figures are drawn in their
 * finished state; these add the "from" side to a (usually scrubbed) timeline.
 */

function draw(root: Element, timeline: Timeline, vars: gsap.TweenVars = {}, position?: gsap.Position) {
  const paths = root.querySelectorAll("[data-draw]");
  if (paths.length === 0) return;
  timeline.fromTo(
    paths,
    { strokeDashoffset: 1 },
    { strokeDashoffset: 0, duration: 1, ease: "none", ...vars },
    position,
  );
}

function fade(root: Element, timeline: Timeline, position?: gsap.Position) {
  const groups = root.querySelectorAll("[data-fade]");
  if (groups.length === 0) return;
  timeline.fromTo(
    groups,
    { autoAlpha: 0 },
    { autoAlpha: 1, duration: 0.3, stagger: 0.15 },
    position,
  );
}

type Cleanup = () => void;

const BUILDERS: Record<
  SignalStepId,
  (root: Element, timeline: Timeline) => Cleanup | void
> = {
  record(root, timeline) {
    draw(root, timeline, { stagger: 0.09 });
  },

  process(root, timeline) {
    draw(root, timeline, { duration: 0.5 });
    fade(root, timeline, "-=0.2");
    // The network lights up layer by layer: nodes, then the edges leaving them.
    const layers = new Set(
      Array.from(root.querySelectorAll<SVGElement>("[data-layer]"), (el) => el.dataset.layer),
    );
    Array.from(layers)
      .sort()
      .forEach((layer) => {
        timeline.fromTo(
          root.querySelectorAll(`[data-node][data-layer="${layer}"]`),
          { scale: 0, transformOrigin: "50% 50%" },
          { scale: 1, duration: 0.2, stagger: 0.02, ease: "back.out(2)" },
        );
        const edges = root.querySelectorAll(`[data-edge][data-layer="${layer}"]`);
        if (edges.length > 0) {
          timeline.fromTo(
            edges,
            { strokeDashoffset: 1 },
            { strokeDashoffset: 0, duration: 0.3, stagger: { amount: 0.15 }, ease: "none" },
          );
        }
      });
  },

  decode(root, timeline) {
    timeline.fromTo(
      root.querySelectorAll("[data-bar]"),
      { scaleX: 0, transformOrigin: "0% 50%" },
      { scaleX: 1, duration: 0.5, stagger: 0.05, ease: "power2.out" },
    );
    const [box, readout] = Array.from(root.querySelectorAll("[data-fade]"));
    if (box) timeline.fromTo(box, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 });
    draw(root, timeline, { duration: 0.45, ease: "power2.out" });
    if (readout) timeline.fromTo(readout, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 });
  },

  act(root, timeline) {
    const upper = root.querySelector("[data-upper]");
    const fore = root.querySelector("[data-fore]");
    const ship = root.querySelector("[data-ship]");
    const track = root.querySelector<SVGPathElement>("[data-track]");
    const pickups = root.querySelectorAll("[data-pickup]");

    // One shared clock: the same command moves the ship, the arm and the text.
    const run = { progress: 0 };
    const length = track?.getTotalLength() ?? 0;

    const apply = () => {
      const eased = gsap.parseEase("power2.inOut")(run.progress);
      const transforms = armTransforms(
        gsap.utils.interpolate(ARM.rest.shoulder, ARM.reach.shoulder, eased),
        gsap.utils.interpolate(ARM.rest.elbow, ARM.reach.elbow, eased),
      );
      upper?.setAttribute("transform", transforms.upper);
      fore?.setAttribute("transform", transforms.fore);

      if (ship && track) {
        const at = track.getPointAtLength(length * run.progress);
        const ahead = track.getPointAtLength(Math.min(length, length * run.progress + 2));
        const behind = track.getPointAtLength(Math.max(0, length * run.progress - 2));
        const angle = (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI;
        ship.setAttribute("transform", shipTransform(at.x, at.y, angle));
      }
    };

    fade(root, timeline);
    timeline.addLabel("run");
    timeline.fromTo(
      run,
      { progress: 0 },
      { progress: 1, duration: 1.2, ease: "none", onUpdate: apply },
      "run",
    );
    draw(root, timeline, { duration: 1.2 }, "run");
    // Pickups are spaced along the track, so they vanish as the ship reaches them.
    timeline.to(pickups, { autoAlpha: 0, scale: 1.8, transformOrigin: "50% 50%", duration: 0.12, stagger: 0.3 }, "run+=0.22");
    timeline.fromTo(
      root.querySelectorAll("[data-key]"),
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.02, stagger: 0.095 },
      "run",
    );
    timeline.fromTo(
      root.querySelectorAll("[data-ping]"),
      { scale: 1.6, autoAlpha: 0, transformOrigin: "50% 50%" },
      { scale: 1, autoAlpha: 1, duration: 0.3 },
      "run+=0.9",
    );
    apply();

    // Arm and ship poses live in SVG attributes GSAP does not track, so put the
    // finished state back by hand when the animation is torn down.
    return () => {
      run.progress = 1;
      apply();
      ship?.setAttribute("transform", shipTransform(SHIP_END.x, SHIP_END.y, SHIP_END.angle));
    };
  },
};

/** Adds a figure's entrance to `timeline`. Returns a cleanup to run on teardown. */
export function buildFigureTimeline(step: SignalStepId, root: Element, timeline: Timeline) {
  return BUILDERS[step](root, timeline) ?? (() => {});
}
