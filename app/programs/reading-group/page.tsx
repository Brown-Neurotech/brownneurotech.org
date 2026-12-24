import type { Metadata } from "next";
import PageContainer from "@/components/PageContainer";
import CitationList from "./CitationList";
import PageHeader from "@/components/PageHeader";
import { getFoundationalReading } from "@/lib/papers";
import { getEventSchedule, type ClubEvent } from "@/lib/events";
import CasedText from "@/components/CasedText";

const INTRO =
  "Our student-led reading group explores foundational and emerging research in neurotechnology and brain-computer interfaces.";

export const metadata: Metadata = {
  title: "Reading Group",
  description: INTRO,
};

const SECTION_HEADING =
  "text-[1.75rem] font-bold leading-tight tracking-[-0.025em] text-ink md:text-[2rem]";
const READING_HEADING = "text-base font-semibold text-ink";

function formatDate(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function UpcomingDiscussion({ meeting }: { meeting: ClubEvent }) {
  const details = [
    formatDate(meeting.date),
    meeting.time,
    meeting.location,
  ].filter(Boolean);
  return (
    <section aria-labelledby="upcoming-heading">
      <h2 id="upcoming-heading" className={SECTION_HEADING}>
        Upcoming Discussion
      </h2>
      <h3 className="mt-6 text-subheading text-ink">
        <CasedText>{meeting.title}</CasedText>
      </h3>
      <p className="mt-2 text-base text-ink-soft">{details.join(" · ")}</p>
      {meeting.url && (
        <a
          href={meeting.url}
          className="mt-2 inline-block text-base font-medium text-cobalt underline decoration-cobalt/40 underline-offset-4 hover:decoration-cobalt"
        >
          Event details
        </a>
      )}
      {meeting.required.length > 0 && (
        <>
          <h4 className={`mt-8 ${READING_HEADING}`}>Required Reading</h4>
          <div className="mt-3">
            <CitationList papers={meeting.required} />
          </div>
        </>
      )}
      {meeting.optional.length > 0 && (
        <>
          <h4 className={`mt-6 ${READING_HEADING}`}>Optional Reading</h4>
          <div className="mt-3">
            <CitationList papers={meeting.optional} />
          </div>
        </>
      )}
    </section>
  );
}

function PastDiscussions({ meetings }: { meetings: ClubEvent[] }) {
  return (
    <section aria-labelledby="past-heading">
      <h2 id="past-heading" className={SECTION_HEADING}>
        Past Discussions
      </h2>
      <ol className="mt-8 space-y-10">
        {meetings.map((meeting) => (
          <li key={meeting.id}>
            <p className="text-caption text-ink-faint">
              {formatDate(meeting.date)}
            </p>
            <h3 className="mt-1 text-subheading text-ink">
              <CasedText>{meeting.title}</CasedText>
            </h3>
            <div className="mt-3">
              <CitationList
                papers={[...meeting.required, ...meeting.optional]}
              />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default async function ReadingGroupPage() {
  const schedule = await getEventSchedule();
  const isMeeting = (event: ClubEvent) => event.type === "reading-group";
  const upcoming = schedule.upcoming.find(isMeeting);
  const past = schedule.past.filter(isMeeting);
  const categories = getFoundationalReading();

  return (
    <>
      <PageHeader title="Reading Group" />
      <PageContainer className="pt-14 pb-20 md:pt-16 md:pb-24 lg:pt-20 lg:pb-28">
        <div className="max-w-[960px] space-y-16 md:space-y-20">
          <p className="max-w-3xl text-lead text-ink">{INTRO}</p>

          {upcoming && <UpcomingDiscussion meeting={upcoming} />}

          <section aria-labelledby="foundational-heading">
            <h2 id="foundational-heading" className={SECTION_HEADING}>
              Foundational Reading List
            </h2>
            <p className="mt-3 text-body text-ink-soft">
              Selected research papers covering the foundations and major
              developments in neurotechnology.
            </p>
            <div className="mt-10 space-y-10">
              {categories.map((category) => (
                <section
                  key={category.id}
                  aria-labelledby={`category-${category.id}`}
                >
                  <h3
                    id={`category-${category.id}`}
                    className="text-subheading text-ink"
                  >
                    {category.title}
                  </h3>
                  <div className="mt-4">
                    <CitationList papers={category.papers} />
                  </div>
                </section>
              ))}
            </div>
          </section>

          {past.length > 0 && <PastDiscussions meetings={past} />}
        </div>
      </PageContainer>
    </>
  );
}
