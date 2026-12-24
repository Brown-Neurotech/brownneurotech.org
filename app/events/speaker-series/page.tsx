import type { Metadata } from "next";
import ComingSoon from "@/components/ui/ComingSoon";

export const metadata: Metadata = { title: "Speaker Series" };

export default function SpeakerSeriesPage() {
  return <ComingSoon title="speaker series" />;
}
