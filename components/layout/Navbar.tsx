"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import PageContainer from "./PageContainer";
import MegaMenu from "./navbar/MegaMenu";
import MobileMenu, { MenuButton } from "./navbar/MobileMenu";
import { NavItemLink, NavItemTrigger } from "./navbar/NavItem";
import { hasDropdown, isItemActive, type NavItem } from "./navbar/types";

// Add a `dropdown` ({ title, description?, links, featured? }) to any item to turn it
// into a mega-menu trigger; items without submenu links render as plain links.
const NAV_ITEMS: NavItem[] = [
  {
    label: "About",
    href: "#about",
    dropdown: {
      title: "About",
      description: "Who we are, what we care about, and the people behind the club.",
      links: [
        { label: "Our mission", href: "#mission" },
        { label: "Our team", href: "#team" },
      ],
    },
  },
  {
    label: "Projects",
    href: "#projects",
    dropdown: {
      title: "Projects",
      description: "Student-led software and hardware projects, from signal processing to wearable BCIs.",
      links: [
        { label: "Current", href: "#current-projects" },
        { label: "Past", href: "#past-projects" },
      ],
    },
  },
  {
    label: "Resources",
    href: "#resources",
    dropdown: {
      title: "Resources",
      description: "Introductory material and workshops for anyone getting into neurotechnology.",
      links: [
        { label: "Getting started", href: "#getting-started" },
        { label: "Learning materials", href: "#learning-materials" },
        { label: "Workshops", href: "#workshops" },
        { label: "Blog", href: "#blog" },
      ],
    },
  },
  {
    label: "Events",
    href: "#events",
    dropdown: {
      title: "Events",
      description: "Talks, meetups, and hands-on sessions throughout the semester.",
      links: [
        { label: "Upcoming", href: "#upcoming-events" },
        { label: "Speaker series", href: "#speaker-series" },
      ],
    },
  },
  { label: "Contact", href: "#contact" },
];

const DROPDOWN_ID = "navbar-dropdown";
const MOBILE_MENU_ID = "mobile-menu";
const CLOSE_DELAY = 150;
const HOVER_QUERY = "(hover: hover) and (pointer: fine)";

function subscribeToHover(onChange: () => void) {
  const query = window.matchMedia(HOVER_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function useCanHover() {
  return useSyncExternalStore(
    subscribeToHover,
    () => window.matchMedia(HOVER_QUERY).matches,
    () => false,
  );
}

type MenuState = { label: string; pathname: string; pinned: boolean };

export default function Navbar() {
  const pathname = usePathname();
  const reducedMotion = useReducedMotion() ?? false;
  const canHover = useCanHover();

  // Open state remembers the pathname it was opened on, so navigating closes it.
  const [menu, setMenu] = useState<MenuState | null>(null);
  const [mobileOpenedOn, setMobileOpenedOn] = useState<string | null>(null);
  const activeMenu = menu?.pathname === pathname ? menu.label : null;
  const mobileOpen = mobileOpenedOn === pathname;

  const headerRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const triggers = useRef(new Map<string, HTMLButtonElement>());
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function cancelClose() {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }

  function openMenu(label: string, pinned: boolean) {
    cancelClose();
    setMenu({ label, pathname, pinned });
  }

  function closeMenu() {
    cancelClose();
    setMenu(null);
  }

  function closeAll() {
    closeMenu();
    setMobileOpenedOn(null);
  }

  function scheduleClose() {
    cancelClose();
    closeTimer.current = setTimeout(() => {
      closeTimer.current = null;
      setMenu(null);
    }, CLOSE_DELAY);
  }

  function toggleMenu(label: string) {
    if (activeMenu === label && menu?.pinned) closeMenu();
    else openMenu(label, true);
  }

  function isHoverPointer(event: React.PointerEvent) {
    return canHover && event.pointerType === "mouse";
  }

  useEffect(() => () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }, []);

  useEffect(() => {
    if (!activeMenu && !mobileOpen) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) {
        if (closeTimer.current) clearTimeout(closeTimer.current);
        setMenu(null);
        setMobileOpenedOn(null);
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [activeMenu, mobileOpen]);

  // The dropdown sits after the whole nav list in the DOM, so route Tab from an
  // open trigger into its panel and back out to the next item.
  function handleTab(event: React.KeyboardEvent) {
    if (!activeMenu) return;

    const trigger = triggers.current.get(activeMenu);
    const panelLinks = Array.from(
      document.getElementById(DROPDOWN_ID)?.querySelectorAll<HTMLElement>("a") ?? [],
    );
    if (!trigger || panelLinks.length === 0) return;

    const target = event.target as HTMLElement;
    const navItems = Array.from(
      listRef.current?.querySelectorAll<HTMLElement>(":scope > li > a, :scope > li > button") ?? [],
    );

    if (!event.shiftKey && target === trigger) {
      event.preventDefault();
      panelLinks[0].focus();
    } else if (!event.shiftKey && target === panelLinks.at(-1)) {
      const next = navItems[navItems.indexOf(trigger) + 1];
      if (next) {
        event.preventDefault();
        next.focus();
      }
    } else if (event.shiftKey && target === panelLinks[0]) {
      event.preventDefault();
      trigger.focus();
    }
  }

  function handleEscape(event: React.KeyboardEvent) {
    if (activeMenu) {
      event.preventDefault();
      const trigger = triggers.current.get(activeMenu);
      closeMenu();
      trigger?.focus();
    } else if (mobileOpen) {
      event.preventDefault();
      setMobileOpenedOn(null);
      menuButtonRef.current?.focus();
    }
  }

  function handleFocus(event: React.FocusEvent) {
    if (!activeMenu) return;
    const target = event.target as Node;
    const inPanel = document.getElementById(DROPDOWN_ID)?.contains(target);
    if (target !== triggers.current.get(activeMenu) && !inPanel) closeMenu();
  }

  const activeItem = NAV_ITEMS.find((item) => item.label === activeMenu);
  const activeDropdown = activeItem && hasDropdown(activeItem) ? activeItem.dropdown : null;

  return (
    <header
      ref={headerRef}
      className="relative z-50 border-b border-[#E3E8EF] bg-[#FCFDFF]"
      onMouseEnter={cancelClose}
      onMouseLeave={() => {
        if (!document.activeElement?.matches(":focus-visible")) scheduleClose();
      }}
      onFocus={handleFocus}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) closeAll();
      }}
      onKeyDown={(event) => {
        if (event.key === "Tab") handleTab(event);
        else if (event.key === "Escape") handleEscape(event);
      }}
    >
      <PageContainer
        as="nav"
        aria-label="Main"
        className="flex h-[84px] items-center justify-between"
      >
        <Link
          href="/"
          onClick={closeAll}
          className="text-xl font-medium tracking-[-0.02em] text-[#15191F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#144B9B]"
        >
          Brown Neurotech
        </Link>

        <ul ref={listRef} className="hidden items-center gap-7 md:flex lg:gap-9">
          {NAV_ITEMS.map((item) => (
            <li key={item.label}>
              {hasDropdown(item) ? (
                <NavItemTrigger
                  item={item}
                  open={activeMenu === item.label}
                  active={isItemActive(pathname, item)}
                  controls={DROPDOWN_ID}
                  triggerRef={(node) => {
                    if (node) triggers.current.set(item.label, node);
                    else triggers.current.delete(item.label);
                  }}
                  onPointerEnter={(event) => {
                    if (isHoverPointer(event)) openMenu(item.label, false);
                  }}
                  onClick={() => toggleMenu(item.label)}
                />
              ) : (
                <NavItemLink
                  item={item}
                  active={isItemActive(pathname, item)}
                  onPointerEnter={(event) => {
                    if (isHoverPointer(event)) closeMenu();
                  }}
                  onClick={closeAll}
                />
              )}
            </li>
          ))}
        </ul>

        <MenuButton
          open={mobileOpen}
          controls={MOBILE_MENU_ID}
          buttonRef={menuButtonRef}
          onClick={() => {
            closeMenu();
            setMobileOpenedOn(mobileOpen ? null : pathname);
          }}
        />
      </PageContainer>

      <MegaMenu
        id={DROPDOWN_ID}
        activeKey={activeMenu}
        menu={activeDropdown}
        reducedMotion={reducedMotion}
        onNavigate={closeAll}
      />

      <MobileMenu
        id={MOBILE_MENU_ID}
        items={NAV_ITEMS}
        open={mobileOpen}
        pathname={pathname}
        reducedMotion={reducedMotion}
        onNavigate={closeAll}
      />
    </header>
  );
}
