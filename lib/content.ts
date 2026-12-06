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

export const MISSION = {
  statement:
    "We aim to make neurotechnology more accessible to students of all backgrounds and experience levels.",
  body: "Brown Neurotech is a student-run organization for students interested in neurotechnology, with a focus on brain-computer interfaces. Members work on hands-on software and hardware projects, learn about emerging developments in the field, and connect with researchers and industry professionals.",
  goal: "Our goal is a collaborative community where students from all backgrounds can gain practical experience at the intersection of neuroscience, engineering, and computer science.",
};

export const DISCIPLINES = [
  {
    title: "Neuroscience",
    body: "Where the signal comes from: neurons, cortex, and what a recording can and cannot tell you.",
  },
  {
    title: "Engineering",
    body: "How the signal is captured: electrodes, amplifiers, and the hardware between a brain and a computer.",
  },
  {
    title: "Computer science",
    body: "What the signal means: filtering, feature extraction, and the models that turn activity into intent.",
  },
];

export const AUDIENCES = [
  {
    title: "You want to work in neurotech.",
    need: "Neuroscience groups and department events focus mainly on academic research and graduate school, with little exposure to companies, roles, and career paths.",
    answer:
      "A speaker series and Q&As put you in direct contact with engineers and researchers working at BCI and neurotech companies.",
  },
  {
    title: "You want to build, and there is no lab spot.",
    need: "Lab positions are limited, often expect prior experience, and assign you to existing research instead of letting you build something of your own.",
    answer:
      "Project teams are open to all members, with shared access to hardware such as OpenBCI, so you can record and work with real neural data.",
  },
  {
    title: "You want to learn, and do not know where to start.",
    need: "The field spans neuroscience, signal processing, programming, and hardware, and no single course brings them together for beginners.",
    answer:
      "A clear progression: introductory workshops, then the reading group to build background, then a project team.",
  },
];

export const PATHWAY = [
  {
    step: "01",
    title: "Workshops",
    body: "Start by recording your own signal. No background assumed.",
    href: "/programs#workshops",
  },
  {
    step: "02",
    title: "Reading group",
    body: "Build the background that turns a recording into a question.",
    href: "/programs#reading",
  },
  {
    step: "03",
    title: "Project team",
    body: "Spend a semester building something that works.",
    href: "/programs#projects",
  },
];

export type SignalStepId = "record" | "process" | "decode" | "act";

export type SignalStep = {
  id: SignalStepId;
  title: string;
  /** Opening paragraph. */
  body: string;
  /** Second paragraph with more depth. */
  detail: string;
  /** Three short specifics. */
  points: string[];
  /** Caption for the step's figure. */
  note: string;
};

export const SIGNAL_STEPS: SignalStep[] = [
  {
    id: "record",
    title: "Record",
    body: "Electrodes pick up voltage changes from neurons firing nearby. Each channel is a noisy trace a few millionths of a volt tall.",
    detail:
      "EEG reads the summed activity of millions of neurons through the scalp. An implanted array like the one above sits in the cortex and can pick out single cells. Either way the signal is tiny, so the first job is to amplify it without burying it in noise.",
    points: [
      "EEG: outside the skull, safe, coarse",
      "Implanted arrays: single neurons, needs surgery",
      "Amplitudes measured in microvolts",
    ],
    note: "Raw voltage, 8 of 100 channels",
  },
  {
    id: "process",
    title: "Process",
    body: "Filtering strips out drift and interference. A neural network then extracts the features that matter from the cleaned channels: which are active, and in what pattern.",
    detail:
      "A raw recording carries mains hum, muscle activity, eye blinks, and slow drift alongside anything from the brain. Band-pass filters keep the useful frequencies, the stream is cut into short windows, and each window is compressed into a handful of numbers a decoder can work with.",
    points: [
      "Band-pass and notch filtering",
      "Artifact rejection: blinks, muscle, movement",
      "Windowing and feature extraction",
    ],
    note: "Band-pass filter, neural-network feature extraction",
  },
  {
    id: "decode",
    title: "Decode",
    body: "A decoder learns the mapping between those features and what the person intends, such as the direction they want to move.",
    detail:
      "It is trained on recordings where the intent is already known: the person attempts or imagines a movement while the system watches. Once trained it runs live, turning every new window of features into a prediction many times a second.",
    points: [
      "Calibration data with known intent",
      "Models from linear decoders to neural networks",
      "Real-time: a new estimate every few tens of milliseconds",
    ],
    note: "Features to intended velocity",
  },
  {
    id: "act",
    title: "Act",
    body: "Decoded intent drives something in the world: a character in a video game, a robotic arm, words on a screen.",
    detail:
      "The output closes the loop. The person sees the result and adjusts, and the decoder can keep adapting to them. In clinical trials, including research led from Brown, people with paralysis have used this loop to play video games, type, and control robotic arms.",
    points: [
      "Video games and cursors, hands-free",
      "Robotic arms and prosthetic limbs",
      "Speech and text decoding",
    ],
    note: "One command, three outputs: game, robot, text",
  },
];

export type TeamMember = {
  name: string;
  role: string;
  classYear: string;
  /** What the role covers, in one sentence. */
  focus: string;
  founder?: boolean;
  /** Path under /public, e.g. "/images/team/name.jpg". Initials are shown until set. */
  photo?: string;
};

const CO_PRESIDENT_FOCUS =
  "Sets the club's direction, coordinates its activities and projects, and represents Brown Neurotech to faculty, researchers, and partners.";

export const TEAM: TeamMember[] = [
  {
    name: "Aida Abkenova",
    role: "Co-President",
    classYear: "2028",
    focus: CO_PRESIDENT_FOCUS,
    founder: true,
  },
  {
    name: "Heewon Seo",
    role: "Co-President",
    classYear: "2028",
    focus: CO_PRESIDENT_FOCUS,
    founder: true,
  },
  {
    name: "Youwei Zhen",
    role: "Technical Lead",
    classYear: "2028",
    focus:
      "Coordinates the hands-on software and hardware projects and supports members with technical development.",
  },
  {
    name: "AJ Schulman",
    role: "Advisor",
    classYear: "2027",
    focus: "Gives technical guidance on projects, workshops, and activities.",
  },
];

/** How the club is run, summarised from its constitution. */
export const LEADERSHIP = [
  {
    title: "Elected by members",
    body: "The two Co-Presidents are elected by the membership each spring. Any member can run.",
  },
  {
    title: "Leads by open call",
    body: "Lead positions are announced to all members, and anyone can put themselves forward before the Co-Presidents appoint.",
  },
  {
    title: "Advisors guide, members decide",
    body: "Faculty, graduate students, and researchers can advise on projects. They do not vote or hold office.",
  },
  {
    title: "Room to grow",
    body: "As the club grows, new positions such as project team leads open up to every member.",
  },
];

export const FIRST_SEMESTER = [
  {
    title: "Introductory workshops",
    body: "A first run of OpenBCI sessions: set up the hardware, record EEG, and read what comes out.",
  },
  {
    title: "Reading group",
    body: "Regular meetings, starting with the papers every BCI project leans on.",
  },
  {
    title: "Speakers",
    body: "Talks and Q&As with people working at BCI and neurotech companies.",
  },
  {
    title: "First project teams",
    body: "Teams form around member proposals once the workshops have covered the basics.",
  },
];

export const FAQ = [
  {
    question: "Do I need experience?",
    answer:
      "No. Workshops start from zero, and the pathway is built so that someone who has never written code or touched an electrode can end up on a project team.",
  },
  {
    question: "Which concentrations is this for?",
    answer:
      "Any. Neurotechnology needs neuroscience, engineering, computer science, design, and plenty besides. Come with whatever you study.",
  },
  {
    question: "Who can join?",
    answer:
      "Membership is open to all full-time undergraduate members of the Brown community.",
  },
  {
    question: "Do I have to join a project team?",
    answer:
      "No. Come to the workshops, the reading group, or the talks on their own. Project teams are there when you want them.",
  },
];

/** Opening copy for each inner page. */
export const PAGE_INTROS = {
  about: {
    eyebrow: "About",
    title: "A way into neurotechnology, for anyone at Brown.",
    lede: "A student-run organization for exploring neurotechnology and brain-computer interfaces, open to every concentration and experience level.",
  },
  programs: {
    eyebrow: "Programs",
    title: "Four ways in.",
    lede: "Workshops, a reading group, project teams, and a speaker series. Come to one of them or all four.",
  },
  team: {
    eyebrow: "Team",
    title: "Run by students, for students.",
    lede: "Brown Neurotech is led by undergraduates, with advisors who lend technical guidance. Here is who does what.",
  },
  join: {
    eyebrow: "Join",
    title: "Come build with us.",
    lede: "Membership is open to all full-time Brown undergraduates. You do not need experience, only curiosity about how brains and computers meet.",
  },
} as const;

export const JOIN_CTA = {
  title: "Start with one workshop.",
  body: "Record your own signal, see what the field looks like up close, and decide where to go from there.",
  action: "How to join",
} as const;

export const FIRST_SEMESTER_NOTE =
  "This is what we plan to run in our first semester. Dates and details will be posted here as they are set.";

export const JOIN_PENDING = {
  title: "Sign-ups open soon",
  body: "The interest form goes live before",
} as const;
