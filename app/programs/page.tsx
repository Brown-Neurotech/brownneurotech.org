import type { Metadata } from "next";
import Link from "next/link";
import PageContainer from "@/components/layout/PageContainer";
import PageHeader from "@/components/ui/PageHeader";
import { PROGRAMS_OVERVIEW } from "@/lib/content";
import CasedText from "@/components/ui/CasedText";

export const metadata: Metadata = {
  title: "Programs",
  description:
    "Brown Neurotech's workshops, reading group, and project teams: hands-on learning, research discussions, and collaborative projects in neurotechnology.",
};

export default function ProgramsPage() {
  return (
    <>
      <PageHeader id="programs" title="Programs" />
      <PageContainer className="pt-14 pb-20 md:pt-16 md:pb-24 lg:pt-20 lg:pb-28">
        <p className="max-w-3xl text-lead text-ink">
          {PROGRAMS_OVERVIEW.intro}
        </p>
        <ol className="mt-12 border-t border-rule md:mt-14">
          {PROGRAMS_OVERVIEW.programs.map((program, index) => (
            <li
              key={program.id}
              id={program.id}
              className="grid scroll-mt-28 gap-x-16 gap-y-3 border-b border-rule py-8 md:py-10 lg:grid-cols-[35fr_65fr]"
            >
              <h2 className="flex items-baseline gap-3 text-subheading text-ink">
                <span className="font-mono text-caption font-normal text-cobalt tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <Link
                  href={program.href}
                  className="underline-offset-4 transition-colors duration-200 hover:text-cobalt hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt motion-reduce:transition-none"
                >
                  {program.title}
                </Link>
              </h2>
              <p className="max-w-2xl text-body text-ink-soft">
                <CasedText>{program.summary}</CasedText>
              </p>
            </li>
          ))}
        </ol>
      </PageContainer>
    </>
  );
}
