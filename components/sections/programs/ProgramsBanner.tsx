import PageContainer from "@/components/layout/PageContainer";
import Reveal from "@/components/motion/Reveal";
import Photo from "@/components/ui/Photo";

/** Wide photograph that opens the programs page. */
export default function ProgramsBanner() {
  return (
    <PageContainer className="pt-16 lg:pt-20">
      <Reveal>
        <Photo id="cap" aspect="aspect-[4/3] md:aspect-[21/9]" sizes="100vw" eager />
      </Reveal>
    </PageContainer>
  );
}
