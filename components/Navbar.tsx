"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import PageContainer from "./PageContainer";

const NAV_ITEMS = [
  { label: "events", href: "/events" },
  { label: "resources", href: "/resources" },
  { label: "opportunities", href: "/opportunities" },
  { label: "join", href: "/join" },
];

const ABOUT_LINKS = [
  {
    label: "about us",
    href: "/about",
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 16v-5m0-3.4v.2" />
      </>
    ),
  },
  {
    label: "what we do",
    href: "/#programs",
    icon: <path d="M2 12h5l3-8 4 16 3-8h5" />,
  },
  {
    label: "our team",
    href: "/team",
    icon: (
      <>
        <circle cx="9" cy="8" r="3.25" />
        <path d="M2.5 19c0-3.4 2.9-5.5 6.5-5.5s6.5 2.1 6.5 5.5M16 5a3.25 3.25 0 0 1 0 6.2m2 2.8c2.2.9 3.5 2.6 3.5 5" />
      </>
    ),
  },
];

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

function AboutMenu({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate: () => void;
}) {
  const [mode, setMode] = useState<"closed" | "hover" | "open">("closed");
  const trigger = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLLIElement>(null);
  const expanded = mode !== "closed";
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!expanded) return;
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target))
        setMode("closed");
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (root.current?.contains(document.activeElement))
        trigger.current?.focus();
      setMode("closed");
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [expanded]);

  return (
    <li
      ref={root}
      className="relative border-rule max-nav:border-b nav:flex nav:h-header nav:items-center"
      onPointerEnter={(event) => {
        window.clearTimeout(timer.current);
        if (
          event.pointerType === "mouse" &&
          window.matchMedia("(min-width: 52rem)").matches &&
          !expanded
        )
          timer.current = window.setTimeout(() => setMode("hover"), 115);
      }}
      onPointerLeave={() => {
        window.clearTimeout(timer.current);
        if (mode !== "hover") return;
        timer.current = window.setTimeout(() => {
          if (!root.current?.contains(document.activeElement))
            setMode("closed");
        }, 130);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setMode("closed");
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-expanded={expanded}
        aria-controls="club-links"
        data-current={
          ABOUT_LINKS.some(({ href }) => href === pathname) || undefined
        }
        className="nav-link flex w-full min-h-11 cursor-pointer items-center justify-between gap-2 py-3 font-medium"
        onClick={() => {
          window.clearTimeout(timer.current);
          setMode(mode === "open" ? "closed" : "open");
        }}
      >
        <span>about</span>
        <svg
          aria-hidden="true"
          width="10"
          height="7"
          viewBox="0 0 12 8"
          fill="none"
          className={`transition-transform ${expanded ? "rotate-180" : ""}`}
        >
          <path
            d="m1.5 1.75 4.5 4.5 4.5-4.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      <div id="club-links" inert={!expanded}>
        <div className="min-h-0 overflow-hidden">
          <ul className="space-y-0.5 pb-2 nav:p-2">
            {ABOUT_LINKS.map(({ label, href, icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={pathname === href ? "page" : undefined}
                  onClick={() => {
                    setMode("closed");
                    onNavigate();
                  }}
                  className="group flex min-h-11 items-center gap-3 rounded-lg px-3 text-base font-medium tracking-tight text-white/80 transition-colors hover:bg-white/[0.08] hover:text-white focus-visible:bg-white/[0.08] focus-visible:text-white aria-[current=page]:text-white aria-[current=page]:underline underline-offset-4"
                >
                  <svg
                    aria-hidden="true"
                    className="size-5 text-white/65 transition-colors group-hover:text-white"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.65"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {icon}
                  </svg>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </li>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const scrolled = useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > 0,
    () => false,
  );
  const header = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const open = openedOn === pathname;
  const close = () => setOpenedOn(null);

  useEffect(() => {
    if (!open) return;
    function dismiss(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !header.current?.contains(event.target)
      )
        close();
    }
    const desktop = window.matchMedia("(min-width: 52rem)");
    desktop.addEventListener("change", close);
    document.addEventListener("pointerdown", dismiss);
    return () => {
      desktop.removeEventListener("change", close);
      document.removeEventListener("pointerdown", dismiss);
    };
  }, [open]);

  return (
    <header
      ref={header}
      className="site-header sticky top-0 z-50 text-ink"
      data-overlay={(pathname === "/" && !open && !scrolled) || undefined}
      onBlur={(event) => {
        if (
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget)
        )
          close();
      }}
      onKeyDown={(event) => {
        if (
          open &&
          event.key === "Escape" &&
          !event.currentTarget.querySelector("#main-links [aria-expanded=true]")
        ) {
          close();
          button.current?.focus();
        }
      }}
    >
      <PageContainer
        as="nav"
        aria-label="Main"
        className="flex h-header items-center justify-between"
      >
        <Link
          href="/"
          onClick={close}
          aria-current={pathname === "/" ? "page" : undefined}
          className="flex min-h-11 items-center"
        >
          <Image
            src="/logo-white.svg"
            alt="Brown Neurotech"
            className="h-auto w-32 nav:w-36"
            width={144}
            height={43}
            priority
          />
        </Link>

        <button
          ref={button}
          type="button"
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="main-links"
          onClick={() => setOpenedOn(open ? null : pathname)}
          className="relative -mr-3 flex size-11 items-center justify-center nav:hidden"
        >
          <span
            className={`absolute h-[1.5px] w-5 bg-current transition-transform ${open ? "rotate-45" : "-translate-y-1"}`}
          />
          <span
            className={`absolute h-[1.5px] w-5 bg-current transition-transform ${open ? "-rotate-45" : "translate-y-1"}`}
          />
        </button>

        <ul
          id="main-links"
          className={`${open ? "block" : "hidden"} nav:flex nav:items-center nav:gap-4 lg:gap-8`}
        >
          <AboutMenu
            key={pathname + open}
            pathname={pathname}
            onNavigate={close}
          />
          {NAV_ITEMS.map(({ label, href }) => (
            <li
              key={href}
              className="border-rule max-nav:border-b max-nav:last:border-b-0"
            >
              <Link
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                onClick={close}
                className="nav-link flex min-h-11 items-center py-3 font-medium"
              >
                <span>{label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </PageContainer>
    </header>
  );
}
