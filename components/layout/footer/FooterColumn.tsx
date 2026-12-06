import Link from "next/link";
import type { ExternalLink } from "@/lib/site";

const LINK =
  "text-[15px] text-[#C3D0DE] underline decoration-transparent underline-offset-4 transition-colors duration-200 hover:text-white hover:decoration-[#739CC7] focus-visible:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#739CC7] motion-reduce:transition-none";

type FooterColumnProps = {
  title: string;
  links: ExternalLink[];
};

/** One titled list of footer links. Links without an href are left out; an empty column renders nothing. */
export default function FooterColumn({ title, links }: FooterColumnProps) {
  const available = links.filter((link) => link.href);
  if (available.length === 0) return null;

  return (
    <nav aria-label={title} data-quiet>
      <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7F97B0]">
        {title}
      </h2>
      <ul className="mt-5 space-y-3">
        {available.map((link) => (
          <li key={link.label}>
            {link.href.startsWith("/") ? (
              <Link href={link.href} className={LINK}>
                {link.label}
              </Link>
            ) : (
              <a
                href={link.href}
                className={LINK}
                {...(link.href.startsWith("http") && { target: "_blank", rel: "noreferrer" })}
              >
                {link.label}
              </a>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
