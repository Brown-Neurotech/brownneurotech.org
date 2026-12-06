import PageContainer from "@/components/layout/PageContainer";
import Reveal from "@/components/motion/Reveal";
import SectionHeader from "@/components/ui/SectionHeader";
import { FAQ } from "@/lib/content";

function PlusIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="none"
      aria-hidden
      className="shrink-0 text-cobalt transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-open:rotate-45 motion-reduce:transition-none"
    >
      <path d="M8 2.5v11M2.5 8h11" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function FaqItem({ question, answer }: { question: string; answer: string }) {
  return (
    <details className="group border-b border-rule">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 transition-colors duration-200 hover:text-cobalt focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt motion-reduce:transition-none [&::-webkit-details-marker]:hidden">
        <h3 className="font-display text-2xl tracking-[-0.04em] md:text-3xl">{question}</h3>
        <PlusIcon />
      </summary>
      <p className="max-w-2xl pb-8 text-base leading-relaxed text-ink-soft md:text-lg">
        {answer}
      </p>
    </details>
  );
}

export default function Faq({ eyebrow = "03 / Questions" }: { eyebrow?: string }) {
  return (
    <PageContainer as="section" id="faq" className="py-20 lg:py-28">
      <SectionHeader eyebrow={eyebrow} title="Common questions" />
      <div className="mt-14 grid lg:grid-cols-12">
        <Reveal stagger={0.06} className="border-t border-rule lg:col-span-9 lg:col-start-4">
          {FAQ.map((item) => (
            <FaqItem key={item.question} {...item} />
          ))}
        </Reveal>
      </div>
    </PageContainer>
  );
}
