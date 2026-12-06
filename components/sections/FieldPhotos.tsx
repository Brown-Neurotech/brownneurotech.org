import PageContainer from "@/components/layout/PageContainer";
import Reveal from "@/components/motion/Reveal";
import Photo from "@/components/ui/Photo";
import SectionHeader from "@/components/ui/SectionHeader";

/** What the hardware looks like in practice: one large photo and two beside it. */
export default function FieldPhotos({ eyebrow = "04 / Hardware" }: { eyebrow?: string }) {
  return (
    <PageContainer as="section" id="hardware" className="py-20 lg:py-28">
      <SectionHeader
        eyebrow={eyebrow}
        title="What you get your hands on."
        lede="Workshops and project teams use open hardware like OpenBCI: boards and headsets you can take apart, rewire, and write your own code for."
      />

      <Reveal stagger={0.1} className="mt-14 grid gap-x-4 gap-y-10 lg:grid-cols-12">
        <Photo
          id="headset"
          label="Fig. 03.1"
          aspect="aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[560px]"
          sizes="(min-width: 1024px) 58vw, 100vw"
          className="flex flex-col lg:col-span-7 [&>div]:flex-1"
        />
        <div className="grid gap-y-10 sm:grid-cols-2 sm:gap-x-4 lg:col-span-5 lg:grid-cols-1">
          <Photo id="board" label="Fig. 03.2" aspect="aspect-[16/10]" sizes="(min-width: 1024px) 40vw, 100vw" />
          <Photo id="experiment" label="Fig. 03.3" aspect="aspect-[16/10]" sizes="(min-width: 1024px) 40vw, 100vw" />
        </div>
      </Reveal>
    </PageContainer>
  );
}
