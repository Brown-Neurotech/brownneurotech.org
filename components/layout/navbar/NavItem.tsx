import Link from "next/link";
import type { NavItem } from "./types";

type NavItemLinkProps = {
  item: NavItem;
  active: boolean;
};

/** A navbar link; the current page is cobalt and underlined. */
export default function NavItemLink({ item, active }: NavItemLinkProps) {
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={`text-sm font-medium underline-offset-[6px] transition-colors duration-200 hover:text-cobalt focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt motion-reduce:transition-none ${
        active ? "text-cobalt underline decoration-cobalt" : "text-ink"
      }`}
    >
      {item.label}
    </Link>
  );
}
