export type NavLink = {
  label: string;
  href: string;
};

export type FeaturedContent = {
  title: string;
  description?: string;
  image?: string;
  href: string;
};

export type DropdownContent = {
  title: string;
  description?: string;
  links: NavLink[];
  featured?: FeaturedContent;
};

export type NavItem = {
  label: string;
  href: string;
  dropdown?: DropdownContent;
};

export const EASE = [0.22, 1, 0.36, 1] as const;
export const EASE_IN_OUT = [0.4, 0, 0.2, 1] as const;

export function hasDropdown(
  item: NavItem,
): item is NavItem & { dropdown: DropdownContent } {
  return (item.dropdown?.links.length ?? 0) > 0;
}

export function isActivePath(pathname: string, href: string) {
  if (!href.startsWith("/")) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function isItemActive(pathname: string, item: NavItem) {
  return (
    isActivePath(pathname, item.href) ||
    (item.dropdown?.links.some((link) => isActivePath(pathname, link.href)) ?? false)
  );
}
