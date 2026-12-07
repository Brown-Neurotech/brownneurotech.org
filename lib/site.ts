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

/** Top navigation. Items with a `dropdown` open a mega menu; the rest are plain links. */
export const NAV_ITEMS: NavItem[] = [
  {
    label: "About",
    href: "/about",
    dropdown: {
      title: "About",
      description: "Who we are, who the club is for, and the people behind it.",
      links: [
        { label: "Our mission", href: "/about#mission" },
        { label: "Who it's for", href: "/about#audience" },
        { label: "Pathway", href: "/about#pathway" },
        { label: "Our team", href: "/team" },
      ],
    },
  },
  {
    label: "Programs",
    href: "/programs",
    dropdown: {
      title: "Programs",
      description: "Four ways in, from a first workshop to a semester-long project team.",
      links: [
        { label: "Project teams", href: "/programs#projects" },
        { label: "Hands-on workshops", href: "/programs#workshops" },
        { label: "Paper reading group", href: "/programs#reading" },
        { label: "Speaker series", href: "/programs#speakers" },
      ],
    },
  },
  {
    label: "Events",
    href: "/events",
    dropdown: {
      title: "Events",
      description: "Talks, workshops, and meetups throughout the semester.",
      links: [
        { label: "Upcoming", href: "/events#upcoming" },
        { label: "Speaker series", href: "/events#speaker-series" },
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
