import CasedText from "@/components/ui/CasedText";
import { SECTION_BODY } from "@/components/ui/SectionHeading";

type FaqProps = {
  items: { question: string; answer: string }[];
};

/**
 * Questions as native disclosure rows: keyboard and screen-reader support come
 * from <details>. Where the browser can animate to `height: auto`, rows ease
 * open and closed; elsewhere, and with reduced motion, they switch instantly.
 */
export default function Faq({ items }: FaqProps) {
  return (
    <div className="divide-y divide-ink/[0.08]">
      {items.map((item) => (
        <details
          key={item.question}
          className="group [interpolate-size:allow-keywords] details-content:h-0 details-content:overflow-clip details-content:transition-[height,content-visibility] details-content:duration-300 details-content:ease-out details-content:[transition-behavior:allow-discrete] open:details-content:h-auto motion-reduce:details-content:transition-none"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 text-[17px] font-semibold text-ink transition-colors duration-200 hover:text-cobalt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt motion-reduce:transition-none [&::-webkit-details-marker]:hidden">
            <CasedText>{item.question}</CasedText>
            <svg
              aria-hidden
              viewBox="0 0 16 16"
              className="size-4 shrink-0 stroke-current transition-transform duration-300 group-open:rotate-45 motion-reduce:transition-none"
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
