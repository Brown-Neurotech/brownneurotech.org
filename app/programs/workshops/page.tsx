import type { Metadata } from "next";
import ComingSoon from "@/components/ui/ComingSoon";

export const metadata: Metadata = { title: "Workshops" };

export default function WorkshopsPage() {
  return <ComingSoon title="workshops" />;
}
