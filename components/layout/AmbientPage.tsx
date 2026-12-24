import NeuralBackground from "@/components/ui/NeuralBackground";

/**
 * A page on the animated electrode-grid background. It starts behind the
 * transparent navbar, so pages that don't open with the hero add `pt-16`.
 */
export default function AmbientPage({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div data-ambient-root className={`relative -mt-16 ${className}`}>
      <NeuralBackground />
      {children}
    </div>
  );
}
