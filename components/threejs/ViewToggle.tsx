export type SceneView = "brain" | "assembled" | "exploded";

const OPTIONS: { label: string; value: SceneView }[] = [
  { label: "Brain", value: "brain" },
  { label: "Array", value: "assembled" },
  { label: "Exploded", value: "exploded" },
];

type ViewToggleProps = {
  view: SceneView;
  onChange: (view: SceneView) => void;
};

/** Switches the hero scene between scales: whole brain, the array, its layers. */
export default function ViewToggle({ view, onChange }: ViewToggleProps) {
  return (
    <div
      role="group"
      aria-label="Scene view"
      className="pointer-events-auto flex gap-4 font-mono text-[11px] uppercase tracking-[0.14em]"
    >
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={view === option.value}
          onClick={() => onChange(option.value)}
          className={`border-b pb-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt ${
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
