"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import PageContainer from "../PageContainer";
import { ChevronDown } from "./icons";
import { EASE, hasDropdown, isActivePath, type NavItem } from "./types";

type MenuButtonProps = {
  open: boolean;
  controls: string;
  onClick: () => void;
  buttonRef: React.Ref<HTMLButtonElement>;
};

export function MenuButton({ open, controls, onClick, buttonRef }: MenuButtonProps) {
  const line =
    "absolute h-px w-5 bg-[#15191F] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";

  return (
    <button
      ref={buttonRef}
      type="button"
      aria-label={open ? "Close menu" : "Open menu"}
      aria-expanded={open}
      aria-controls={controls}
      onClick={onClick}
      className="relative -mr-2 flex size-10 items-center justify-center focus-visible:outline-2 focus-visible:outline-[#144B9B] md:hidden"
    >
      <span className={`${line} ${open ? "rotate-45" : "-translate-y-1"}`} />
      <span className={`${line} ${open ? "-rotate-45" : "translate-y-1"}`} />
    </button>
  );
}

type MobileMenuProps = {
  id: string;
  items: NavItem[];
  open: boolean;
  pathname: string;
  reducedMotion: boolean;
  onNavigate: () => void;
};

export default function MobileMenu({ open, reducedMotion, ...panelProps }: MobileMenuProps) {
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          key="mobile-menu"
          id={panelProps.id}
          className="absolute inset-x-0 top-full overflow-clip border-b border-[#E3E8EF] bg-[#FCFDFF] md:hidden"
          initial={{ height: 0 }}
          animate={{ height: "auto" }}
          exit={{ height: 0 }}
          transition={reducedMotion ? { duration: 0 } : { duration: 0.3, ease: EASE }}
        >
          <MobilePanel reducedMotion={reducedMotion} {...panelProps} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function MobilePanel({
  id,
  items,
  pathname,
  reducedMotion,
  onNavigate,
}: Omit<MobileMenuProps, "open">) {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <nav aria-label="Mobile" className="max-h-[calc(100dvh-84px)] overflow-y-auto">
      <PageContainer as="ul" className="py-4">
        {items.map((item) => {
          const active = isActivePath(pathname, item.href);

          if (!hasDropdown(item)) {
            return (
              <li key={item.label} className="border-b border-[#E3E8EF] last:border-b-0">
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={onNavigate}
                  className={`block py-4 text-lg ${active ? "text-[#144B9B]" : "text-[#15191F]"}`}
                >
                  {item.label}
                </Link>
              </li>
            );
          }

          const isOpen = expanded === item.label;
          const panelId = `${id}-${item.label.toLowerCase().replace(/\s+/g, "-")}`;

          return (
            <li key={item.label} className="border-b border-[#E3E8EF] last:border-b-0">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setExpanded(isOpen ? null : item.label)}
                className="flex w-full items-center justify-between py-4 text-lg text-[#15191F]"
              >
                {item.label}
                <ChevronDown
                  size={16}
                  className={`transition-transform duration-[250ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.ul
                    id={panelId}
                    className="overflow-clip"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={reducedMotion ? { duration: 0 } : { duration: 0.25, ease: EASE }}
                  >
                    {item.dropdown.links.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          aria-current={isActivePath(pathname, link.href) ? "page" : undefined}
                          onClick={onNavigate}
                          className="block py-2.5 pl-4 text-base text-slate-600 last:pb-5"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </PageContainer>
    </nav>
  );
}
