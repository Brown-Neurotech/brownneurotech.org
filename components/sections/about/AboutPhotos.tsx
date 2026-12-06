import PageContainer from "@/components/layout/PageContainer";
import Reveal from "@/components/motion/Reveal";
import Photo from "@/components/ui/Photo";

/** Two photographs between the mission and the audience: the place, and the subject. */
export default function AboutPhotos() {
  return (
    <PageContainer className="pb-4">
      <Reveal stagger={0.1} className="grid gap-x-4 gap-y-10 lg:grid-cols-12">
        <Photo
          id="campus"
          aspect="aspect-[16/10] lg:aspect-auto lg:h-[440px]"
          sizes="(min-width: 1024px) 58vw, 100vw"
          className="lg:col-span-7"
        />
        <Photo
          id="neurons"
          aspect="aspect-[16/10] lg:aspect-auto lg:h-[440px]"
          sizes="(min-width: 1024px) 40vw, 100vw"
          className="lg:col-span-5"
        />
      </Reveal>
    </PageContainer>
  );
}
