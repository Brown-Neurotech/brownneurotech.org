import type { Metadata } from "next";
import Link from "next/link";
import PageContainer from "@/components/PageContainer";
import PageHeader from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Programs",
  description:
    "Brown Neurotech's workshops, reading group, and project teams: hands-on learning, research discussions, and collaborative projects in neurotechnology.",
};

const PROGRAMS = [
  {
    id: "workshops",
    title: "Workshops",
    href: "/programs/workshops",
    summary:
      "Develop practical skills in neural signal acquisition, signal processing, and brain-computer interfaces through hands-on exercises with hardware and software.",
  },
  {
    id: "reading",
    title: "Reading Group",
    href: "/programs/reading-group",
    summary:
      "Explore foundational and emerging research in neurotechnology through student-led discussions.",
  },
  {
    id: "projects",
    title: "Project Teams",
    href: "/programs/projects",
    summary:
      "Collaborate on semester-long software and hardware projects in neurotechnology.",
  },
];

export default function ProgramsPage() {
  return (
    <>
      <PageHeader title="Programs" />
      <PageContainer className="pt-14 pb-20 md:pt-16 md:pb-24 lg:pt-20 lg:pb-28">
        <p className="max-w-3xl text-lead text-ink">
          Explore neurotechnology through hands-on learning, research
          discussions, and collaborative projects.
        </p>
        <ol className="mt-12 border-t border-rule md:mt-14">
          {PROGRAMS.map((program, index) => (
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
                  className="underline-offset-4 transition-colors hover:text-cobalt hover:underline"
                >
                  {program.title}
                </Link>
              </h2>
              <p className="max-w-2xl text-body text-ink-soft">
                {program.summary}
              </p>
            </li>
          ))}
        </ol>
      </PageContainer>
    </>
  );
}
