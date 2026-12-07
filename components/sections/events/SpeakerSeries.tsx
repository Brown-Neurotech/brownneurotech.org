import PageContainer from "@/components/layout/PageContainer";
import ProgramDetail from "@/components/sections/programs/ProgramDetail";
import SectionHeader from "@/components/ui/SectionHeader";
import { PROGRAMS } from "@/lib/content";

const index = PROGRAMS.findIndex((program) => program.id === "speakers");

export default function SpeakerSeries() {
  return (
    <PageContainer as="section" id="speaker-series" className="pb-20 lg:pb-28">
      <SectionHeader eyebrow="02 / Speaker series" title="Speaker series" />
      <div className="mt-14 border-b border-rule">
        <ProgramDetail program={PROGRAMS[index]} index={index} />
      </div>
    </PageContainer>
  );
}
