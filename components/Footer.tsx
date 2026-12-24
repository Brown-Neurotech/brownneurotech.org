import Image from "next/image";
import Link from "next/link";
import PageContainer from "./PageContainer";

/** Without an `href`, the icon shows but isn't a link. */
const LINKS = [
  {
    label: "GitHub",
    href: "https://github.com/Brown-Neurotech",
    icon: (
      <>
        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
        <path d="M9 18c-4.51 2-5-2-7-2" />
      </>
    ),
  },
  {
    label: "Email",
    href: "",
    icon: (
      <>
        <rect x="2.5" y="4.5" width="19" height="15" rx="2" />
        <path d="m3 6.5 9 6.5 9-6.5" />
      </>
    ),
  },
  {
    label: "LinkedIn",
    href: "",
    icon: (
      <>
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
      </>
    ),
  },
  {
    label: "Instagram",
    href: "",
    icon: (
      <>
        <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
        <circle cx="12" cy="12" r="4.25" />
        <path d="M17.5 6.5h.01" />
      </>
    ),
  },
];

const ICON_BOX = "flex size-11 items-center justify-center text-white/70";

export default function Footer() {
  return (
    <footer className="bg-navy text-white">
      <PageContainer className="flex flex-col items-center py-10 text-center">
        <Link href="/" className="focus-visible:outline-white">
          <Image
            src="/logo-white.svg"
            alt="Brown Neurotech home"
            width={210}
            height={59}
          />
        </Link>

        <ul className="mt-3 flex gap-2">
          {LINKS.map(({ label, href, icon }) => {
            const glyph = (
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                className="size-6 fill-none stroke-current"
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {icon}
              </svg>
            );
            return href ? (
              <li key={label}>
                <a
                  href={href}
                  target={href.startsWith("https:") ? "_blank" : undefined}
                  aria-label={label}
                  className={`${ICON_BOX} transition-colors hover:text-white focus-visible:outline-white`}
                >
                  {glyph}
                </a>
              </li>
            ) : (
              <li key={label} aria-hidden className={ICON_BOX}>
                {glyph}
              </li>
            );
          })}
        </ul>

        <p className="mt-3 text-sm text-white/70 normal-case">
          © 2026 Brown Neurotech
        </p>
        <p className="mt-1 text-[15px] text-white/90 normal-case">
          Crafted by Heewon Seo, Youwei Zhen, and Aida Abkenova with ❤️
        </p>
      </PageContainer>
    </footer>
  );
}
