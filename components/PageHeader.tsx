import CasedText from "./CasedText";
import PageContainer from "./PageContainer";

/** Blueprint banner that opens a page: the title over an engineering-paper grid. */
export default function PageHeader({ title }: { title: string }) {
  return (
    <header className="relative overflow-hidden border-b border-rule bg-[linear-gradient(100deg,#F6F9FD_0%,#ECF3FB_55%,#D6E6F6_100%)]">
      <svg
        aria-hidden
        className="pointer-events-none absolute inset-0 h-full w-full [mask-image:linear-gradient(to_bottom,black,rgb(0_0_0/0.4))]"
      >
        <defs>
          <pattern
            id="page-header-grid"
            width={40}
            height={40}
            patternUnits="userSpaceOnUse"
          >
            <path d="M40 0H0V40" fill="none" stroke="#CDDBEA" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#page-header-grid)" />
      </svg>
      <PageContainer className="relative pt-20 pb-6 md:pt-24 md:pb-8 lg:pt-28 lg:pb-10">
        <h1 className="text-hero text-ink">
          <CasedText>{title}</CasedText>
        </h1>
      </PageContainer>
    </header>
  );
}
