import Link from "next/link";
import PageContainer from "../PageContainer";
import { isActivePath, type NavItem } from "./types";

type MenuButtonProps = {
  open: boolean;
  controls: string;
  onClick: () => void;
  buttonRef: React.Ref<HTMLButtonElement>;
};

export function MenuButton({
  open,
  controls,
  onClick,
  buttonRef,
}: MenuButtonProps) {
  const line = "absolute h-px w-5 bg-ink";

  return (
    <button
      ref={buttonRef}
      type="button"
      aria-label={open ? "Close menu" : "Open menu"}
      aria-expanded={open}
      aria-controls={controls}
      onClick={onClick}
      className="relative -mr-2 flex size-10 items-center justify-center focus-visible:outline-2 focus-visible:outline-cobalt md:hidden"
    >
      <span className={`${line} ${open ? "rotate-45" : "-translate-y-1"}`} />
      <span className={`${line} ${open ? "-rotate-45" : "translate-y-1"}`} />
    </button>
  );
}

type MobileMenuProps = {
  id: string;
  items: NavItem[];
  pathname: string;
  onNavigate: () => void;
};

/** The navigation as a list below the bar, on small screens. */
export default function MobileMenu({
  id,
  items,
  pathname,
  onNavigate,
}: MobileMenuProps) {
  return (
    <nav
      id={id}
      aria-label="Mobile"
      className="absolute inset-x-0 top-full border-b border-rule bg-paper md:hidden"
    >
      <PageContainer as="ul" className="py-2">
        {items.map((item) => {
          const active = isActivePath(pathname, item.href);
          return (
            <li
              key={item.href}
              className="border-b border-rule last:border-b-0"
            >
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={onNavigate}
                className={`block py-4 text-lg ${active ? "text-cobalt" : "text-ink"}`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </PageContainer>
    </nav>
  );
}
