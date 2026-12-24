/** Copy for every page, kept apart from layout so it can be edited in one place. */

export type ProgramId = "projects" | "workshops" | "reading" | "speakers";

/** Text where segments in an object are set in the accent color. */
export type AccentSegments = (string | { accent: string })[];

export const HOME_INTRO = {
  heading: "What is Brown Neurotech?",
  intro:
    "We're a community of students interested in understanding the brain and building technologies that interact with it.",
  eligibility: {
    heading: "Who can join?",
    body: "Students from every discipline and experience level are welcome. No prior experience is required.",
  },
};

export const PROGRAMS_OVERVIEW = {
  intro:
    "Explore neurotechnology through hands-on learning, research discussions, and collaborative projects.",
  /** `id` doubles as the row's anchor on /programs, kept from earlier program links. */
  programs: [
    {
      id: "workshops",
      title: "Workshops",
      href: "/programs/workshops",
      summary:
        "Develop practical skills in neural signal acquisition, signal processing, and brain-computer interfaces through hands-on exercises with hardware and software.",
    },
    {
      id: "reading",
      title: "Reading Group",
      href: "/programs/reading-group",
      summary:
        "Explore foundational and emerging research in neurotechnology through student-led discussions.",
    },
    {
      id: "projects",
      title: "Project Teams",
      href: "/programs/projects",
      summary:
        "Collaborate on semester-long software and hardware projects in neurotechnology.",
    },
  ],
};

export const READING_GROUP = {
  intro:
    "Our student-led reading group explores foundational and emerging research in neurotechnology and brain-computer interfaces.",
  foundational:
    "Selected research papers covering the foundations and major developments in neurotechnology.",
};

export const WHAT_WE_DO = {
  heading: "What can you do with us?",
  items: [
    {
      id: "workshops",
      title: "Workshops",
      href: "/programs/workshops",
      body: "Get hands-on experience recording and analyzing neural signals.",
    },
    {
      id: "reading",
      title: "Reading Group",
      href: "/programs/reading-group",
      body: "Explore foundational and emerging neurotechnology research through student-led discussions.",
    },
    {
      id: "projects",
      title: "Project Teams",
      href: "/programs/projects",
      body: "Collaborate on semester-long software and hardware projects in neurotechnology.",
    },
  ] satisfies { id: ProgramId; title: string; href: string; body: string }[],
};

export const ABOUT = {
  heading: "about us",
  mission: [
    "Our mission is to make ",
    { accent: "neurotechnology" },
    " accessible to students of all backgrounds and experience levels.",
  ] satisfies AccentSegments,
  body: [
    "Brown Neurotech is a student-run organization at Brown University focused on neurotechnology and brain-computer interfaces. We bring together students across disciplines to explore the intersection of neuroscience, engineering, and computer science.",
    "Brown has a longstanding history of research in brain-computer interfaces. We aim to engage the undergraduate community with this growing field and create opportunities for students to learn and collaborate.",
  ],
  why: {
    heading: "why neurotech?",
    body: "Neurotechnology sits where neuroscience, engineering, and computer science meet: recording activity from the brain, making sense of it, and turning it into tools that help people communicate, move, and interact with the world. It's a young, fast-moving field, and every one of those disciplines has something to add.",
  },
  join: {
    heading: "who can join?",
    body: [
      "Students from every discipline and experience level are welcome. No prior experience is required.",
      "Whether you're interested in neuroscience, computer science, engineering, or simply curious about neurotechnology, we'd love to have you.",
    ],
  },
  faq: {
    heading: "frequently asked questions",
    items: [
      {
        question: "Do I need prior experience?",
        answer:
          "No. Workshops start from zero and assume no background in neuroscience, programming, or electronics, and project teams are open to every member.",
      },
      {
        question: "Can I join from any concentration?",
        answer:
          "Yes. We bring together students across disciplines, from neuroscience and engineering to computer science and beyond.",
      },
      {
        question: "What kinds of projects can I work on?",
        answer:
          "Small teams spend a semester building a working neurotech project, in software and hardware, from signal acquisition through decoding: a decoder, a device, a demo.",
      },
      {
        question: "Can I participate in individual activities?",
        answer:
          "Workshops, the reading group, project teams, and speaker events each run as their own program. Upcoming sessions are listed on the events page.",
      },
      {
        question: "How do I get involved?",
        answer:
          "Fill out our interest form to receive updates about upcoming meetings, workshops, and project opportunities.",
      },
    ],
  },
};

export type BciApplicationId = "speech" | "cursor" | "motor";

export const BCI_DEMO = {
  heading: "How do BCIs work?",
  intro: [
    "Brain-computer interfaces translate ",
    { accent: "neural activity" },
    " into commands that enable communication, movement, and control.",
  ] satisfies AccentSegments,
  caption: "Simulation",
  stages: [
    { title: "Record", body: "Capture electrical activity from the brain." },
    {
      title: "Process",
      body: "Extract meaningful features from neural signals.",
    },
    { title: "Decode", body: "Estimate the user's intended actions." },
  ],
  applications: [
    {
      id: "speech",
      label: "Speech decoding",
      caption: "Attempted speech is translated into words and sentences.",
    },
    {
      id: "cursor",
      label: "Cursor control",
      caption: "Decoded movement intentions guide a computer cursor.",
    },
    {
      id: "motor",
      label: "Motor control",
      caption: "Decoded motor intentions control a robotic arm.",
    },
  ] satisfies { id: BciApplicationId; label: string; caption: string }[],
  /** Typed one per cycle in the speech demo; keep each to eight words or fewer. */
  sentences: [
    "It's good to hear my voice again.",
    "Can we go outside this afternoon?",
    "Thank you for being here with me.",
    "I want to tell you about my day.",
    "Please turn the music up a little.",
  ],
};

export const EVENTS_PAGE = {
  heading: "events",
  subtitle: "Workshops, reading groups, talks, and hackathons.",
};

export const TEAM_PAGE = {
  heading: "meet the team",
  subtitle: "the people behind Brown Neurotech.",
};

export const JOIN = {
  heading: "join Brown Neurotech",
  lead: "Open to students of all backgrounds and experience levels.",
  formHeading: "interest form",
  body: [
    "Whether you're interested in neuroscience, computer science, engineering, or simply curious about neurotechnology, we welcome you to join us.",
    "Fill out our interest form to receive updates about upcoming meetings, workshops, and project opportunities.",
  ],
  action: "Interest Form",
  connectHeading: "stay connected",
  connectBody:
    "Follow us for announcements, upcoming events, and opportunities.",
};
