import CasedText from "@/components/CasedText";
import PageContainer from "@/components/PageContainer";
import SectionHeading from "@/components/SectionHeading";

const activities = [
  {
    id: "workshops",
    title: "Workshops",
    body: "Record your brain waves and see what changes when you close your eyes.",
    color: "text-[#315fae]",
    trace:
      "M0 12H6Q8 12 9 10T12 12L14 15L17 2L20 22L23 7L25 13Q27 14 29 12T34 12H50",
  },
  {
    id: "reading",
    title: "Reading group",
    body: "Work through a paper together, one figure at a time.",
    color: "text-[#6456ae]",
    trace:
      "M0 12H6C9 12 10 10 12 12S15 16 17 10S20 2 22 12S25 22 27 12S30 6 32 12S35 15 37 12S40 12 43 12H50",
  },
  {
    id: "projects",
    title: "Project teams",
    body: "Spend a semester building a prototype or coding a neural decoder with friends.",
    color: "text-[#2d6984]",
    trace:
      "M0 12H7L10 9L12 14L14 4L17 20L20 9L22 12H27L30 10L32 14L35 7L37 17L40 11L43 12H50",
  },
];

export default function WhatWeDo() {
  return (
    <section
      id="programs"
      aria-labelledby="programs-heading"
      className="bg-mist"
    >
      <PageContainer className="py-14 md:py-20">
        <div id="mission" className="mb-9">
          <SectionHeading id="programs-heading" title="What we do" />
        </div>
        <ul className="grid gap-9 md:grid-cols-3 md:gap-[5%]">
          {activities.map(({ id, title, body, color, trace }, i) => (
            <li key={id} id={id}>
              <div aria-hidden className={`mb-3 flex items-center ${color}`}>
                <svg
                  width="50"
                  height="24"
                  viewBox="0 0 50 24"
                  fill="none"
                  className="shrink-0 overflow-visible stroke-current"
                  strokeWidth="1.35"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d={trace} />
                </svg>
                <span className="h-px flex-1 bg-current opacity-25" />
              </div>
              <h3 className="flex items-baseline gap-3 text-subheading tracking-tight">
                <span
                  aria-hidden
                  className={`font-mono text-sm font-medium tracking-tight ${color}`}
                >
                  0{i + 1}
                </span>
                {title}
              </h3>
              <p className="mt-2.5 text-body text-pretty text-ink-soft">
                <CasedText>{body}</CasedText>
              </p>
            </li>
          ))}
        </ul>
      </PageContainer>
    </section>
  );
}
