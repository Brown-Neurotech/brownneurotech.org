"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, useSyncExternalStore } from "react";
import { NAV_ITEMS } from "@/lib/site";
import PageContainer from "./PageContainer";
import MobileMenu, { MenuButton } from "./navbar/MobileMenu";
import NavItemLink from "./navbar/NavItem";
import { isActivePath } from "./navbar/types";

const MOBILE_MENU_ID = "mobile-menu";

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

function useScrolled() {
  return useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > 0,
    () => false,
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const scrolled = useScrolled();
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // The mobile menu remembers the page it was opened on, so navigating closes it.
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const mobileOpen = openedOn === pathname;
  const solid = scrolled || mobileOpen;
  const closeMenu = () => setOpenedOn(null);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-[background-color,border-color] duration-200 motion-reduce:transition-none ${
        solid
          ? "border-rule bg-paper/70 backdrop-blur-md"
          : "border-transparent bg-transparent"
      }`}
      onKeyDown={(event) => {
        if (event.key === "Escape" && mobileOpen) {
          closeMenu();
          menuButtonRef.current?.focus();
        }
      }}
    >
      <PageContainer
        as="nav"
        aria-label="Main"
        className="flex h-16 items-center justify-between"
      >
        <Link
          href="/"
          onClick={closeMenu}
          className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt"
        >
          <Image
            src="/logo.svg"
            alt="Brown Neurotech"
            width={113}
            height={32}
            priority
          />
        </Link>

        <ul className="hidden items-center gap-8 md:flex">
          {NAV_ITEMS.map((item) => (
            <li key={item.href}>
              <NavItemLink
                item={item}
                active={isActivePath(pathname, item.href)}
              />
            </li>
          ))}
        </ul>

        <MenuButton
          open={mobileOpen}
          controls={MOBILE_MENU_ID}
          buttonRef={menuButtonRef}
          onClick={() => setOpenedOn(mobileOpen ? null : pathname)}
        />
      </PageContainer>

      {mobileOpen && (
        <MobileMenu
          id={MOBILE_MENU_ID}
          items={NAV_ITEMS}
          pathname={pathname}
          onNavigate={closeMenu}
        />
      )}
    </header>
  );
}
