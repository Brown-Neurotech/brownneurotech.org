import CasedText from "./CasedText";
import PageContainer from "./PageContainer";
import Reveal from "./Reveal";

type PageHeaderProps = {
  title: string;
  children?: string;
  action?: React.ReactNode;
  standalone?: boolean;
};

export default function PageHeader({
  title,
  children,
  action,
  standalone,
}: PageHeaderProps) {
  return (
    <header
      className={
        standalone ? "grid min-h-[24rem] flex-1 items-center text-center" : ""
      }
    >
      <PageContainer
        className={standalone ? "py-stage" : "pt-stage pb-2 nav:pt-20"}
      >
        <Reveal
          y={10}
          className={
            standalone
              ? "mx-auto max-w-2xl"
              : children
                ? "max-w-3xl"
                : "flex flex-wrap items-baseline justify-between gap-x-6 gap-y-4"
          }
        >
          <h1 className="text-title text-balance text-ink">
            <CasedText>{title}</CasedText>
          </h1>
          {children && (
            <p className="mt-4 text-lg leading-relaxed tracking-[-0.015em] text-pretty text-ink-soft lg:text-xl">
              <CasedText>{children}</CasedText>
            </p>
          )}
          {action && (children ? <div className="mt-6">{action}</div> : action)}
        </Reveal>
      </PageContainer>
    </header>
  );
}
