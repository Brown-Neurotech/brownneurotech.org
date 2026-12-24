import type { AccentSegments } from "@/lib/content";
import CasedText from "@/components/ui/CasedText";

/** Renders text with selected phrases set in the cobalt accent. */
export default function AccentText({ segments }: { segments: AccentSegments }) {
  return (
    <>
      {segments.map((segment, index) =>
        typeof segment === "string" ? (
          <CasedText key={index}>{segment}</CasedText>
        ) : (
          <span key={index} className="text-cobalt">
            <CasedText>{segment.accent}</CasedText>
          </span>
        ),
      )}
    </>
  );
}
