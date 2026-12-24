import Link from "next/link";

/** The panel surface without padding, for compact items such as profile cards. */
export const SURFACE =
  "rounded-xl border border-ink/[0.08] bg-white/50 backdrop-blur-sm";

/** Every panel gets its padding from the `panel` spacing token, so all panels match. */
const PANEL = `${SURFACE} p-panel`;

/** Divider between modules inside one panel. */
export const PANEL_DIVIDER = "border-ink/[0.08]";

type CardProps = {
  id?: string;
  className?: string;
  children: React.ReactNode;
};

/**
 * The site's panel: lightly translucent white, so the ambient background stays
 * visible through it, with a low-contrast 1px border and 12px corners. Each
 * panel holds one complete group of content; what it contains stays unboxed.
 */
export function Card({ id, className = "", children }: CardProps) {
  return (
    <div id={id} className={`${PANEL} ${className}`}>
      {children}
    </div>
  );
}

/** A borderless link row inside a panel; its surface lightens on hover. */
export function PanelLink({
  href,
  className = "",
  children,
}: CardProps & { href: string }) {
  return (
    <Link
      href={href}
      className={`group rounded-lg transition-colors duration-200 hover:bg-white/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt motion-reduce:transition-none ${className}`}
    >
      {children}
    </Link>
  );
}
