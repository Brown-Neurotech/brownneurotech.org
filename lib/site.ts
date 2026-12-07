import type { NavItem } from "@/components/layout/navbar/types";
import { PROGRAMS_OVERVIEW } from "./content";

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

/** Top navigation. Items with a `dropdown` open a mega menu; the rest are plain links. */
export const NAV_ITEMS: NavItem[] = [
  {
    label: "About",
    href: "/about",
    dropdown: {
      title: "About",
      description: "Who we are, what we aim to do, and the people behind it.",
      links: [
        { label: "Our mission", href: "/about#mission" },
        { label: "Our team", href: "/team" },
      ],
    },
  },
  {
    label: "Programs",
    href: "/programs",
    dropdown: {
      title: "Programs",
      description: "Hands-on workshops, research discussions, and collaborative projects.",
      links: [
        { label: "Overview", href: "/programs" },
        ...PROGRAMS_OVERVIEW.programs.map((program) => ({
          label: program.title,
          href: program.href,
        })),
      ],
    },
  },
  {
    label: "Events",
    href: "/events",
    dropdown: {
      title: "Events",
      description: "Reading group meetings, workshops, and talks throughout the semester.",
      links: [
        { label: "All Events", href: "/events" },
        { label: "Speaker Series", href: "/events/speaker-series" },
      ],
    },
  },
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
