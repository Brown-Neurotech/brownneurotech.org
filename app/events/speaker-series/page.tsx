import type { Metadata } from "next";
import ComingSoon from "@/components/ui/ComingSoon";
import PageHeader from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "Speaker Series" };

export default function SpeakerSeriesPage() {
  return (
    <>
      <PageHeader id="speaker-series" title="Speaker Series" />
      <ComingSoon />
    </>
  );
}
