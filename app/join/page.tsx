import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import { SIGNUP_URL } from "@/lib/signup-url";

export const metadata: Metadata = {
  title: "Get Involved",
  description:
    "Join Brown Neurotech: open to students of all backgrounds and experience levels. Fill out the interest form for updates on meetings, workshops, and projects.",
};

export default function JoinPage() {
  return (
    <PageHeader
      title="join Brown Neurotech"
      standalone
      action={
        <a
          href={SIGNUP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-12 items-center rounded-lg bg-navy px-6 font-semibold text-white transition-colors hover:bg-cobalt"
        >
          Join the interest list
        </a>
      }
    >
      All Brown undergraduates are welcome, whatever your concentration or
      experience. Sign up to hear about workshops, reading groups, and project
      teams.
    </PageHeader>
  );
}
