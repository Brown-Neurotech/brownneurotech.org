import type { Metadata } from "next";
import AmbientPage from "@/components/layout/AmbientPage";
import PageContainer from "@/components/layout/PageContainer";
import Reveal from "@/components/motion/Reveal";
import ButtonLink from "@/components/ui/ButtonLink";
import { Card } from "@/components/ui/Card";
import CasedText from "@/components/ui/CasedText";
import SectionHeading, { SECTION_BODY } from "@/components/ui/SectionHeading";
import { JOIN } from "@/lib/content";
import { SITE, SOCIAL_LINKS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Get Involved",
  description:
    "Join Brown Neurotech: open to students of all backgrounds and experience levels. Fill out the interest form for updates on meetings, workshops, and projects.",
};

const TEXT_LINK =
  "text-[15px] font-medium text-cobalt underline decoration-cobalt/40 underline-offset-4 transition-colors duration-200 hover:decoration-cobalt focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt motion-reduce:transition-none";

export default function JoinPage() {
  const socials = SOCIAL_LINKS.filter((link) => link.href);
  const hasConnect = socials.length > 0 || Boolean(SITE.email);

  return (
    <AmbientPage className="flex flex-1 flex-col pt-16">
      <PageContainer className="pt-stage pb-stage">
        <Reveal y={10}>
          <div data-ambient-quiet className="max-w-2xl">
            <SectionHeading as="h1" id="join-heading" title={JOIN.heading} />
            <p className={`mt-3 ${SECTION_BODY}`}>
              <CasedText>{JOIN.lead}</CasedText>
            </p>
          </div>
        </Reveal>

        <Reveal y={10} className="mt-8 grid gap-module lg:grid-cols-2">
          {/* Alone, the form panel spans the row: text on the left, the button at bottom right. */}
          <Card
            className={`flex flex-col gap-6 ${
              hasConnect
                ? ""
                : "lg:col-span-2 lg:flex-row lg:items-end lg:justify-between lg:gap-panel"
            }`}
          >
            <div className="max-w-2xl">
              <SectionHeading id="form-heading" title={JOIN.formHeading} />
              <div className={`mt-3 ${SECTION_BODY}`}>
                {JOIN.body.map((paragraph) => (
                  <p key={paragraph}>
                    <CasedText>{paragraph}</CasedText>
                  </p>
                ))}
              </div>
            </div>
            {SITE.signupUrl && (
              <ButtonLink
                href={SITE.signupUrl}
                className="w-fit shrink-0 rounded-sm"
              >
                {JOIN.action}
              </ButtonLink>
            )}
          </Card>

          {/* Shown only once a social channel or the club email is set in lib/site.ts. */}
          {hasConnect && (
            <Card className="flex flex-col">
              <SectionHeading
                id="connect-heading"
                title={JOIN.connectHeading}
              />
              <p className={`mt-3 ${SECTION_BODY}`}>
                <CasedText>{JOIN.connectBody}</CasedText>
              </p>
              {socials.length > 0 && (
                <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
                  {socials.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                        className={TEXT_LINK}
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              {SITE.email && (
                <a
                  href={`mailto:${SITE.email}`}
                  className={`mt-4 w-fit normal-case ${TEXT_LINK}`}
                >
                  {SITE.email}
                </a>
              )}
            </Card>
          )}
        </Reveal>
      </PageContainer>
    </AmbientPage>
  );
}
