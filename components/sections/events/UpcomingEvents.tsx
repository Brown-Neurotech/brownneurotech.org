import PageContainer from "@/components/layout/PageContainer";
import SectionHeader from "@/components/ui/SectionHeader";
import { EVENTS_UPCOMING_NOTE } from "@/lib/content";
import { SITE } from "@/lib/site";

export default function UpcomingEvents() {
  return (
    <PageContainer as="section" id="upcoming" className="py-20 lg:py-28">
      <SectionHeader
        eyebrow="01 / Upcoming"
        title={`Starting ${SITE.launch}`}
        lede={EVENTS_UPCOMING_NOTE}
      />
    </PageContainer>
  );
}
