"use client";

import { Center, OrbitControls } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { useReducedMotion } from "motion/react";
import { Suspense, useEffect, useState } from "react";
import PageContainer from "@/components/layout/PageContainer";
import ElectrodeArray from "./ElectrodeArray";

// Lets vertical swipes scroll the page on touch devices; horizontal drags still rotate.
function AllowVerticalScroll() {
  const controls = useThree((state) => state.controls);
  const get = useThree((state) => state.get);

  useEffect(() => {
    if (controls) get().gl.domElement.style.touchAction = "pan-y";
  }, [controls, get]);

  return null;
}

type ViewToggleProps = {
  exploded: boolean;
  onChange: (exploded: boolean) => void;
};

function ViewToggle({ exploded, onChange }: ViewToggleProps) {
  const options = [
    { label: "Assembled", value: false },
    { label: "Exploded", value: true },
  ];

  return (
    <div className="pointer-events-auto flex gap-4 font-mono text-[11px] uppercase tracking-wider">
      {options.map((option) => (
        <button
          key={option.label}
          type="button"
          aria-pressed={exploded === option.value}
          onClick={() => onChange(option.value)}
          className={`border-b pb-0.5 transition-colors ${
            exploded === option.value
              ? "border-[#144B9B] text-[#144B9B]"
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export default function ArrayScene() {
  const reducedMotion = useReducedMotion() ?? false;
  const [exploded, setExploded] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <div className="relative h-[420px] w-full md:h-[560px]">
      <Canvas
        orthographic
        flat
        camera={{ position: [8, 10.5, 10], zoom: 80, near: 0.1, far: 100 }}
        dpr={[1, 2]}
        gl={{ alpha: true, antialias: true }}
        onPointerMissed={() => setSelected(null)}
      >
        <Suspense fallback={null}>
          <Center>
            <ElectrodeArray
              exploded={exploded}
              selected={selected}
              onSelect={setSelected}
              reducedMotion={reducedMotion}
            />
          </Center>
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

      <PageContainer className="pointer-events-none absolute inset-x-0 top-4 flex items-start justify-between gap-4">
        <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
          Drag to rotate · Select an electrode
        </p>
        <ViewToggle exploded={exploded} onChange={setExploded} />
      </PageContainer>
    </div>
  );
}
