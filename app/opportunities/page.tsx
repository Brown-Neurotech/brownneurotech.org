import type { Metadata } from "next";
import PageContainer from "@/components/PageContainer";
import SectionHeading, { SECTION_BODY } from "@/components/SectionHeading";
import OpportunityDirectory from "./OpportunityDirectory";
import { SOURCE_REPOSITORY } from "./opportunities";

export const metadata: Metadata = {
  title: "Opportunities",
  description:
    "Explore neurotechnology jobs, internships, undergraduate summer research programs, and NSF REU opportunities, updated daily.",
  alternates: { canonical: "/opportunities" },
};

export default function OpportunitiesPage() {
  return (
    <PageContainer className="pt-stage pb-stage">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <SectionHeading as="h1" title="opportunities" />
          <p className={`mt-3 ${SECTION_BODY}`}>
            Jobs, internships, and summer research programs in neurotechnology.
          </p>
        </div>
        <a
          href={`${SOURCE_REPOSITORY}/issues/new/choose`}
          target="_blank"
          rel="noreferrer"
          className="text-sm font-medium text-cobalt underline decoration-cobalt/40 underline-offset-4 hover:decoration-cobalt"
        >
          Submit a listing
        </a>
      </header>
      <div className="mt-8">
        <OpportunityDirectory />
      </div>
    </PageContainer>
  );
}
