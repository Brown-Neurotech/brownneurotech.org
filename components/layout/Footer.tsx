import Link from "next/link";
import PageContainer from "./PageContainer";
import ElectrodeField from "./footer/ElectrodeField";

type FooterLink = { label: string; href: string };

// Mirrors the navbar's top-level destinations.
const EXPLORE: FooterLink[] = [
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Resources", href: "#resources" },
  { label: "Events", href: "#events" },
];

// Fill in real addresses; links with an empty href are not rendered.
const CONNECT: FooterLink[] = [
  { label: "Email", href: "" },
  { label: "Instagram", href: "" },
  { label: "Discord", href: "" },
  { label: "GitHub", href: "" },
];

const LINK_CLASS =
  "text-[15px] text-[#A8B8CA] underline decoration-transparent underline-offset-4 transition-colors duration-200 hover:text-[#F1F5F9] hover:decoration-[#739CC7] focus-visible:text-[#F1F5F9] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#739CC7] md:text-base";

function LinkColumn({ title, links }: { title: string; links: FooterLink[] }) {
  const available = links.filter((link) => link.href);
  if (available.length === 0) return null;

  return (
    <nav aria-label={title} data-quiet>
      <h2 className="text-base font-medium text-[#F1F5F9]">{title}</h2>
      <ul className="mt-5 space-y-3">
        {available.map((link) => {
          const external = link.href.startsWith("http");
          return (
            <li key={link.label}>
              <a
                href={link.href}
                className={LINK_CLASS}
                {...(external && { target: "_blank", rel: "noreferrer" })}
              >
                {link.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export default function Footer() {
  return (
    <footer className="relative isolate overflow-hidden bg-[#142333]">
      <ElectrodeField />

      <PageContainer className="relative pt-14">
        <div className="flex flex-col gap-12 md:flex-row md:justify-between">
          <div data-quiet className="w-fit">
            <Link
              href="/"
              aria-label="Brown Neurotech home"
              className="inline-block text-2xl leading-[1.05] font-medium tracking-[-0.02em] text-[#F1F5F9] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#739CC7]"
            >
              Brown
              <br />
              Neurotech
            </Link>
            <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-[#A8B8CA] md:text-base">
              A student-led neurotechnology organization at Brown University.
            </p>
          </div>
          <div className="flex gap-16 lg:gap-24">
            <LinkColumn title="Explore" links={EXPLORE} />
            <LinkColumn title="Connect" links={CONNECT} />
          </div>
        </div>

        <div className="mt-12 flex flex-wrap justify-between gap-x-6 gap-y-2 border-t border-[#344657] py-5 text-sm text-[#8FA2B7]">
          <p data-quiet>© 2026 Brown Neurotech</p>
          <p data-quiet>
            Crafted by HS <span aria-hidden>♥</span>
          </p>
        </div>
      </PageContainer>
    </footer>
  );
}
