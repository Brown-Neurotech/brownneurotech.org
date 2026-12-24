/** Copy for every page, kept apart from layout so it can be edited in one place. */

export type ProgramId = "projects" | "workshops" | "reading" | "speakers";

export type Program = {
  id: ProgramId;
  title: string;
  /** One or two sentences for cards. */
  summary: string;
  /** Longer description for the programs page. */
  detail: string;
  /** What sets it apart from what already exists on campus. */
  gap: string;
  facts: { label: string; value: string }[];
};

export const PROGRAMS: Program[] = [
  {
    id: "projects",
    title: "Project teams",
    summary:
      "Small teams spend a semester building a working neurotech project, in software and hardware, from signal acquisition through decoding.",
    detail:
      "Each team picks a problem, records or sources real neural data, and carries it all the way to something that works: a decoder, a device, a demo. You own the whole pipeline instead of one slice of someone else's study.",
    gap: "BCI work at Brown mostly happens inside a small number of research labs, which take few undergraduates and usually expect prior experience. Project teams are open to every member.",
    facts: [
      { label: "Format", value: "Small teams, one semester" },
      { label: "Scope", value: "Acquisition to decoding" },
      { label: "Hardware", value: "Shared club equipment" },
    ],
  },
  {
    id: "workshops",
    title: "Hands-on workshops",
    summary:
      "Beginner-friendly sessions on recording and analyzing EEG and other biosignals with OpenBCI and similar hardware.",
    detail:
      "You put electrodes on, record your own signal, and learn to clean and read it. Sessions start from zero and assume no background in neuroscience, programming, or electronics.",
    gap: "No student organization at Brown offers recurring, hands-on neurotech hardware training open to all concentrations and experience levels.",
    facts: [
      { label: "Format", value: "Recurring sessions" },
      { label: "Level", value: "No experience needed" },
      { label: "Tools", value: "OpenBCI, EEG, biosignals" },
    ],
  },
  {
    id: "reading",
    title: "Paper reading group",
    summary:
      "Regular sessions working through foundational and recent neurotechnology papers, tied to what the project teams are building.",
    detail:
      "We read the papers the field is built on alongside the ones published last month, and work through them together. The reading list follows the projects, so what you read on Tuesday is what you need on Saturday.",
    gap: "Existing journal clubs cover neuroscience broadly. This one is specific to neurotechnology and connected directly to project work.",
    facts: [
      { label: "Format", value: "Student-led discussion" },
      { label: "Reading", value: "Foundational and recent" },
      { label: "Purpose", value: "Background for projects" },
    ],
  },
  {
    id: "speakers",
    title: "Speaker series",
    summary:
      "Talks and Q&As with engineers and researchers from BCI and neurotech companies, plus researchers at Brown.",
    detail:
      "Hear how people got into the field, what they work on day to day, and what they would do differently. Every talk leaves room for questions, and the questions are the point.",
    gap: "Department speaker events focus mainly on academic research. This series centers on industry and on career paths in neurotechnology.",
    facts: [
      { label: "Format", value: "Talk and Q&A" },
      { label: "Guests", value: "Industry and Brown researchers" },
      { label: "Focus", value: "Careers in neurotech" },
    ],
  },
];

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

export type TeamMember = {
  name: string;
  role: string;
  classYear: string;
  /** What the role covers, in one sentence. */
  focus: string;
  founder?: boolean;
  /** Path under /public, e.g. "/images/team/name.jpg". A plain placeholder is shown until set. */
  photo?: string;
  /** LinkedIn or personal site; makes the name a link. */
  link?: string;
};

const CO_PRESIDENT_FOCUS =
  "Sets the club's direction, coordinates its activities and projects, and represents Brown Neurotech to faculty, researchers, and partners.";

export const EVENTS_PAGE = {
  heading: "events",
  subtitle: "Workshops, reading groups, talks, and hackathons.",
};

export const TEAM_PAGE = {
  heading: "meet the team",
  subtitle: "the people behind Brown Neurotech.",
};

export const TEAM: TeamMember[] = [
  {
    name: "Heewon Seo",
    role: "Co-President",
    classYear: "2028",
    focus: CO_PRESIDENT_FOCUS,
    founder: true,
    photo: "/images/team/heewon-seo.jpg",
  },
  {
    name: "Aida Abkenova",
    role: "Co-President",
    classYear: "2028",
    focus: CO_PRESIDENT_FOCUS,
    founder: true,
    photo: "/images/team/aida-abkenova.png",
  },
  {
    name: "Youwei Zhen",
    role: "Technical Lead",
    classYear: "2028",
    focus:
      "Coordinates the hands-on software and hardware projects and supports members with technical development.",
    photo: "/images/team/youwei-zhen.jpeg",
  },
  {
    name: "AJ Schulman",
    role: "Advisor",
    classYear: "2027",
    focus: "Gives technical guidance on projects, workshops, and activities.",
    photo: "/images/team/aj-schulman.png",
  },
];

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
