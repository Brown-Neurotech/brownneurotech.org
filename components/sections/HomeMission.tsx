import Link from "next/link";
import PageContainer from "@/components/layout/PageContainer";
import Reveal from "@/components/motion/Reveal";
import AccentText from "@/components/ui/AccentText";
import { HOME_INTRO } from "@/lib/content";

/** Short introduction to the club, with a way through to the About page. */
export default function HomeMission() {
  return (
    <PageContainer as="section" id="mission" className="py-14 md:py-16 lg:py-20">
      <Reveal
        y={10}
        className="grid items-start gap-x-16 gap-y-6 md:grid-cols-3 lg:gap-x-20"
      >
        <h2 className="text-section text-ink">
          {HOME_INTRO.heading}
        </h2>
        <div className="max-w-3xl md:col-span-2">
          <p className="text-lead text-ink">
            <AccentText segments={HOME_INTRO.intro} />
          </p>
          <p className="mt-5 text-body text-ink-soft">
            {HOME_INTRO.body}
          </p>
          <Link
            href="/about"
            className="mt-6 inline-block text-link text-cobalt underline decoration-cobalt/40 underline-offset-4 transition-colors duration-200 hover:decoration-cobalt focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt motion-reduce:transition-none"
          >
            Learn more
          </Link>
        </div>
      </Reveal>
    </PageContainer>
  );
}
