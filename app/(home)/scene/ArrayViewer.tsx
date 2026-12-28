"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, useRef, useState } from "react";

const ArrayScene = dynamic(() => import("./ArrayScene"), {
  ssr: false,
  loading: () => (
    <p role="status" className="p-8 text-ink-soft">
      Loading array…
    </p>
  ),
});

/** Shows a still image when the 3D scene can't load or WebGL is unavailable. */
class SceneBoundary extends Component<
  { children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="relative h-full">
        <Image
          src="/images/electrode-array.webp"
          alt="Drawing of a 10 by 10 microelectrode array: a square base carrying one hundred slender electrodes with dark blue tips."
          fill
          sizes="(min-width: 1024px) 960px, 100vw"
          className="object-contain p-8"
        />
      </div>
    );
  }
}

export default function ArrayViewer() {
  const viewer = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          setOpen(true);
          viewer.current?.showModal();
        }}
        className="mt-1 min-h-10 text-[15px] font-semibold text-cobalt underline-offset-4 hover:underline"
      >
        Explore the array
      </button>
      <dialog
        ref={viewer}
        aria-label="Microelectrode array"
        onClose={() => setOpen(false)}
        className="fixed inset-0 m-auto h-[min(78svh,680px)] w-[min(94vw,960px)] overflow-auto rounded-xl bg-paper text-left text-ink backdrop:bg-black/55"
      >
        <div className="flex items-center justify-between gap-4 px-5 pt-3">
          <h4 className="text-lg font-semibold tracking-tight">
            Microelectrode array
          </h4>
          <button
            type="button"
            className="min-h-11 px-1 text-cobalt hover:underline"
            onClick={() => viewer.current?.close()}
          >
            Close
          </button>
        </div>
        <div className="h-[calc(100%-56px)] min-h-80">
          {open && (
            <SceneBoundary>
              <ArrayScene />
            </SceneBoundary>
          )}
        </div>
      </dialog>
    </>
  );
}
