import type { Metadata } from "next";
import ComingSoon from "@/components/ui/ComingSoon";
import PageHeader from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "Project Teams" };

export default function ProjectTeamsPage() {
  return (
    <>
      <PageHeader id="projects" title="Project Teams" />
      <ComingSoon />
    </>
  );
}
