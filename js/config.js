/* ============================================================
   CONTENT FILE — everything on the site is driven from here.

   After editing, run:  node tools/prerender.mjs
   It writes the same content into index.html, so the page
   works without JavaScript and link previews see real text.

   Rule for every number on this page: it must be real and you
   must be able to explain how you got it in an interview.
   ============================================================ */

export const PROFILE = {
  name: "Nadiia Haidash",
  title: "Data analyst and computer science student at the University of Helsinki",
  tagline: "I turn data into clear decisions and test whether AI answers can be trusted.",
  location: "Helsinki, Finland",
  email: "haidashnadia@gmail.com",
  status: "Looking for a summer 2027 internship in data or AI in Helsinki",
  cv: "Nadiia_Haidash_CV.pdf",
  site: "https://nadiikka.vercel.app/",
  links: {
    github: "https://github.com/nadiikka",
    linkedin: "https://www.linkedin.com/in/nadiia-haidash",
    itch: "https://nadiiykka.itch.io/",
  },
  githubUsername: "nadiikka",
};

/* One sentence under the hero: the lead, then three results joined
   with commas and "and". Each result opens its case study, and
   the words in `mark` get the highlighter.
   Only real, checkable results. When the energy study has findings,
   put its main result first. */
export const FINDINGS_LEAD = "So far I have";
export const FINDINGS = [
  { text: "won the SAS Tech Challenge at Junction 2025", mark: "SAS Tech Challenge", open: "connect3" },
  { text: "reached the top 5 at Aalto Defense × Junction 2026", mark: "top 5", open: "aerorozum" },
  { text: "found 1,608 duplicate texts in my own 53,000-row training set", mark: "1,608 duplicate texts", open: "aiagent" },
];

/* Stage labels. Data case studies use the first five,
   builds (games, hackathon products) use the last four.
   A stage left empty ("") is hidden. */
export const STAGES = [
  { key: "question", label: "Question", hint: "What the project answers" },
  { key: "data", label: "Data", hint: "Source, size and problems" },
  { key: "method", label: "Method", hint: "What I did and why" },
  { key: "findings", label: "Findings", hint: "What the data showed" },
  { key: "limits", label: "Limitations & next", hint: "What it can't tell you yet" },
  { key: "proto", label: "Prototype", hint: "First working version" },
  { key: "test", label: "Testing", hint: "Feedback and what changed" },
  { key: "ship", label: "Delivery", hint: "What was released" },
  { key: "post", label: "Retrospective", hint: "What I would do differently" },
];

/* status: done | in-progress | hackathon | released | paused */
export const CASES = [
  {
    id: "precedent",
    title: "Precedent",
    kind: "AI market research, built at a hackathon",
    ask: "What did competitors do, and what followed each move?",
    status: "hackathon",
    year: "Dec 2026",
    team: "Arctic Express Hackathon, Espoo",
    role: "Strategy, design, development and pitch",
    stack: ["Python", "FastAPI", "Claude API", "Vue"],
    result: "All 12 moves in a recorded run passed the source check",
    pitch:
      "Precedent shows founders what their competitors did over the last two years and what followed each move, with a source behind every claim.",
    links: { github: "https://github.com/nadiikka/ArcticExpress26" },
    labels: { findings: "Validation" },
    media: [
      { src: "media/precedent-home.webp", w: 1500, h: 856, alt: "Precedent's start page: a field for a company website and four recorded runs to open", caption: "The start page: paste a website, or open a recorded run." },
      { src: "media/precedent-sources.webp", w: 1500, h: 874, stage: "findings", alt: "Sources tab of a Precedent report: 12 moves found, 12 of 12 passed the source check, 15 cited sources listed with date and site", caption: "In this run all 12 moves passed the source check. The report cites 15 of the 186 pages it collected, each with its site and date." },
    ],
    process: {
      question:
        "What did a founder's competitors actually do over the last two years, what followed each move, and what does that mean for the founder now?",
      data:
        "For each competitor, five searches over two years (product, pricing, funding, team, deals), pricing pages as archived month by month, today's live pricing pages and, if the founder connects it, their own store's sales. Every page gets an evidence id that the report cites.",
      method:
        "Claude extracts moves and their outcomes into typed models, reading each outcome only from sources dated after the move. The checks are plain code, not another model call: every move's sources must name the company, live pages correct stale price history, and every recommendation must rest on moves that passed.",
      findings:
        "To test the whole pipeline, a backtest reruns it on the web as it stood on a past date and grades the old forecast against what was published afterwards. Success rates come with an 80% Wilson interval, so \"worked in 3 of 5\" visibly carries a wide range.",
      limits:
        "A precedent is not a forecast. \"Held\" means a company kept a move, not that it paid off, and revenue after a move is shown as correlation, not cause. Snippet-only price history is coarse.",
    },
  },
  {
    id: "connect3",
    title: "Connect3",
    kind: "Personalisation with SAS, built at a hackathon",
    ask: "When does an older adult need more contact?",
    status: "hackathon",
    year: "Nov 2025",
    team: "Team project at Junction 2025, Espoo",
    stack: ["SAS CI360", "Python", "TypeScript"],
    result: "Won the SAS Tech Challenge (Best Use of SAS Technologies)",
    pitch:
      "An app that helps older adults stay in touch with their families, and uses wellbeing signals to personalise the support it suggests.",
    labels: { findings: "Result" },
    media: [
      { src: "media/connect3-journey.webp", w: 1600, h: 878, stage: "method", alt: "SAS Customer Intelligence 360 journey: the audience is split by steps, calls with family and today's events; an AI call agent adapts the voice call, waits three days, and checks again", caption: "The journey in SAS Customer Intelligence 360. Users are split by activity, calls with family and today's events, and an AI call agent adapts the voice-call script. Three days later the journey checks whether anything changed." },
    ],
    links: {
      github: "https://github.com/nadiikka/Connect3",
      linkedin: "https://www.linkedin.com/feed/update/urn:li:activity:7396536463565389824/",
    },
    process: {
      question:
        "How can an app notice when an older adult needs more contact or activity, and personalise what it suggests to them and their family?",
      data:
        "Wellbeing signals from the app: daily activity, mood and engagement, summarised on a family dashboard.",
      method:
        "As a team, we connected SAS Customer Intelligence 360 to a Python app to personalise check-ins and shared challenges from those signals, behind a click-through demo of the voice check-ins and the family dashboard.",
      findings:
        "Won the SAS Tech Challenge (Best Use of SAS Technologies) at Junction 2025.",
      limits:
        "A hackathon demo with simulated interactions, not yet tested with older adults or their families.",
    },
  },
  {
    id: "aiagent",
    title: "Auditing my own text classifier",
    kind: "Model evaluation for a student support agent",
    ask: "How much of my classifier's accuracy was real?",
    status: "re-evaluating",
    year: "2025 – 27",
    role: "Solo: data, models, Flask API, prompt",
    stack: ["Python", "pandas", "scikit-learn", "Flask", "GPT-4o"],
    result: "Found a 5% train/test leak in my own evaluation",
    pitch:
      "I built an agent that reads a student's message and points them to the right support. Then I went back and checked how much of its accuracy was real.",
    links: { github: "https://github.com/nadiikka/AIAgent" },
    process: {
      question:
        "Can a student's message be routed to the right kind of support from its text alone, and how far can I trust the accuracy I first reported?",
      data:
        "A public dataset of 53,043 labelled statements in 7 classes, from Normal (16,351) to Personality disorder (1,201), so the largest class is more than 13 times the smallest. 362 rows have no text. Of the remaining 52,681, 1,608 repeat a statement that appears earlier. A second, 6-topic classifier learns from 35 examples I wrote myself.",
      method:
        "TF-IDF on words and word pairs, chi² selection of the 5,000 most useful features and a linear SVM, trained on a random 80/20 split. Both models sit behind a Flask API, and GPT-4o turns their output and a reference file of support services into advice.",
      findings:
        "On that split the model scores 76.5% accuracy and 0.72 macro-F1. But 528 of the 10,537 test texts also appear in the training set, so part of the score is memory, not skill. I'm re-running the evaluation on a deduplicated, stratified split with per-class precision and recall.",
      limits:
        "A label predicted from text is not a diagnosis, so it should only steer the tone and which services the agent suggests. The topic classifier is far too small to evaluate honestly. Next: confusion matrix, error analysis of the classes it mixes up, and a comparison with a small transformer.",
    },
  },
];

/* Studies that are not finished yet: nothing here is shown on the site.
   When a study has findings, move it into CASES and put its main
   result first in FINDINGS. */
export const DRAFT_CASES = [
  {
    id: "energy",
    title: "Cold weather and electricity in Finland",
    kind: "Open-data analysis",
    ask: "How much does frost drive Finland's electricity use?",
    status: "in-progress",
    year: "2027",
    role: "Solo",
    stack: ["SQL (DuckDB)", "pandas", "regression", "Power BI"],
    result: "Analysis under way, findings in February 2027",
    pitch:
      "How strongly does temperature drive Finland's electricity use, and on which days is the grid operator's day-ahead forecast most wrong?",
    links: {},
    process: {
      question:
        "How many megawatts does consumption rise for each degree of frost, is the relationship linear, and on which days (cold waves, holidays) is Fingrid's day-ahead forecast furthest off?",
      data:
        "Fingrid's electricity consumption in Finland since 2014 and its daily consumption forecast (open data, CC BY 4.0), joined with weather observations from the Finnish Meteorological Institute's open data.",
      method:
        "Load both sources into DuckDB and aggregate to hourly data in SQL, explore seasonality, hours and holidays, then model consumption from temperature, hour of week and holidays, and compare forecast errors by type of day.",
      findings: "",
      limits: "",
    },
  },
];

/* Also: games & interactive — builds that aren't data case studies */
export const BUILDS = [
  {
    id: "aerorozum",
    title: "AeroRozum",
    kind: "Autonomous drones, hackathon",
    status: "hackathon",
    year: "2026",
    team: "Team of 3 at Aalto Defense × Junction",
    role: "Market analysis and pitch",
    stack: ["Python", "Jetson Orin Nano", "Computer vision"],
    badge: "Top 5",
    pitch:
      "A real-time perception and reasoning system for autonomous drones, running edge AI on an NVIDIA Jetson.",
    media: [
      { src: "media/aerorozum-detection.webp", w: 1206, h: 777, alt: "Object detection output: weapons, an FPV drone, a laptop, a drone battery and an operator, each in a labelled box", caption: "Detection output: every object gets a box and a class label." },
    ],
    links: {
      article:
        "https://blogit.metropolia.fi/tekoalya-tutkimassa/en/2026/05/19/how-metropolia-software-students-worked-with-hardware-and-ai-and-made-it-to-the-top-5-of-finlands-largest-defense-hackathon/",
    },
    process: {
      proto:
        "We aimed for mission-level behaviour, not just bounding boxes. The system ran on an NVIDIA Jetson Orin Nano Super wired to a drone stack and USB cameras, in three layers: perception (person-first object detection), reasoning (a decision engine that switches between observing, cautiously following and resuming search) and a fast, deterministic flight loop. An optional LLM narration ran on a separate slow path beside the flight loop, never inside it.",
      test:
        "Hardware was the hardest part. The Jetson would not power up reliably from the battery, so we spent most of Saturday on the power tree and fixed it by removing unnecessary conversion stages. Detection became stable and repeatable, and early on Sunday we filmed a demo outdoors in a forest, with wind and a person walking through the frame as the target.",
      ship:
        "Demonstrated in simulation and bench conditions with live telemetry at the Aalto Defense × Junction Hackathon. We were among the top five teams pitching for acceleration.",
      post:
        "Estimates are optimistic: \"an hour\" often becomes a day. Power electronics can be harder than code, and debugging right before a demo is part of the job.",
    },
  },
  {
    id: "aurum",
    title: "Aurum",
    kind: "Service-finding platform, hackathon",
    status: "hackathon",
    year: "2026",
    team: "Team project at the STUHI Hackathon",
    role: "Database design and FastAPI backend",
    stack: ["FastAPI", "Python", "React", "ElevenLabs"],
    pitch:
      "Service discovery with voice search. I designed the database and built the backend for search, bookings and reviews.",
    media: [
      { src: "media/aurum-database.webp", w: 1808, h: 1022, alt: "Database schema with 12 tables: users, companies, services, masters, bookings, reviews, client ratings, favorites, promotions, work examples and two blacklists, linked by foreign keys", caption: "The database I designed: 12 tables for companies, their services and masters, bookings, reviews, ratings and promotions." },
    ],
    links: {
      github: "https://github.com/nadiikka/Aurum",
      linkedin: "https://www.linkedin.com/posts/nadiia-haidash_stuhi-hackathon-activity-7422563131132116992-HIkA",
    },
    process: {
      ship: "Demonstrated with working voice search at the STUHI Hackathon.",
    },
  },
  {
    id: "kutojan-elamaa",
    title: "Kutojan Elämää",
    kind: "Educational museum game",
    status: "released",
    year: "2025",
    team: "2 developers, 3 weeks, City of Kauhava",
    role: "Gameplay programming, C# interactions",
    stack: ["Unity", "C#"],
    pitch:
      "A Unity game for a museum in Kauhava that lets visitors experience the daily life of traditional weavers.",
    links: {},
    media: [
      { src: "media/kutojan-title.webp", w: 1600, h: 896, alt: "Kutojan elämää title screen with a play button and settings, levels and info buttons", caption: "The title screen." },
      { src: "media/kutojan-loom.webp", w: 1600, h: 900, stage: "ship", alt: "Weaving at a wooden loom in a farmhouse room, with a hand icon showing a swipe to the left", caption: "Weaving at the loom: a swipe passes the shuttle." },
      { src: "media/kutojan-info.webp", w: 1600, h: 900, stage: "ship", alt: "Finnish text about how weaving was traditionally women's work done at home", caption: "Short texts in Finnish tell the history behind each task." },
    ],
    process: {
      proto:
        "With three weeks and two developers, we built the core interaction first and kept everything else as placeholders.",
      test: "We tested with users at every stage and used their feedback to plan the next iteration.",
      ship: "Delivered as a public installation for the museum.",
    },
  },
];

/* Short notes, one every 2–3 weeks. The section stays hidden while this is empty.
   { title: "How duplicates inflated my accuracy", date: "2027-01-20", url: "notes/duplicates.html", blurb: "…" } */
export const NOTES = [];

/* Lab: coursework, game jams, side projects */
export const LAB = [
  { title: "BubbleShooter 2D", tag: "game jam", status: "released", note: "Bullet-hell game for Finnish Game Jam / Global Game Jam 2025.", url: "https://nadiiykka.itch.io/bubbleshooter" },
  { title: "Light's Out", tag: "game jam", status: "released", note: "A short puzzle game.", url: "https://isla-isopahkala.itch.io/lights-out" },
  { title: "MySummerTrip", tag: "side project", status: "released", note: "A small narrative game.", url: "https://nadiiykka.itch.io/mysummertrip" },
  { title: "Serious game on misinformation", tag: "coursework", status: "released", note: "Erasmus+ BIP, Łódź University of Technology: UX, 3D, user testing and pitching." },
];

export const SKILLS_NOTE =
  "I learn new tools quickly and enjoy going deep into whatever a project needs.";

export const SKILLS = [
  { group: "Data", items: ["SQL", "pandas", "NumPy", "Data cleaning & validation", "Dashboards", "Power BI", "Excel", "SAS CI360"] },
  { group: "AI & ML", items: ["scikit-learn", "PyTorch", "Model evaluation", "AI agents", "Claude API", "OpenAI API", "Prompt writing"] },
  { group: "Programming", items: ["Python", "Java", "C#", "JavaScript", "TypeScript", "HTML/CSS"] },
  { group: "Backend & tools", items: ["FastAPI", "Flask", "Django", "React", "Git", "Linux", "Docker"] },
  { group: "Microsoft", items: ["Power Platform", "SharePoint", "Teams", "Lists", "Copilot", "PowerPoint"] },
  { group: "Games & design", items: ["Unity", "Blender", "Figma", "User testing"] },
];

export const TIMELINE = [
  { type: "work", title: "Web Developer", org: "Tellervo Drinks, Helsinki", url: "https://tellervodrinks.com/", period: "2026" },
  { type: "work", title: "Game Developer, Erasmus+ BIP", org: "Łódź University of Technology", period: "2026" },
  { type: "work", title: "Pre-Incubator Participant", org: "Pathways, Helsinki Incubators", period: "2026" },
  { type: "work", title: "Mobile Game Developer Intern", org: "City of Kauhava", period: "2025" },
  { type: "work", title: "Sales & Technical Assistant Intern", org: "TechStar, Limerick", period: "2025" },
  { type: "work", title: "Computer Games Developer", org: "Kurikka City Library", period: "2024" },
  { type: "education", title: "Bachelor's in Computer Science", org: "University of Helsinki", period: "2026 — 28" },
  { type: "education", title: "Professional Junior Bachelor in Software Engineering", org: "Husiatyn College, Ukraine", period: "2022 — 26" },
  { type: "education", title: "Vocational Qualification in ICT, Game Development", org: "Vuoksi Vocational School", period: "2023 — 25" },
  { type: "volunteer", title: "Deep Tech Investor Day: speaker and session support", org: "Helsinki", period: "2026" },
  { type: "volunteer", title: "Slush", org: "Helsinki", period: "2025, 2026" },
  { type: "volunteer", title: "Erasmus+ Youth Exchange", org: "Şanlıurfa, Turkey", period: "2025" },
];

/* GAME: "nadiia.world". Object ids are fixed (studies, laptop, arcade, bag, mailbox). */
export const WORLD = {
  intro: [
    "Hi, I'm Nadiia! Welcome to my little world.",
    "Walk up to things and press E, or just tap them. There are 5 to find.",
  ],
  outro: [
    "That's everything. Thanks for exploring!",
    "If you'd like the short version, my CV is right here.",
  ],
  /* the button in the last dialogue, after all five places are found */
  end: { link: "Nadiia_Haidash_CV.pdf", label: "Download my CV" },
  places: {
    studies: {
      title: "Studies",
      lines: [
        "This is Kumpula campus, where I study Computer Science at the University of Helsinki.",
        "Before that: software engineering in Ukraine and game development at Vuoksi.",
      ],
      link: "#experience",
    },
    laptop: {
      title: "Case studies",
      lines: [
        "My data and AI work lives on this laptop.",
        "Precedent from the Arctic Express Hackathon, Connect3, winner of the SAS challenge at Junction 2025, and an audit of my own text classifier.",
      ],
      link: "#cases",
    },
    arcade: {
      title: "Games",
      lines: [
        "I started as a game developer, and game jams are still where I experiment.",
        "My small games are playable on itch.io.",
      ],
      link: "https://nadiiykka.itch.io/",
    },
    bag: {
      title: "Toolkit",
      lines: [
        "Python, SQL and pandas for data, scikit-learn for models and Power BI for dashboards.",
        "Unity and C# when I make games.",
      ],
      link: "#experience",
    },
    mailbox: {
      title: "Contact",
      lines: [
        "I'm looking for data and AI internships for summer 2027.",
        "Write to me: haidashnadia@gmail.com",
      ],
      link: "mailto:haidashnadia@gmail.com",
    },
  },
};
