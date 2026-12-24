import PageContainer from "./PageContainer";
import Reveal from "./Reveal";
import SectionHeading, { SECTION_BODY } from "./SectionHeading";

export default function ComingSoon({ title }: { title: string }) {
  return (
    <PageContainer className="pt-stage pb-stage">
      <Reveal y={10}>
        <header className="max-w-2xl">
          <SectionHeading as="h1" title={title} />
          <p className={`mt-3 ${SECTION_BODY}`}>coming soon.</p>
        </header>
      </Reveal>
    </PageContainer>
  );
}
