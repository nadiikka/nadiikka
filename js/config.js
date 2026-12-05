/* ============================================================
   CONTENT FILE — everything on the site is driven from here.

   ✏️  Texts marked [DRAFT: ...] are placeholders written from your
       CV. They show up as yellow notes so you can find them.
       Replace them before publishing. Empty stages ("") are hidden.

   🖼  Images per process stage:
       images: { proto: { src: "img/process/kutojan-greybox.jpg", caption: "First grey-box build" } }
   ============================================================ */

export const PROFILE = {
  name: "Nadiia Haidash",
  title: "CS student | developer",
  tagline: "I build interactive software that people actually use.",
  location: "Helsinki, Finland",
  email: "haidashnadia@gmail.com",
  status: "Open to software & game development internships",
  links: {
    github: "https://github.com/nadiikka",
    linkedin: "https://www.linkedin.com/in/nadiia-haidash",
    itch: "https://nadiiykka.itch.io/",
  },
  githubUsername: "nadiikka",
};

/* "Ask me" game: talk to past versions of you.
   outfit = dress colour of that character. link = section to jump to. */
export const ASK = [
  {
    id: "school",
    label: "school",
    outfit: "#5b7fd6",
    lines: [
      "I'm studying Computer Science at the University of Helsinki.",
      "Before that: IT at Metropolia, software engineering in Ukraine, and game development at Vuoksi.",
    ],
    link: "#experience",
  },
  {
    id: "work",
    label: "work",
    outfit: "#4fa37a",
    lines: [
      "I built a Unity game for a museum in Kauhava with one teammate in three weeks.",
      "In Łódź I worked in an international team on a serious game about misinformation.",
    ],
    link: "#work",
  },
  {
    id: "hackathons",
    label: "hackathons",
    outfit: "#e08a4a",
    lines: [
      "Top 5 at the Junction × Aalto Defence Hackathon with an autonomous drone system.",
      "Challenge winner at Junction 2025 with Connect3.",
    ],
    link: "#work",
  },
  {
    id: "contact",
    label: "say hi",
    outfit: "#d46a8c",
    lines: [
      "I'm looking for software and game development internships.",
      "Email me: haidashnadia@gmail.com",
    ],
    link: "#contact",
  },
];

export const STAGES = [
  { key: "proto", label: "Prototype", hint: "First working version" },
  { key: "test", label: "Testing", hint: "Feedback and what changed" },
  { key: "ship", label: "Delivery", hint: "What was released" },
  { key: "post", label: "Retrospective", hint: "What I would do differently" },
];

/* status: released | hackathon | in-progress | paused | archived */
export const BUILDS = [
  {
    id: "kutojan-elamaa",
    title: "Kutojan Elämää",
    kind: "Educational game · Museum",
    status: "released",
    year: "2025",
    team: "2 developers · 3 weeks",
    role: "Gameplay programming, C# interactions",
    pitch:
      "An educational Unity game for a museum in Kauhava that lets visitors experience the daily life of traditional weavers.",
    tech: ["Unity", "C#", "Game design"],
    links: {},
    process: {
      proto:
        "With three weeks and two developers, we built the core interaction first and kept everything else as placeholders. [DRAFT: what was the first mechanic? add a screenshot of the early build]",
      test: "[DRAFT: who tested it first, what confused them, and what you changed]",
      ship: "Delivered as a public installation for the museum. [DRAFT: photo of it running on site, if available]",
      post: "[DRAFT: one thing you would change, one thing that worked well]",
    },
  },
  {
    id: "aerorozum",
    title: "AeroRozum",
    kind: "Autonomous systems · Hackathon",
    status: "hackathon",
    year: "2026",
    team: "Team project",
    role: "[DRAFT: your part]",
    pitch:
      "An autonomous drone search system using edge AI and sensor fusion on real hardware.",
    tech: ["Python", "Jetson Orin", "Computer vision"],
    badge: "Top 5",
    links: {
      article:
        "https://blogit.metropolia.fi/tekoalya-tutkimassa/en/2026/05/19/how-metropolia-software-students-worked-with-hardware-and-ai-and-made-it-to-the-top-5-of-finlands-largest-defense-hackathon/",
    },
    process: {
      proto:
        "Running vision models on a Jetson Orin is a different problem from running them on a laptop. [DRAFT: what was the first technical blocker?]",
      test: "[DRAFT: first hardware test — what happened?]",
      ship: "Presented in the acceleration round of the Junction × Aalto Defence Hackathon; the team placed in the Top 5.",
      post: "[DRAFT: what you learned about working with hardware under time pressure]",
    },
  },
  {
    id: "connect3",
    title: "Connect3",
    kind: "Web platform · Hackathon",
    status: "hackathon",
    year: "2025",
    team: "Team project · Junction 2025",
    role: "[DRAFT: your part]",
    pitch:
      "An AI-assisted platform that helps older adults and younger family members build shared routines.",
    tech: ["TypeScript", "AI", "Product design"],
    badge: "Challenge winner",
    githubRepo: "Connect3",
    links: {
      linkedin:
        "https://www.linkedin.com/feed/update/urn:li:activity:7396536463565389824/",
    },
    process: {
      proto: "[DRAFT: first version vs. final — what was cut?]",
      test: "",
      ship: "Won the SAS challenge at Junction 2025.",
      post: "",
    },
  },
  {
    id: "aurum",
    title: "Aurum",
    kind: "Web platform · Hackathon",
    status: "hackathon",
    year: "2026",
    team: "Team project · STUHI Hackathon",
    role: "Backend: search, bookings, reviews",
    pitch:
      "AI-assisted service discovery with voice search. I implemented the backend for search, bookings and reviews.",
    tech: ["JavaScript", "React", "ElevenLabs"],
    githubRepo: "Aurum",
    links: {
      linkedin:
        "https://www.linkedin.com/posts/nadiia-haidash_stuhi-hackathon-activity-7422563131132116992-HIkA",
    },
    process: {
      proto: "[DRAFT: how the team split frontend and backend work]",
      test: "",
      ship: "Demonstrated with working voice search at the STUHI Hackathon.",
      post: "",
    },
  },
];

/* Lab: coursework, game jams, side projects, experiments */
export const LAB = [
  { title: "BubbleShooter 2D", tag: "game jam", status: "released", note: "Bullet-hell game for Finnish Game Jam / Global Game Jam 2025.", url: "https://nadiiykka.itch.io/bubbleshooter" },
  { title: "Light's Out", tag: "game jam", status: "released", note: "A short puzzle game.", url: "https://isla-isopahkala.itch.io/lights-out" },
  { title: "MySummerTrip", tag: "side project", status: "released", note: "A small narrative game.", url: "https://nadiiykka.itch.io/mysummertrip" },
  { title: "Serious game on misinformation", tag: "coursework", status: "released", note: "Erasmus+ BIP, Łódź University of Technology: UX, 3D, user testing and pitching." },
  { title: "AIAgent — Student Helpmate", tag: "side project", status: "paused", note: "AI-assisted tooling for study workflows.", githubRepo: "AIAgent" },
];

export const SKILLS = [
  { group: "Core", items: ["Unity", "C#", "Python", "TypeScript", "React", "Git"] },
  { group: "Proficient", items: ["JavaScript", "FastAPI", ".NET", "Node.js", "AWS", "Figma", "HTML/CSS"] },
  { group: "Familiar", items: ["Django", "Flask", "Docker", "SQL", "Java", "Blender", "RISC-V"] },
];

export const TIMELINE = [
  { type: "work", title: "Game Developer, Erasmus+ BIP", org: "Łódź University of Technology", period: "2026" },
  { type: "work", title: "Pathways Pre-Incubator", org: "Helsinki Incubators", period: "2026" },
  { type: "work", title: "Mobile Game Developer", org: "Kauhava museum (internship)", period: "2025" },
  { type: "work", title: "Sales & Technical Assistant Intern", org: "TechStar, Limerick", period: "2025" },
  { type: "work", title: "Computer Games Developer", org: "Kurikka City Library", period: "2024" },
  { type: "education", title: "BSc Computer Science", org: "University of Helsinki", period: "2026 —" },
  { type: "education", title: "BEng Information Technology", org: "Metropolia UAS", period: "2025 — 26" },
  { type: "education", title: "Software Engineering", org: "Husiatyn Professional College", period: "2022 — 26" },
  { type: "education", title: "ICT, Game Development", org: "Vuoksi Vocational School", period: "2023 — 25" },
  { type: "volunteer", title: "Deep Tech Investor Day", org: "Helsinki", period: "2026" },
  { type: "volunteer", title: "Slush", org: "Helsinki", period: "2025" },
  { type: "volunteer", title: "Erasmus+ Youth Exchange", org: "Şanlıurfa, Turkey", period: "2025" },
];
