import PageContainer from "@/components/layout/PageContainer";
import FigureLabel from "@/components/ui/FigureLabel";
import { SITE } from "@/lib/site";

const FACTS = [
  { label: "Run by", value: "Brown undergraduates" },
  { label: "Focus", value: "Brain-computer interfaces" },
  { label: "Open to", value: "Every concentration" },
  { label: "First semester", value: SITE.launch },
];

/** Strip of headline facts that closes the hero. */
export default function HeroFacts() {
  return (
    <PageContainer className="relative">
      <dl className="grid grid-cols-2 border-t border-rule lg:grid-cols-4">
        {FACTS.map((fact) => (
          <div key={fact.label} className="border-b border-rule py-5 pr-6 lg:border-b-0">
            <dt>
              <FigureLabel as="span">{fact.label}</FigureLabel>
            </dt>
            <dd className="mt-1 text-[15px] text-ink md:text-base">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </PageContainer>
  );
}
