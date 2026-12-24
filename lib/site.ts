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
  description:
    "Brown Neurotech is a student-run organization exploring neurotechnology and brain-computer interfaces through hands-on projects, workshops, and conversations with the people building the field.",
  /** Interest form. If emptied, the join page hides its button. */
  signupUrl: "https://forms.gle/gnEBB4BULTeEsBFN8",
  /** Club contact address, without "mailto:". Hidden wherever it is shown while empty. */
  email: "",
  /** Source repository, linked from the footer once set. */
  repoUrl: "",
  launch: "Spring 2027",
  foundedYear: 2026,
} as const;

/** Club social channels, shown on the Join page and in the footer once their URLs are set. */
export const SOCIAL_LINKS: ExternalLink[] = [
  { label: "Instagram", href: "" },
  { label: "LinkedIn", href: "" },
  { label: "Discord", href: "" },
];

export const CONNECT: ExternalLink[] = [
  { label: "Email", href: SITE.email && `mailto:${SITE.email}` },
  ...SOCIAL_LINKS,
  { label: "GitHub", href: SITE.repoUrl },
];

/** Top navigation, in display order. */
export const NAV_ITEMS: NavItem[] = [
  { label: "about", href: "/about" },
  { label: "team", href: "/team" },
  { label: "projects", href: "/programs/projects" },
  { label: "events", href: "/events" },
  { label: "join", href: "/join" },
];

/** People credited in the footer for building the site. */
export const CRAFTED_BY = ["Heewon Seo", "Youwei Zhen", "Aida Abkenova"];
