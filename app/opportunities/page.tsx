import type { Metadata } from "next";
import PageContainer from "@/components/PageContainer";
import PageHeader from "@/components/PageHeader";
import TextLink from "@/components/TextLink";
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
    <>
      <PageHeader
        title="opportunities"
        action={
          <TextLink href={`${SOURCE_REPOSITORY}/issues/new/choose`}>
            Submit a listing
          </TextLink>
        }
      />
      <PageContainer className="pt-6 pb-stage md:pt-8">
        <OpportunityDirectory />
      </PageContainer>
    </>
  );
}
