import Image from "next/image";
import Link from "next/link";
import PageContainer from "./PageContainer";

const SOCIALS = [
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
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/brown-neurotech/",
    icon: (
      <>
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
      </>
    ),
  },
];

export default function Footer() {
  return (
    <footer className="bg-[#111321] bg-[url(/images/spike-trains.svg)] bg-size-[167%_100%] bg-center bg-no-repeat text-white sm:bg-size-[125%_100%] lg:bg-size-[100%_100%]">
      <PageContainer className="flex flex-col items-center py-10 text-center md:py-12">
        <Link href="/" className="focus-visible:outline-white">
          <Image
            src="/logo-white.svg"
            alt="Brown Neurotech home"
            width={170}
            height={50}
            className="h-auto w-36 md:w-[166px]"
          />
        </Link>
        <ul className="my-3 flex gap-2 text-white/85">
          {SOCIALS.map(({ label, href, icon }) => (
            <li key={href}>
              <a
                href={href}
                aria-label={label}
                className="grid size-11 place-items-center transition-colors hover:text-ice focus-visible:outline-white"
                target="_blank"
                rel="noopener noreferrer"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="size-[21px] fill-none stroke-current"
                  strokeWidth={1.65}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {icon}
                </svg>
              </a>
            </li>
          ))}
        </ul>
        <div className="space-y-1.5 text-sm leading-relaxed text-balance normal-case">
          <p className="text-white/70">© 2026 Brown Neurotech</p>
          <p className="text-white/90">
            Crafted by Heewon&nbsp;Seo, Youwei&nbsp;Zhen, and Aida&nbsp;Abkenova
            with&nbsp;
            <span role="img" aria-label="love">
              ❤️
            </span>
          </p>
        </div>
      </PageContainer>
    </footer>
  );
}
