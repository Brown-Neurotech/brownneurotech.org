import PaperReadingIllustration from "@/components/illustrations/PaperReadingIllustration";
import ProjectsIllustration from "@/components/illustrations/ProjectsIllustration";
import SpeakerSeriesIllustration from "@/components/illustrations/SpeakerSeriesIllustration";
import WorkshopsIllustration from "@/components/illustrations/WorkshopsIllustration";
import PageContainer from "@/components/layout/PageContainer";
import ActivityCard, { type Activity } from "@/components/ui/ActivityCard";
import SectionHeader from "@/components/ui/SectionHeader";

const ACTIVITIES: Activity[] = [
  {
    title: "Project teams",
    description:
      "Collaborate on semester-long software and hardware projects exploring neurotechnology and brain-computer interfaces.",
    Illustration: ProjectsIllustration,
    background: "#DCE7F5",
  },
  {
    title: "Hands-on workshops",
    description:
      "Learn how to record and analyze neural signals using tools like OpenBCI, regardless of your technical background.",
    Illustration: WorkshopsIllustration,
    background: "#D7E9DF",
  },
  {
    title: "Paper reading group",
    description:
      "Explore foundational and emerging neurotechnology research through student-led discussions.",
    Illustration: PaperReadingIllustration,
    background: "#EAE7DA",
  },
  {
    title: "Speaker series",
    description:
      "Meet researchers and industry professionals, learn about their work, and explore where the field is headed.",
    Illustration: SpeakerSeriesIllustration,
    background: "#E3E2EC",
  },
];

export default function WhatWeDo() {
  return (
    <PageContainer as="section" className="py-24 lg:py-28">
      <SectionHeader title="What we do" />

      <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {ACTIVITIES.map((activity) => (
          <ActivityCard key={activity.title} activity={activity} />
        ))}
      </div>
    </PageContainer>
  );
}
