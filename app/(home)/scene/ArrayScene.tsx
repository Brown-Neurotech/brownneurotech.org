"use client";

import { Center, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import type * as THREE from "three";
import { useBootReady } from "@/lib/boot";
import { gsap, useGSAP } from "@/lib/gsap";
import { useAmbientPaused, useReducedMotion } from "@/lib/motion";
import AmbientLights from "./AmbientLights";
import Brain from "./Brain";
import { buildBrain } from "./brain/geometry";
import { placeBrain } from "./brain/placement";
import ElectrodeArray, { ELECTRODE_COUNT } from "./ElectrodeArray";
import LayerLabels from "./LayerLabels";
import SiteMarker, { SiteTracker } from "./SiteMarker";
import { createStage, implantTurn, updateStage, type Stage } from "./stage";

/** Seconds the brain holds before the opening dive to the array. */
const INTRO_HOLD = 1.6;
const DIVE_DURATION = 3.6;
const DIVE_EASE = "power2.inOut";
/** Seconds the assembled array holds after the dive before it comes apart. */
const EXPLODE_HOLD = 0.6;

type SceneView = "brain" | "assembled" | "exploded";

const OPTIONS: { label: string; value: SceneView }[] = [
  { label: "Brain", value: "brain" },
  { label: "Array", value: "assembled" },
  { label: "Exploded", value: "exploded" },
];

const CAPTIONS: Record<SceneView, { title: string; hint: string }> = {
  brain: { title: "Cortex, implant site marked", hint: "Drag to rotate" },
  assembled: {
    title: "10 × 10 microelectrode array",
    hint: "Select an electrode",
  },
  exploded: { title: "Array layers, exploded", hint: "Select an electrode" },
};

// Lets vertical swipes scroll the page on touch devices; horizontal drags still rotate.
function AllowVerticalScroll() {
  const controls = useThree((state) => state.controls);
  const get = useThree((state) => state.get);

  useEffect(() => {
    if (controls) get().gl.domElement.style.touchAction = "pan-y";
  }, [controls, get]);

  return null;
}

type WorldProps = {
  stage: React.RefObject<Stage>;
  brainCenter: THREE.Vector3;
  children: React.ReactNode;
};

/** Pans everything so the brain is centred when zoomed out and the array when zoomed in. */
function World({ stage, brainCenter, children }: WorldProps) {
  const group = useRef<THREE.Group>(null);

  // Negative priority would take over rendering; instead this group is mounted
  // before its children, so its frame callback runs ahead of theirs.
  useFrame(() => {
    updateStage(stage.current, brainCenter);
    group.current?.position.copy(stage.current.shift);
  });

  return <group ref={group}>{children}</group>;
}

/** Holds the array and turns it between its implanted and presented orientations. */
function Implant({ stage, children }: Pick<WorldProps, "stage" | "children">) {
  const group = useRef<THREE.Group>(null);

  useFrame(() => {
    if (group.current)
      group.current.rotation.x = implantTurn(stage.current.progress);
  });

  return <group ref={group}>{children}</group>;
}

type ViewToggleProps = {
  view: SceneView;
  onChange: (view: SceneView) => void;
};

/** Switches the hero scene between scales: whole brain, the array, its layers. */
function ViewToggle({ view, onChange }: ViewToggleProps) {
  return (
    <div
      role="group"
      aria-label="Scene view"
      className="pointer-events-auto flex gap-4 font-mono text-[11px] tracking-[0.14em]"
    >
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={view === option.value}
          onClick={() => onChange(option.value)}
          className={`relative border-b pb-0.5 after:absolute after:-inset-1 transition-colors ${
            view === option.value
              ? "border-cobalt text-cobalt"
              : "border-transparent text-ink-faint hover:text-ink-soft"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/** Keyboard route to the electrodes, which are otherwise picked with a pointer. Appears on focus. */
function ElectrodeField({
  selected,
  onSelect,
}: {
  selected: number | null;
  onSelect: (index: number | null) => void;
}) {
  return (
    <label className="pointer-events-auto sr-only font-mono text-[11px] text-ink-soft focus-within:not-sr-only">
      Electrode channel, 1 to {ELECTRODE_COUNT}{" "}
      <input
        type="number"
        min={1}
        max={ELECTRODE_COUNT}
        value={selected === null ? "" : selected + 1}
        onChange={({ target }) => {
          const channel = target.valueAsNumber;
          const valid =
            Number.isInteger(channel) &&
            channel >= 1 &&
            channel <= ELECTRODE_COUNT;
          onSelect(valid ? channel - 1 : null);
        }}
        className="h-6 w-14 border border-ink-faint bg-white px-1"
      />
    </label>
  );
}

function hasWebGL() {
  return document.createElement("canvas").getContext("webgl2") !== null;
}

type ArraySceneProps = {
  /** Called once the 3D model is on screen. */
  onReady?: () => void;
};

export default function ArrayScene({ onReady }: ArraySceneProps) {
  const reducedMotion = useReducedMotion();
  const paused = useAmbientPaused();
  const still = reducedMotion || paused;
  const booted = useBootReady();

  // Thrown while rendering so the hero swaps in its still image.
  const [supported] = useState(hasWebGL);
  if (!supported) throw new Error("WebGL is unavailable");

  const [view, setView] = useState<SceneView>(
    reducedMotion ? "assembled" : "brain",
  );
  const [selected, setSelected] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const container = useRef<HTMLDivElement>(null);
  const chosen = useRef(false);
  const marker = useRef<HTMLDivElement>(null);
  const layerLabels = useRef<HTMLDivElement>(null);

  const stage = useRef<Stage>(createStage(reducedMotion ? 1 : 0));
  const brain = useMemo(() => buildBrain(), []);
  const placement = useMemo(() => placeBrain(brain), [brain]);

  const zoomedIn = view !== "brain";

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) =>
      setOnScreen(entry.isIntersecting),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Opening sequence: hold on the brain, dive to the implant, then explode it.
  // Any choice the visitor makes with the toggle cancels the rest.
  useGSAP(
    () => {
      if (!booted || !loaded || still) return;
      gsap.delayedCall(INTRO_HOLD, () => {
        if (!chosen.current)
          setView((current) => (current === "brain" ? "assembled" : current));
      });
      // Then, once it has turned over, pull the layers apart.
      gsap.delayedCall(INTRO_HOLD + DIVE_DURATION + EXPLODE_HOLD, () => {
        if (!chosen.current) setView("exploded");
      });
    },
    { dependencies: [booted, loaded, still], revertOnUpdate: true },
  );

  useGSAP(
    () => {
      const target = zoomedIn ? 1 : 0;
      if (reducedMotion) {
        stage.current.progress = target;
        return;
      }
      gsap.to(stage.current, {
        progress: target,
        duration:
          DIVE_DURATION *
          Math.max(0.35, Math.abs(target - stage.current.progress)),
        ease: DIVE_EASE,
        overwrite: true,
      });
    },
    { dependencies: [zoomedIn, reducedMotion] },
  );

  function choose(next: SceneView) {
    chosen.current = true;
    if (next === "brain") setSelected(null);
    setView(next);
  }

  return (
    <figure ref={container} className="relative flex h-full w-full flex-col">
      <p className="sr-only">
        Interactive 3D model of a 10 by 10 microelectrode array, shown at three
        scales: implanted in the cortex of a brain, up close, and separated into
        its layers. From bottom to top the layers are the wire bundle, bond
        pads, substrate, insulation, electrode shanks, and recording tips.
      </p>
      <div className="relative min-h-0 flex-1">
        <Canvas
          orthographic
          flat
          frameloop={onScreen ? "always" : "never"}
          // An orthographic camera can see behind itself: the brain is far larger
          // than the camera's distance from the array, so the near plane is negative.
          camera={{ position: [8, 10.5, 10], zoom: 80, near: -600, far: 600 }}
          dpr={[1, 1.75]}
          gl={{ alpha: true, antialias: true }}
          onPointerMissed={() => setSelected(null)}
        >
          <AmbientLights reducedMotion={reducedMotion} />
          <Suspense fallback={null}>
            <World stage={stage} brainCenter={placement.center}>
              <Brain model={brain} placement={placement} stage={stage} />
              <Implant stage={stage}>
                <Center>
                  <ElectrodeArray
                    exploded={view === "exploded"}
                    selected={selected}
                    onSelect={setSelected}
                    reducedMotion={reducedMotion}
                    still={still}
                    stage={stage}
                    labels={layerLabels}
                    onReady={() => {
                      setLoaded(true);
                      onReady?.();
                    }}
                  />
                </Center>
              </Implant>
              <SiteTracker stage={stage} marker={marker} />
            </World>
          </Suspense>

          <OrbitControls
            makeDefault
            enableZoom={false}
            enablePan={false}
            enableDamping={!reducedMotion}
            dampingFactor={0.06}
            rotateSpeed={0.45}
            minPolarAngle={0.35}
            maxPolarAngle={1.4}
          />
          <AllowVerticalScroll />
        </Canvas>

        <LayerLabels ref={layerLabels} />
        <SiteMarker
          ref={marker}
          visible={loaded && view === "brain"}
          still={still}
        />
      </div>

      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 px-gutter pt-3 pb-6 lg:pl-0">
        <ViewToggle view={view} onChange={choose} />
        {zoomedIn && (
          <ElectrodeField selected={selected} onSelect={setSelected} />
        )}
        <span className="font-mono text-[11px] leading-relaxed tracking-[0.14em] text-ink-faint">
          Fig. 01 · {CAPTIONS[view].title}
          <span className="hidden sm:inline"> · {CAPTIONS[view].hint}</span>
        </span>
      </figcaption>
    </figure>
  );
}
