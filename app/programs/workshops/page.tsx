import type { Metadata } from "next";
import ComingSoon from "@/components/ui/ComingSoon";
import PageHeader from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "Workshops" };

export default function WorkshopsPage() {
  return (
    <>
      <PageHeader id="workshops" title="Workshops" />
      <ComingSoon />
    </>
  );
}
