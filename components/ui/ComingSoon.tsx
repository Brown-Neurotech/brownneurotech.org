import AmbientPage from "@/components/layout/AmbientPage";
import PageContainer from "@/components/layout/PageContainer";
import Reveal from "@/components/motion/Reveal";
import SectionHeading, { SECTION_BODY } from "@/components/ui/SectionHeading";

/** A page with no content yet: its title and a note, on the shared background, filling the space above the footer. */
export default function ComingSoon({ title }: { title: string }) {
  return (
    <AmbientPage className="flex flex-1 flex-col pt-16">
      <PageContainer
        as="section"
        aria-labelledby="page-heading"
        className="pt-stage pb-stage"
      >
        <Reveal y={10}>
          <div data-ambient-quiet className="max-w-2xl">
            <SectionHeading as="h1" id="page-heading" title={title} />
            <p className={`mt-3 ${SECTION_BODY}`}>coming soon.</p>
          </div>
        </Reveal>
      </PageContainer>
    </AmbientPage>
  );
}
