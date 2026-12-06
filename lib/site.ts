import type { NavItem } from "@/components/layout/navbar/types";

export type ExternalLink = { label: string; href: string };

/**
 * Site-wide facts. Links with an empty `href` are hidden wherever they are used,
 * so fill these in as the accounts go live.
 */
export const SITE = {
  name: "Brown Neurotech",
  /** Public address. Link previews resolve their image URLs against it. */
  url: "https://brownneurotech.netlify.app",
  tagline: "A student-run neurotechnology organization at Brown University.",
  description:
    "Brown Neurotech is a student-run organization exploring neurotechnology and brain-computer interfaces through hands-on projects, workshops, and conversations with the people building the field.",
  /** Interest form. If emptied, the join page reads "Sign-ups open soon". */
  signupUrl: "https://forms.gle/gnEBB4BULTeEsBFN8",
  /** Source repository, linked from the footer once set. */
  repoUrl: "",
  launch: "Spring 2027",
  foundedYear: 2026,
} as const;

export const CONNECT: ExternalLink[] = [
  { label: "Email", href: "" },
  { label: "Instagram", href: "" },
  { label: "Discord", href: "" },
  { label: "GitHub", href: SITE.repoUrl },
];

/**
 * Top navigation: plain inline links, four at most. The navbar still supports a
 * `dropdown` per item (see NavItem), but nothing uses one.
 */
export const NAV_ITEMS: NavItem[] = [
  { label: "About", href: "/about" },
  { label: "Programs", href: "/programs" },
  { label: "Team", href: "/team" },
  { label: "Join", href: "/join" },
];

export const FOOTER_LINKS: ExternalLink[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Programs", href: "/programs" },
  { label: "Team", href: "/team" },
  { label: "Join", href: "/join" },
];

/** People credited in the footer for building the site. */
export const CRAFTED_BY = ["Heewon Seo", "Youwei Zhen", "Aida Abkenova"];
