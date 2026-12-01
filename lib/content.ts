/* ==========================================================================
   All the words on the site live here.
   Anything marked  // DUMMY  is a placeholder — swap it for the real thing.
   ========================================================================== */

export const profile = {
  name: "Subham Das",
  first: "Subham",
  last: "Das",
  role: "Backend engineer",
  email: "subhamdas5477@gmail.com",
  github: "https://github.com/subhamdas29",
  githubHandle: "@subhamdas29",
  linkedin: "https://www.linkedin.com/in/subhamdas29",
  linkedinHandle: "/in/subhamdas29",
  resume: "https://docs.google.com/document/d/1x0xWALkBQ5QoOnNG76aIYJeiDFPwaBgCt1tw-LKljho/edit?usp=sharing",
  location: "West Bengal, India",
};

export const marquee = [
  "backend engineer", "KAFKA ENJOYER", "distributed systems", "READS THE DOCS",
  "system design", "LEETCODE 1580", "event-driven everything", "NAMES VARIABLES WELL",
];

export const now = [
  { k: "building", v: "Life of a Request", hot: true },
  { k: "learning", v: "system design" },
  { k: "learning", v: "AWS" },
  { k: "mastering", v: "SEO" },
];

export const stats = [
  { label: "leetcode rating", tag: "contest", value: 1580, suffix: "", light: true },
  { label: "dsa problems solved", tag: "lc + gfg", value: 300, suffix: "+", light: false },
];

export type Project = {
  id: string;
  title: [string, string]; // [plain part, italic orange part]
  kind: string;
  year: string;
  badge: string;
  art: "waves" | "rain" | "ripple" | "life" | "bars";
  desc: string;
  stack: string[];
  back: { cmd: string; lines: { t: string; c?: "g" | "k" | "c" }[] };
  links: { label: string; href: string; primary?: boolean }[];
};

export const projects: Project[] = [
  {
    id: "draw2block",
    title: ["Draw", "2Block"],
    kind: "open source · multiplayer",
    year: "2026",
    badge: "contributor",
    art: "waves",
    desc: "An online multiplayer strategy game: draw freeform walls, outmanoeuvre your opponent. Server-authoritative, real-time, Elo-rated.",
    stack: ["TypeScript", "Node.js", "Redis", "WebSockets", "JWT", "React"],
    back: {
      cmd: "redis-cli pubsub channels 'room:*'",
      lines: [
        { t: "throughput: 5,000+ req/s · sync latency < 2ms", c: "g" },
        { t: "network payload per turn: -90%", c: "g" },
        { t: "// what I did", c: "c" },
        { t: "→ Redis matchmaking queues + session caching" },
        { t: "→ Pub/Sub to sync live rooms across WS servers" },
        { t: "→ swept-capsule collision: 0 piece-locking errors" },
      ],
    },
    links: [
      { label: "github ↗", href: "https://github.com/rajdeep131/Draw_2_Block", primary: true },
      { label: "play it ↗", href: "https://www.draw2block.com" },
    ],
  },
  {
    id: "life-of-a-request",
    title: ["Life of a ", "Request"],
    kind: "web · learning tool",
    year: "2026",
    badge: "in progress",
    art: "rain",
    desc: "Learn system design by building, exploring and stress-testing architectures on an isometric canvas.",
    stack: ["Next.js", "TypeScript", "Zustand", "SVG", "Vitest"],
    back: {
      cmd: "git log --oneline -1",
      lines: [
        { t: "→ DNS lookup … TCP + TLS … LB … app … db", c: "g" },
        { t: "// what's in it", c: "c" },
        { t: "→ drag-and-drop canvas, 15 parts" },
        { t: "→ live design check refuses impossible links" },
        { t: "→ zoom inside a server: middleware → handlers" },
        { t: "status: in progress — not deployed yet", c: "k" },
      ],
    },
    links: [
      { label: "in progress…", href: "#work", primary: true },
    ],
  },
  {
    id: "foodrush",
    title: ["Food", "Rush"],
    kind: "microservices",
    year: "2026",
    badge: "kafka",
    art: "ripple",
    desc: "A food delivery backend: five microservices talking over Kafka, with a saga orchestrator that survives its own crashes.",
    stack: ["Node.js", "TypeScript", "Kafka", "PostgreSQL", "Prisma", "Docker", "AWS EC2"],
    back: {
      cmd: "kafka-topics --list",
      lines: [
        { t: "order.created · payment.done · refund.payment", c: "g" },
        { t: "// what I did", c: "c" },
        { t: "→ Kafka event bus across 5 services" },
        { t: "→ order orchestrator for distributed txns" },
        { t: "→ compensating txns, rollback state persisted" },
      ],
    },
    links: [
      { label: "github ↗", href: "https://github.com/subhamdas29/food_delivery_app", primary: true },
    ],
  },
  {
    id: "payflow",
    title: ["Pay", "Flow"],
    kind: "fintech api",
    year: "2025",
    badge: "secure",
    art: "bars",
    desc: "A financial management API: atomic transfers, budget folders and real-time over-budget alerts.",
    stack: ["Node.js", "TypeScript", "PostgreSQL", "Prisma", "Socket.IO", "JWT", "Zod"],
    back: {
      cmd: "npm run audit:routes",
      lines: [
        { t: "29/29 endpoints protected ✓", c: "g" },
        { t: "// what I did", c: "c" },
        { t: "→ JWT access/refresh rotation, bcrypt, RBAC" },
        { t: "→ atomic transfers with Prisma $transaction" },
        { t: "→ live alerts via per-user Socket.IO rooms" },
      ],
    },
    links: [
      { label: "github ↗", href: "https://github.com/subhamdas29/Financial_management_app", primary: true },
    ],
  },
  {
    id: "resumepilot",
    title: ["Resume", "Pilot"],
    kind: "ai · nlp",
    year: "2025",
    badge: "team lead",
    art: "life",
    desc: "An ATS scoring engine that reads résumés like a recruiter would — keywords, meaning, GitHub activity and fit.",
    stack: ["FastAPI", "Python", "spaCy", "Groq", "HuggingFace", "Supabase"],
    back: {
      cmd: "python score.py --resume cv.pdf",
      lines: [
        { t: "ats score: 82 / 100", c: "g" },
        { t: "api latency: -60% (asyncio.gather)", c: "g" },
        { t: "// what I did", c: "c" },
        { t: "→ two-layer NLP pipeline, custom NER" },
        { t: "→ led a 5-person final-year team" },
      ],
    },
    links: [
      { label: "github ↗", href: "https://github.com/subhamdas29/ATS_resume_matcher", primary: true },
    ],
  },
];

export const commits = [
  {
    hash: "a3f9c12", ref: "(HEAD → now)", head: true,
    msg: "Open source contributor @ Draw2Block", when: "Aug — Sep 2026",
    detail: "Redis matchmaking queues and session caching; Pub/Sub to sync live game rooms across WebSocket servers (<2ms, 5,000+ req/s). Rewrote movement validation as continuous swept-capsule collision — ~90% smaller payloads, zero piece-locking errors.",
    open: true,
  },
  {
    hash: "7be21d0", ref: "(feat)",
    msg: "Built FoodRush — Kafka microservices with a saga orchestrator", when: "May 2026",
    detail: "Five services on an event bus, distributed transactions with compensating rollbacks, deployed with Docker on AWS EC2.",
  },
  {
    hash: "e04c9aa", ref: "(lead)",
    msg: "Led a 5-member team building ResumePilot", when: "Dec 2025",
    detail: "Final-year project. Drove the technical direction: async FastAPI backend, NLP scoring pipeline, and the team's weekly cadence.",
  },
  {
    hash: "c8d2e71", ref: "(dsa)",
    msg: "LeetCode contest rating 1580 · 300+ problems", when: "2023 —",
    detail: "Solved across LeetCode and GeeksforGeeks. Graphs and DP are the fun ones.",
  },
  {
    hash: "51d7f3b", ref: "(tag: v1.0)",
    msg: "B.Tech, Computer Science & Engineering — MAKAUT, WB", when: "2022 — 2026",
    detail: "Maulana Abul Kalam Azad University of Technology, West Bengal. CGPA 7.5 / 10.",
  },
  {
    hash: "0000001", ref: "",
    msg: 'initial commit: print("hello world")', when: "2021", // DUMMY year
    detail: "It worked first try. Nothing has worked first try since.",
  },
];

export type Key = { k: string; n: string; w: 1 | 2 | 3 | 4 | 5; s?: "dark" | "accent"; d: string; code?: string };

export const keys: Key[] = [
  { k: "~", n: "stack/", w: 1, s: "dark", d: "everything here is something I've shipped with." },
  { k: "T", n: "TypeScript", w: 2, s: "accent", d: "typescript — default for anything server-side." },
  { k: "P", n: "Python", w: 1, d: "python — FastAPI services and NLP pipelines." },
  { k: "J", n: "JavaScript", w: 2, d: "javascript — where it all started." },
  { k: "C", n: "C++", w: 1, d: "c++ — DSA and contest problems." },
  { k: "Q", n: "SQL", w: 1, d: "sql — joins, indexes, and reading query plans." },
  { k: "N", n: "Node.js", w: 2, s: "dark", d: "node.js — APIs, workers and WebSocket servers." },
  { k: "E", n: "Express", w: 2, d: "express.js — small, boring, reliable. perfect." },

  { k: "F", n: "FastAPI", w: 2, d: "fastapi — async python APIs (ResumePilot)." },
  { k: "S", n: "Socket.IO", w: 2, d: "socket.io — authenticated per-user rooms for live alerts." },
  { k: "K", n: "Kafka", w: 2, s: "accent", d: "apache kafka — the event bus under FoodRush's 5 services." },
  { k: "W", n: "JWT", w: 1, d: "jwt — access/refresh rotation done properly." },
  { k: "V", n: "Microservices", w: 3, s: "dark", d: "microservices — sagas, orchestrators, compensating txns." },
  { k: "D", n: "Docker", w: 2, d: "docker — every project ships in a container." },

  { k: "G", n: "Git", w: 1, d: "git + github — rebase enjoyer." },
  { k: "A", n: "AWS EC2", w: 2, d: "aws ec2 — where FoodRush runs." },
  { k: "U", n: "Turborepo", w: 2, s: "dark", d: "turborepo — one repo, many services." },
  { k: "O", n: "PostgreSQL", w: 2, d: "postgresql — the answer to most 'which database' questions." },
  { k: "R", n: "Redis", w: 1, d: "redis — queues, caching and pub/sub (Draw2Block)." },
  { k: "B", n: "Supabase", w: 2, d: "supabase — postgres with batteries." },
  { k: "M", n: "Prisma", w: 2, d: "prisma orm — typed queries and $transaction." },

  { k: "Y", n: "spaCy", w: 2, d: "spacy — NER and entity ruler for résumé parsing." },
  { k: "H", n: "HuggingFace", w: 2, s: "dark", d: "huggingface — embeddings for semantic similarity." },
  { k: "X", n: "Groq", w: 1, d: "groq — fast LLM inference in the scoring pipeline." },
  { k: "I", n: "AI-assisted dev", w: 2, d: "ai-assisted development — with a human in the loop." },
  { k: "␣", n: "space — system design", w: 5, s: "dark", code: "Space", d: "system design — the thing I'd talk about all day." },
];
