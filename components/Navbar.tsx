"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, useSyncExternalStore } from "react";
import PageContainer from "./PageContainer";

const NAV_ITEMS = [
  { label: "about", href: "/about" },
  { label: "team", href: "/team" },
  { label: "projects", href: "/programs/projects" },
  { label: "events", href: "/events" },
  { label: "opportunities", href: "/opportunities" },
  { label: "join", href: "/join" },
];

const MOBILE_MENU_ID = "mobile-menu";
const MENU_ICON_LINE = "absolute h-px w-5 bg-ink";

function isActivePath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

// Move focus without creating a hash-only history entry before the next route.
export function SkipLink() {
  return (
    <a
      href="#main"
      onClick={(event) => {
        const main = document.getElementById("main");
        if (!main) return;
        event.preventDefault();
        main.focus();
      }}
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-sm focus:bg-cobalt focus:px-4 focus:py-3 focus:text-white"
    >
      Skip to content
    </a>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const home = pathname === "/";
  const scrolled = useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > 0,
    () => false,
  );
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // The mobile menu remembers the page it was opened on, so navigating closes it.
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const menuOpen = openedOn === pathname;
  const closeMenu = () => setOpenedOn(null);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-[background-color,border-color] ${
        home
          ? `spectrum-header text-white ${scrolled || menuOpen ? "border-white/10 bg-[#0b0a10]/95 backdrop-blur-md" : "border-transparent"}`
          : scrolled || menuOpen
            ? "border-rule bg-paper/70 backdrop-blur-md"
            : "border-transparent bg-transparent"
      }`}
      onKeyDown={(event) => {
        if (event.key === "Escape" && menuOpen) {
          closeMenu();
          menuButtonRef.current?.focus();
        }
      }}
    >
      <nav aria-label="Main">
        <PageContainer
          className={`flex items-center justify-between ${home ? "h-[73px] md:h-[83px]" : "h-16"}`}
        >
          <Link href="/" onClick={closeMenu}>
            <Image
              src={home ? "/logo-white.svg" : "/logo.svg"}
              alt="Brown Neurotech"
              className={home ? "h-auto w-32 md:w-[144px]" : undefined}
              width={113}
              height={32}
              priority
            />
          </Link>

          <ul className="hidden items-center gap-4 md:flex lg:gap-8">
            {NAV_ITEMS.map(({ label, href }) => {
              const active = isActivePath(pathname, href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`text-sm font-medium transition-colors hover:text-cobalt ${
                      active ? "text-cobalt" : "text-ink"
                    }`}
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <button
            ref={menuButtonRef}
            type="button"
            aria-label="Menu"
            aria-expanded={menuOpen}
            aria-controls={MOBILE_MENU_ID}
            onClick={() => setOpenedOn(menuOpen ? null : pathname)}
            className="relative -mr-3 flex size-11 items-center justify-center md:hidden"
          >
            <span
              className={`${MENU_ICON_LINE} ${menuOpen ? "rotate-45" : "-translate-y-1"}`}
            />
            <span
              className={`${MENU_ICON_LINE} ${menuOpen ? "-rotate-45" : "translate-y-1"}`}
            />
          </button>
        </PageContainer>

        <PageContainer
          as="ul"
          id={MOBILE_MENU_ID}
          hidden={!menuOpen}
          className="absolute inset-x-0 top-full border-b border-rule bg-paper py-2 md:hidden"
        >
          {NAV_ITEMS.map(({ label, href }) => {
            const active = isActivePath(pathname, href);
            return (
              <li key={href} className="border-b border-rule last:border-b-0">
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  onClick={closeMenu}
                  className={`block py-4 text-lg ${active ? "text-cobalt" : "text-ink"}`}
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </PageContainer>
      </nav>
    </header>
  );
}
