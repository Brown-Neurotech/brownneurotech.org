import { LAYERS } from "./ElectrodeArray";

/**
 * Captions for the exploded view, one per layer of the array. Plain DOM covering
 * the canvas; <ElectrodeArray> moves each label beside its layer every frame and
 * fades them in as the layers separate.
 */
export default function LayerLabels({
  ref,
}: {
  ref: React.Ref<HTMLDivElement>;
}) {
  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 hidden sm:block"
    >
      {LAYERS.map((layer, index) => (
        <div
          key={layer.name}
          data-layer={layer.name}
          className="absolute top-0 left-0 flex -translate-y-1/2 items-center gap-2 opacity-0 will-change-transform"
        >
          <span className="h-px w-7 bg-cobalt" />
          <span className="font-mono text-[10px] text-ink-faint">
            {String(LAYERS.length - index).padStart(2, "0")}
          </span>
          <span className="font-mono text-[11px] whitespace-nowrap text-cobalt tracking-[0.12em]">
            {layer.label}
          </span>
        </div>
      ))}
    </div>
  );
}
