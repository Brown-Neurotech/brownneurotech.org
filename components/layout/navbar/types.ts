export type NavItem = {
  label: string;
  href: string;
};

/** Whether `href` is the current page or one of its subpages. */
export function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
