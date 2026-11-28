"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useRef, useState } from "react";
import PageContainer from "../PageContainer";
import { ArrowDownRight } from "./icons";
import { EASE, EASE_IN_OUT, type DropdownContent } from "./types";

type MegaMenuProps = {
  id: string;
  activeKey: string | null;
  menu: DropdownContent | null;
  reducedMotion: boolean;
  onNavigate: () => void;
};

export default function MegaMenu({
  id,
  activeKey,
  menu,
  reducedMotion,
  onNavigate,
}: MegaMenuProps) {
  const [height, setHeight] = useState(0);
  const observer = useRef<ResizeObserver | null>(null);

  // A measured height (rather than "auto") lets the shell resize smoothly between
  // menus; it resets on close so the next open doesn't resize from the last menu.
  const measure = useCallback((node: HTMLDivElement | null) => {
    observer.current?.disconnect();
    if (!node) {
      setHeight(0);
      return;
    }
    observer.current = new ResizeObserver(() => {
      if (node.offsetHeight > 0) setHeight(node.offsetHeight);
    });
    observer.current.observe(node);
  }, []);

  const instant = { duration: 0 };
  const resize = reducedMotion ? instant : { duration: 0.3, ease: EASE };
  const fadeIn = reducedMotion ? instant : { duration: 0.2, ease: EASE_IN_OUT };
  const fadeOut = reducedMotion ? instant : { duration: 0.18, ease: EASE_IN_OUT };
  const contentTransition = reducedMotion ? instant : { duration: 0.16, ease: EASE_IN_OUT };

  return (
    <AnimatePresence initial={false}>
      {menu && activeKey && (
        <motion.div
          key="dropdown-shell"
          id={id}
          className="absolute inset-x-0 top-full hidden overflow-clip border-b border-[#E3E8EF] bg-[#FCFDFF] md:block"
          initial={{ opacity: 0 }}
          animate={{
            opacity: 1,
            height: height || "auto",
            transition: { opacity: fadeIn, height: resize },
          }}
          exit={{ opacity: 0, transition: fadeOut }}
        >
          <div ref={measure}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeKey}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={contentTransition}
              >
                <PageContainer
                  className={`grid gap-16 py-12 ${menu.featured ? "grid-cols-3" : "grid-cols-2"}`}
                >
                  <div>
                    <h2 className="text-2xl font-medium tracking-[-0.03em] text-[#15191F]">
                      {menu.title}
                    </h2>
                    {menu.description && (
                      <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-slate-500">
                        {menu.description}
                      </p>
                    )}
                  </div>

                  <ul className="border-t border-[#E3E8EF]">
                    {menu.links.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          onClick={onNavigate}
                          className="group flex items-center justify-between border-b border-[#E3E8EF] py-4 text-base text-[#15191F] transition-colors duration-200 hover:text-[#144B9B] focus-visible:text-[#144B9B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#144B9B] motion-reduce:transition-none"
                        >
                          {link.label}
                          <ArrowDownRight
                            size={16}
                            className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5 motion-reduce:transition-none"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>

                  {menu.featured && (
                    <Link
                      href={menu.featured.href}
                      onClick={onNavigate}
                      className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#144B9B]"
                    >
                      {menu.featured.image && (
                        <div className="relative mb-4 aspect-[4/3] overflow-hidden bg-[#EEF3FA]">
                          <Image
                            src={menu.featured.image}
                            alt=""
                            fill
                            sizes="(min-width: 1280px) 400px, 33vw"
                            className="object-cover"
                          />
                        </div>
                      )}
                      <p className="text-base text-[#15191F] transition-colors duration-200 group-hover:text-[#144B9B]">
                        {menu.featured.title}
                      </p>
                      {menu.featured.description && (
                        <p className="mt-2 text-[15px] leading-relaxed text-slate-500">
                          {menu.featured.description}
                        </p>
                      )}
                    </Link>
                  )}
                </PageContainer>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
