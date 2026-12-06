"use client";

import { Center, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useReducedMotion } from "motion/react";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import type * as THREE from "three";
import FigureLabel from "@/components/ui/FigureLabel";
import { useBootReady } from "@/lib/boot";
import { EASE_IN_OUT, gsap, useGSAP } from "@/lib/gsap";
import Brain from "./Brain";
import { buildBrain } from "./brain/geometry";
import { placeBrain } from "./brain/placement";
import ElectrodeArray from "./ElectrodeArray";
import LayerLabels from "./LayerLabels";
import SiteMarker, { SiteTracker } from "./SiteMarker";
import { createStage, implantTurn, updateStage, type Stage } from "./stage";
import ViewToggle, { type SceneView } from "./ViewToggle";

/** Seconds the brain holds before the opening dive to the array. */
const INTRO_HOLD = 1.1;
const DIVE_DURATION = 2.6;
/** Seconds the assembled array holds after the dive before it comes apart. */
const EXPLODE_HOLD = 0.3;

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

type ArraySceneProps = {
  /** Called once the 3D model is on screen. */
  onReady?: () => void;
};

export default function ArrayScene({ onReady }: ArraySceneProps) {
  const reducedMotion = useReducedMotion() ?? false;
  const booted = useBootReady();

  const [view, setView] = useState<SceneView>(
    reducedMotion ? "assembled" : "brain",
  );
  const [selected, setSelected] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);
  const chosen = useRef(false);
  const marker = useRef<HTMLDivElement>(null);
  const layerLabels = useRef<HTMLDivElement>(null);

  const stage = useRef<Stage>(createStage(reducedMotion ? 1 : 0));
  const brain = useMemo(() => buildBrain(), []);
  const placement = useMemo(() => placeBrain(brain), [brain]);

  const zoomedIn = view !== "brain";

  // Opening sequence: hold on the brain, dive to the implant, then explode it.
  // Any choice the visitor makes with the toggle cancels the rest.
  useGSAP(
    () => {
      if (!booted || !loaded || reducedMotion) return;
      gsap.delayedCall(INTRO_HOLD, () => {
        if (!chosen.current) setView("assembled");
      });
      // Then, once it has turned over, pull the layers apart.
      gsap.delayedCall(INTRO_HOLD + DIVE_DURATION + EXPLODE_HOLD, () => {
        if (!chosen.current) setView("exploded");
      });
    },
    { dependencies: [booted, loaded, reducedMotion] },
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
        ease: EASE_IN_OUT,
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
    <div className="relative h-full w-full">
      <Canvas
        orthographic
        flat
        // An orthographic camera can see behind itself: the brain is far larger
        // than the camera's distance from the array, so the near plane is negative.
        camera={{ position: [8, 10.5, 10], zoom: 80, near: -600, far: 600 }}
        dpr={[1, 2]}
        gl={{ alpha: true, antialias: true }}
        onPointerMissed={() => setSelected(null)}
      >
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
          dampingFactor={0.08}
          rotateSpeed={0.6}
          minPolarAngle={0.35}
          maxPolarAngle={1.4}
        />
        <AllowVerticalScroll />
      </Canvas>

      <LayerLabels ref={layerLabels} />
      <SiteMarker ref={marker} visible={loaded && view === "brain"} />

      <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-start justify-between gap-x-6 gap-y-2 px-gutter pt-5 lg:pl-0">
        <FigureLabel>
          Fig. 01 · {CAPTIONS[view].title}
          <span className="hidden sm:inline"> · {CAPTIONS[view].hint}</span>
        </FigureLabel>
        <ViewToggle view={view} onChange={choose} />
      </div>
    </div>
  );
}
