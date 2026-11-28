import Link from "next/link";
import { ChevronDown } from "./icons";
import type { NavItem } from "./types";

const ITEM_CLASS =
  "group relative inline-flex items-center gap-1.5 py-2 text-base transition-colors lg:text-[17px] duration-200 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#144B9B]";

function itemColor(active: boolean) {
  return active
    ? "text-[#144B9B]"
    : "text-[#15191F] hover:text-[#144B9B] focus-visible:text-[#144B9B]";
}

function Underline({ active }: { active: boolean }) {
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute inset-x-0 bottom-1 h-px origin-left bg-[#144B9B] transition-transform duration-[250ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
        active
          ? "scale-x-100"
          : "scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100"
      }`}
    />
  );
}

type NavItemLinkProps = {
  item: NavItem;
  active: boolean;
  onPointerEnter: (event: React.PointerEvent) => void;
  onClick: () => void;
};

export function NavItemLink({ item, active, onPointerEnter, onClick }: NavItemLinkProps) {
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      onPointerEnter={onPointerEnter}
      onClick={onClick}
      className={`${ITEM_CLASS} ${itemColor(active)}`}
    >
      {item.label}
      <Underline active={active} />
    </Link>
  );
}

type NavItemTriggerProps = {
  item: NavItem;
  open: boolean;
  active: boolean;
  controls: string;
  triggerRef: (node: HTMLButtonElement | null) => void;
  onPointerEnter: (event: React.PointerEvent) => void;
  onClick: () => void;
};

export function NavItemTrigger({
  item,
  open,
  active,
  controls,
  triggerRef,
  onPointerEnter,
  onClick,
}: NavItemTriggerProps) {
  return (
    <button
      ref={triggerRef}
      type="button"
      aria-expanded={open}
      aria-controls={controls}
      onPointerEnter={onPointerEnter}
      onClick={onClick}
      className={`${ITEM_CLASS} ${itemColor(open || active)}`}
    >
      {item.label}
      <ChevronDown
        size={13}
        className={`transition-transform duration-[250ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          open ? "rotate-180" : ""
        }`}
      />
      <Underline active={open || active} />
    </button>
  );
}
