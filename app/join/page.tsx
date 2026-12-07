import type { Metadata } from "next";
import PageContainer from "@/components/layout/PageContainer";
import ButtonLink from "@/components/ui/ButtonLink";
import PageHeader from "@/components/ui/PageHeader";
import { JOIN } from "@/lib/content";
import { SITE, SOCIAL_LINKS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Get Involved",
  description:
    "Join Brown Neurotech: open to students of all backgrounds and experience levels. Fill out the interest form for updates on meetings, workshops, and projects.",
};

const ROW = "grid gap-x-16 gap-y-6 lg:grid-cols-[35fr_65fr]";
const TEXT_LINK =
  "text-link text-cobalt underline decoration-cobalt/40 underline-offset-4 transition-colors duration-200 hover:decoration-cobalt focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt motion-reduce:transition-none";

export default function JoinPage() {
  const socials = SOCIAL_LINKS.filter((link) => link.href);
  const hasConnect = socials.length > 0 || Boolean(SITE.email);

  return (
    <>
      <PageHeader id="join" title="Get Involved" />
      <PageContainer className="pt-14 pb-20 md:pt-16 md:pb-24 lg:pt-20 lg:pb-28">
        <section aria-labelledby="join-heading" className={ROW}>
          <h2 id="join-heading" className="text-section text-ink">
            {JOIN.heading}
          </h2>
          <div className="max-w-2xl">
            <p className="text-lead text-ink">{JOIN.lead}</p>
            <div className="mt-5 space-y-4 text-body text-ink-soft">
              {JOIN.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            {SITE.signupUrl && (
              <ButtonLink href={SITE.signupUrl} className="mt-8">
                {JOIN.action}
              </ButtonLink>
            )}
          </div>
        </section>

        {/* Shown only once a social channel or the club email is configured in lib/site.ts. */}
        {hasConnect && (
          <section
            aria-labelledby="connect-heading"
            className={`${ROW} mt-16 border-t border-rule pt-16 md:mt-20 md:pt-20`}
          >
            <h2 id="connect-heading" className="text-section text-ink">
              {JOIN.connectHeading}
            </h2>
            <div className="max-w-2xl">
              <p className="text-body text-ink-soft">{JOIN.connectBody}</p>
              {socials.length > 0 && (
                <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
                  {socials.map((link) => (
                    <li key={link.label}>
                      <a href={link.href} target="_blank" rel="noreferrer" className={TEXT_LINK}>
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              {SITE.email && (
                <a href={`mailto:${SITE.email}`} className={`mt-5 inline-block ${TEXT_LINK}`}>
                  {SITE.email}
                </a>
              )}
            </div>
          </section>
        )}
      </PageContainer>
    </>
  );
}
