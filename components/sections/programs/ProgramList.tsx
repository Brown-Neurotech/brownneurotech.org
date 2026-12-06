import PageContainer from "@/components/layout/PageContainer";
import SectionHeader from "@/components/ui/SectionHeader";
import { PROGRAMS } from "@/lib/content";
import ProgramDetail from "./ProgramDetail";

export default function ProgramList({ eyebrow = "01 / Programs" }: { eyebrow?: string }) {
  return (
    <PageContainer as="section" id="programs" className="py-20 lg:py-28">
      <SectionHeader
        eyebrow={eyebrow}
        title="What we run"
        lede="Each program stands on its own. Together they form a path from a first recording to a finished project."
      />
      <div className="mt-14 border-b border-rule">
        {PROGRAMS.map((program, index) => (
          <ProgramDetail
            key={program.id}
            program={program}
            index={index}
            flipped={index % 2 === 1}
          />
        ))}
      </div>
    </PageContainer>
  );
}
