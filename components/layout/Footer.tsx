import Link from "next/link";
import ButtonLink from "@/components/ui/ButtonLink";
import { PROGRAMS } from "@/lib/content";
import { CONNECT, CRAFTED_BY, FOOTER_LINKS, SITE } from "@/lib/site";
import PageContainer from "./PageContainer";
import CopyrightYears from "./footer/CopyrightYears";
import ElectrodeField from "./footer/ElectrodeField";
import FooterColumn from "./footer/FooterColumn";

const PROGRAM_LINKS = PROGRAMS.map((program) => ({
  label: program.title,
  href: `/programs#${program.id}`,
}));

const META = "font-mono text-[11px] uppercase tracking-[0.14em] text-[#7F97B0]";

export default function Footer() {
  return (
    <footer className="relative isolate overflow-hidden bg-navy">
      <ElectrodeField />

      <PageContainer className="relative pt-16 lg:pt-20">
        <div className="grid gap-x-12 gap-y-14 lg:grid-cols-12">
          <div data-quiet className="w-fit lg:col-span-5">
            <p className="max-w-sm text-2xl leading-snug tracking-[-0.03em] text-white md:text-[28px]">
              {SITE.tagline}
            </p>
            <ButtonLink href="/join" variant="inverse" className="mt-8">
              Join the interest list
            </ButtonLink>
          </div>

          <div className="grid grid-cols-2 gap-x-10 gap-y-12 sm:grid-cols-3 lg:col-span-7 lg:justify-items-end">
            <FooterColumn title="Explore" links={FOOTER_LINKS} />
            <FooterColumn title="Programs" links={PROGRAM_LINKS} />
            <FooterColumn title="Connect" links={CONNECT} />
          </div>
        </div>

        {/* Oversized wordmark: decorative, so the dot field shows through it. */}
        <Link
          href="/"
          aria-label={`${SITE.name} home`}
          className="mt-16 block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#739CC7] lg:mt-24"
        >
          <span
            aria-hidden
            className="block text-[min(12.1vw,193px)] leading-[0.8] font-medium tracking-[-0.065em] whitespace-nowrap text-white/90 select-none"
          >
            {SITE.name}
          </span>
        </Link>

        <div className="mt-8 border-t border-white/15 py-6 lg:mt-10">
          <div className={`flex flex-wrap justify-between gap-x-8 gap-y-2 ${META}`}>
            <p data-quiet>
              © <CopyrightYears since={SITE.foundedYear} /> {SITE.name} · Providence, RI
            </p>
            <p data-quiet>
              <span aria-hidden>♥</span> Crafted by {CRAFTED_BY.join(", ")}
            </p>
          </div>
          <p data-quiet className="mt-4 max-w-2xl text-[13px] leading-relaxed text-[#7F97B0]">
            A student organization at Brown University. Views expressed here are our own
            and do not represent the University. Photographs are credited where shown.
          </p>
        </div>
      </PageContainer>
    </footer>
  );
}
