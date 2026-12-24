import PageContainer from "@/components/layout/PageContainer";
import GridBackdrop from "./GridBackdrop";
import CasedText from "@/components/ui/CasedText";

type PageHeaderProps = {
  /** Unique per page: namespaces the grid pattern. */
  id: string;
  title: string;
};

/** Blueprint banner that opens a page: the title over a grid, washed from frosted white to the hero's ice blue. */
export default function PageHeader({ id, title }: PageHeaderProps) {
  return (
    <section className="relative overflow-hidden border-b border-rule bg-[linear-gradient(100deg,#F6F9FD_0%,#ECF3FB_55%,#D6E6F6_100%)]">
      <GridBackdrop id={`${id}-backdrop`} fadeTo={0.4} />
      <PageContainer className="relative pt-20 pb-6 md:pt-24 md:pb-8 lg:pt-28 lg:pb-10">
        <h1 className="text-hero text-ink">
          <CasedText>{title}</CasedText>
        </h1>
      </PageContainer>
    </section>
  );
}
