import type { Metadata } from "next";
import PageContainer from "@/components/layout/PageContainer";
import AccentText from "@/components/ui/AccentText";
import PageHeader from "@/components/ui/PageHeader";
import Photo from "@/components/ui/Photo";
import { ABOUT } from "@/lib/content";

export const metadata: Metadata = {
  title: "About",
  description:
    "Brown Neurotech is a student-run organization at Brown University making neurotechnology accessible to students of all backgrounds.",
};

export default function AboutPage() {
  return (
    <>
      <PageHeader id="about" title="About Us" />
      <PageContainer as="article" className="pt-14 pb-20 md:pt-16 md:pb-24 lg:pt-20 lg:pb-28">
        <p id="mission" className="max-w-4xl scroll-mt-28 text-lead text-ink">
          <AccentText segments={ABOUT.mission} />
        </p>
        <div className="mt-12 grid items-start gap-x-16 gap-y-12 md:mt-14 lg:grid-cols-12">
          <div className="max-w-2xl space-y-6 text-body text-ink-soft lg:col-span-6">
            {ABOUT.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <Photo
            id="campus"
            aspect="aspect-[4/3]"
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="lg:col-span-5 lg:col-start-8"
          />
        </div>
      </PageContainer>
    </>
  );
}
