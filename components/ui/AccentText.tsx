import type { AccentSegments } from "@/lib/content";

/** Renders text with selected phrases set in the cobalt accent. */
export default function AccentText({ segments }: { segments: AccentSegments }) {
  return (
    <>
      {segments.map((segment, index) =>
        typeof segment === "string" ? (
          segment
        ) : (
          <span key={index} className="text-cobalt">
            {segment.accent}
          </span>
        ),
      )}
    </>
  );
}
