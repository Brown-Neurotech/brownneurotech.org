import CasedText from "./CasedText";
import PageContainer from "./PageContainer";

/** Banner that opens a page with its title. */
export default function PageHeader({ title }: { title: string }) {
  return (
    <header className="border-b border-rule">
      <PageContainer className="pt-20 pb-6 md:pt-24 md:pb-8 lg:pt-28 lg:pb-10">
        <h1 className="text-hero text-ink">
          <CasedText>{title}</CasedText>
        </h1>
      </PageContainer>
    </header>
  );
}
