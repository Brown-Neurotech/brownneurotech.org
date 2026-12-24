import CasedText from "@/components/CasedText";
import { SECTION_BODY } from "@/components/SectionHeading";

const QUESTIONS = [
  {
    question: "Do I need prior experience?",
    answer:
      "No. Workshops start from zero and assume no background in neuroscience, programming, or electronics, and project teams are open to every member.",
  },
  {
    question: "Can I join from any concentration?",
    answer:
      "Yes. We bring together students across disciplines, from neuroscience and engineering to computer science and beyond.",
  },
  {
    question: "What kinds of projects can I work on?",
    answer:
      "Small teams spend a semester building a working neurotech project, in software and hardware, from signal acquisition through decoding: a decoder, a device, a demo.",
  },
  {
    question: "Can I participate in individual activities?",
    answer:
      "Workshops, the reading group, project teams, and speaker events each run as their own program. Upcoming sessions are listed on the events page.",
  },
  {
    question: "How do I get involved?",
    answer:
      "Fill out our interest form to receive updates about upcoming meetings, workshops, and project opportunities.",
  },
];

/**
 * Questions as native disclosure rows: keyboard and screen-reader support come
 * from <details>. Where the browser can animate to `height: auto`, rows ease
 * open and closed; elsewhere, and with reduced motion, they switch instantly.
 */
export default function Faq() {
  return (
    <div className="divide-y divide-line">
      {QUESTIONS.map((item) => (
        <details
          key={item.question}
          className="group [interpolate-size:allow-keywords] details-content:h-0 details-content:overflow-clip details-content:transition-[height,content-visibility] details-content:duration-300 details-content:ease-out details-content:[transition-behavior:allow-discrete] open:details-content:h-auto"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 text-[17px] font-semibold text-ink transition-colors hover:text-cobalt [&::-webkit-details-marker]:hidden">
            <CasedText>{item.question}</CasedText>
            <svg
              aria-hidden
              viewBox="0 0 16 16"
              className="size-4 shrink-0 stroke-current transition-transform duration-300 group-open:rotate-45"
              fill="none"
            >
              <path
                d="M8 2.5v11M2.5 8h11"
                strokeWidth={1.5}
                strokeLinecap="round"
              />
            </svg>
          </summary>
          <p className={`max-w-3xl pb-5 ${SECTION_BODY}`}>
            <CasedText>{item.answer}</CasedText>
          </p>
        </details>
      ))}
    </div>
  );
}
