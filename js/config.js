/* ============================================================
   CONTENT FILE — everything on the site is driven from here.

   ✏️  Texts marked are placeholders written from your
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

/* ------------------------------------------------------------
   GAME: "nadiia.world" — walk around, visit places, collect items.
   Object ids are fixed (studies, laptop, arcade, bag, mailbox);
   titles, texts and links are yours to edit.
   ------------------------------------------------------------ */
export const WORLD = {
  intro: [
    "Hi, I'm Nadiia! Welcome to my little world.",
    "Walk up to things and press E, or just tap them. There are 5 to find.",
  ],
  outro: [
    "That's everything. Thanks for exploring!",
    "If you'd like to build something together, the mailbox is always open.",
  ],
  places: {
    studies: {
      title: "Studies",
      lines: [
        "This is Kumpula campus, where I study BSc Computer Science at the University of Helsinki.",
        "Before that: IT at Metropolia, software engineering in Ukraine and game development at Vuoksi.",
      ],
      link: "#experience",
    },
    laptop: {
      title: "Projects",
      lines: [
        "Everything I've built lives on this laptop.",
        "A Unity game for a museum, an edge-AI drone system (Top 5 at Aalto Defense × Junction) and Connect3 (challenge winner at Junction 2025).",
        "Plus game development work in an Erasmus+ team in Łódź.",
      ],
      link: "#work",
    },
    arcade: {
      title: "Games",
      lines: [
        "Game jams are where I experiment. BubbleShooter 2D was made for Global Game Jam 2025.",
        "My small games are playable on itch.io.",
      ],
      link: "https://nadiiykka.itch.io/",
    },
    bag: {
      title: "Toolkit",
      lines: [
        "Unity and C# for games. Python, TypeScript and React for software.",
        "Computer vision and edge AI on real hardware, and I like learning whatever a project needs next.",
      ],
      link: "#experience",
    },
    mailbox: {
      title: "Contact",
      lines: [
        "I'm looking for software and game development internships.",
        "Write to me: haidashnadia@gmail.com",
      ],
      link: "mailto:haidashnadia@gmail.com",
    },
  },
};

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
        "With three weeks and two developers, we built the core interaction first and kept everything else as placeholders.",
      test: "",
      ship: "Delivered as a public installation for the museum.",
      post: "",
    },
  },
  {
    id: "aerorozum",
    title: "AeroRozum",
    kind: "Autonomous systems · Hackathon",
    status: "hackathon",
    year: "2026",
    team: "3 developers · Metropolia",
    pitch:
      "A real-time perception and reasoning system for autonomous drones, running edge AI on an NVIDIA Jetson.",
    tech: ["Python", "Jetson Orin Nano", "Computer vision", "Ollama"],
    badge: "Top 5",
    links: {
      article:
        "https://blogit.metropolia.fi/tekoalya-tutkimassa/en/2026/05/19/how-metropolia-software-students-worked-with-hardware-and-ai-and-made-it-to-the-top-5-of-finlands-largest-defense-hackathon/",
    },
    process: {
      proto:
        "We aimed for mission-level behaviour, not just bounding boxes. The system ran on an NVIDIA Jetson Orin Nano Super wired to a drone stack and USB cameras, in three layers: perception (person-first object detection), reasoning (a decision engine that switches between observing, cautiously following and resuming search) and a fast, deterministic flight loop. An optional LLM narration ran on a separate slow path beside the flight loop, never inside it.",
      test:
        "Hardware was the hardest part. The Jetson would not power up reliably from the battery, so we spent most of Saturday on the power tree and fixed it by removing unnecessary conversion stages. Detection went from shaky to repeatable, and early on Sunday we filmed a demo outdoors in a forest, with wind and a person walking through the frame as the target. A servo drop mechanism we tried at 3 a.m. didn't make the final build.",
      ship:
        "Demonstrated in simulation and bench conditions with live telemetry at the Aalto Defense × Junction Hackathon. We were among the top five teams pitching for acceleration, and the feedback was that we had exceeded the scope of the challenge.",
      post:
        "Estimates are optimistic: \"an hour\" often becomes a day. Power electronics can be harder than code, and debugging right before a demo is part of the job. Next steps would be field hardening, a cleaner camera setup and moving from simulation towards careful hardware integration.",
    },
  },
  {
    id: "connect3",
    title: "Connect3",
    kind: "Web platform · Hackathon",
    status: "hackathon",
    year: "2025",
    team: "Team project · Junction 2025",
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
      proto: "",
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
      proto: "",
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

export const SKILLS_NOTE =
  "I pick up new tools fast and like going deeper into whatever a project needs.";

export const SKILLS = [
  { group: "Game development", items: ["Unity", "C#", "Blender", "Game design"] },
  { group: "Languages", items: ["C#", "Python", "TypeScript", "JavaScript", "Java", "SQL", "RISC-V Assembly"] },
  { group: "Web & backend", items: ["React", "Node.js", "FastAPI", ".NET", "Django", "Flask", "HTML/CSS"] },
  { group: "AI & hardware", items: ["Computer vision", "Edge AI", "LLM integration"] },
  { group: "Cloud & tools", items: ["AWS", "Docker", "Git", "Figma"] },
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
