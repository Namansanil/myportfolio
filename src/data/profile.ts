/**
 * Single source of truth for every word on the site.
 * The UI, the command palette, the terminal and the AI twin (api/chat.ts) all read from here,
 * so editing this file updates everything at once.
 *
 * TODO(naman): fill in `socials.linkedin`, project `liveUrl`s and drop resume.pdf into /public.
 */

export type SkillCategory =
  | 'languages'
  | 'frontend'
  | 'backend'
  | 'database'
  | 'cloud'
  | 'tools'
  | 'aiml';

export interface Skill {
  name: string;
  level: 'Advanced' | 'Proficient' | 'Intermediate' | 'Certified';
  category: SkillCategory;
}

export interface Metric {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  label: string;
  detail: string;
}

export interface FlowNode {
  label: string;
  sub: string;
}

export interface Project {
  id: string;
  index: string;
  title: string;
  shortTitle: string;
  category: string;
  year?: string;
  tagline: string;
  description: string;
  longDescription: string;
  features: string[];
  architecture: string[];
  flow: FlowNode[];
  tech: string[];
  metrics: Metric[];
  liveUrl?: string;
  repoUrl?: string;
  /** Hue used for the 3D panel + accents (CSS color). */
  accent: string;
}

export interface TimelineItem {
  id: string;
  period: string;
  mode: string;
  type: 'work' | 'education';
  title: string;
  org: string;
  description: string;
  highlights: string[];
  tags: string[];
}

export interface Certification {
  title: string;
  issuer: string;
  year: string;
  topics: string;
}

export interface Achievement {
  title: string;
  period: string;
  category: string;
  subtitle: string;
  description: string;
}

export const profile = {
  name: 'Naman K Sanil',
  shortName: 'Naman Sanil',
  firstName: 'Naman',
  initials: 'NS',
  headline: 'I build systems that think — and ship.',
  roles: [
    'Full-Stack Software Engineer',
    'AI & ML Undergraduate',
    'Next.js & React Developer',
    'Backend & PostgreSQL Architect',
  ],
  summary:
    'Full-Stack Software Engineer & AI/ML undergraduate (BCA, SGPA 7.79) shipping production web platforms with React, Next.js, Node.js and PostgreSQL — Razorpay HMAC-SHA256 payment infrastructure, RBAC authentication and high-performance data systems.',
  about: [
    "I'm Naman Sanil, a Full-Stack Software Engineer and AI/ML undergraduate with real production experience — notably SurferOfIndia (a multi-vendor marketplace) and MamboJambo Surf School (a booking system handling 120,000+ records).",
    'I pair freelance production engineering with an academic foundation in Artificial Intelligence, data structures, algorithms and database systems. I specialise in secure payment pipelines with Razorpay & HMAC-SHA256 webhooks, scalable PostgreSQL/Supabase data layers with Row-Level Security, and fast Next.js/React frontends.',
  ],
  focusAreas: [
    {
      title: 'AI / ML & Intelligent Systems',
      body: 'AI agents and the PEAS framework, heuristic search, data analysis with Pandas & Matplotlib, and AI-assisted engineering with Claude and Cursor.',
    },
    {
      title: 'Backend & Data Architecture',
      body: 'PostgreSQL indexing and query optimisation, Row-Level Security, RBAC access models and transaction-safe concurrency.',
    },
    {
      title: 'Modern Full-Stack & Edge',
      body: 'High-conversion commerce interfaces and multi-tenant dashboards, deployed on Vercel with Cloudflare edge caching for mobile-first delivery.',
    },
  ],
  location: 'Mulki, Karnataka, India',
  timezone: 'IST (UTC+5:30)',
  availability: 'Available for new projects & opportunities',
  email: 'namansanil3@gmail.com',
  phone: '+91 93534 25319',
  education: {
    degree: 'BCA in Artificial Intelligence & Machine Learning',
    school: 'SCS First Grade College, Mangalore University',
    status: '4th Semester',
    sgpa: '7.79',
  },
  githubUsername: 'Namansanil',
  socials: {
    github: 'https://github.com/Namansanil',
    /** TODO(naman): replace with your real profile URL — hidden on the site while empty. */
    linkedin: '',
  },
  resumeUrl: '/resume.pdf',
} as const;

export const heroStats = [
  { label: 'Production stack', value: 'React · Next.js · Node', highlight: 'PostgreSQL & Supabase' },
  { label: 'Undergraduate', value: 'BCA (AI & ML)', highlight: 'SGPA 7.79' },
  { label: 'Payment security', value: 'Razorpay HMAC-SHA256', highlight: 'Tamper-proof webhooks' },
  { label: 'Shipped systems', value: '2 live platforms', highlight: '120k+ records' },
];

/** The numbers that count up in the About section. */
export const impactMetrics: Metric[] = [
  { value: 57, suffix: '%', label: 'Faster queries', detail: '658ms → 281ms via indexing & pagination' },
  { value: 120, suffix: 'k+', label: 'Records served', detail: 'Booking data at production scale' },
  { value: 70, prefix: '<', suffix: 'ms', label: 'Filtered queries', detail: 'Sub-70ms on the full dataset' },
  { value: 90, prefix: '~', suffix: '%', label: 'Admin time saved', detail: '33+ hrs/week down to under 4' },
  { value: 0, label: 'Overbookings', detail: 'Transaction-safe capacity locks' },
];

export const projects: Project[] = [
  {
    id: 'surferofindia',
    index: '01',
    title: 'SurferOfIndia Multi-Vendor Marketplace',
    shortTitle: 'SurferOfIndia',
    category: 'Full Stack & E-Commerce',
    year: '2026',
    tagline: 'Multi-tenant commerce with independent buyer, seller & admin portals',
    description:
      'A multi-vendor e-commerce marketplace with independent buyer, seller and admin experiences on Next.js, React and Node.js/Express — merchants manage their own catalogs, orders and sales.',
    longDescription:
      'A scalable multi-vendor commerce platform with strict multi-tenant isolation on PostgreSQL and Supabase. End-to-end checkout with Razorpay, dynamic catalog search and filtering, merchant analytics, and a Cloudflare edge-cached deployment on Vercel.',
    features: [
      'Independent buyer, seller and admin web experiences',
      'Multi-tenant seller accounts with autonomous inventory & order control',
      'End-to-end checkout with Razorpay payment gateway integration',
      'Admin analytics dashboard for sales reports & inventory health',
      'PostgreSQL & Supabase data layer with JWT & RBAC access control',
      'Deployed on Vercel with Cloudflare edge caching for mobile-first delivery',
    ],
    architecture: [
      'Next.js & React frontend with responsive, state-driven commerce UI',
      'Node.js & Express REST API with modular service architecture',
      'PostgreSQL & Supabase relational data layer with RBAC security',
      'Razorpay payment gateway with a secure transaction lifecycle',
      'Vercel edge deployment fronted by Cloudflare CDN',
    ],
    flow: [
      { label: 'Portals', sub: 'Buyer · Seller · Admin' },
      { label: 'Next.js', sub: 'SSR commerce UI' },
      { label: 'Express API', sub: 'JWT + RBAC' },
      { label: 'Postgres', sub: 'Multi-tenant · Supabase' },
      { label: 'Razorpay', sub: 'Checkout lifecycle' },
      { label: 'Edge', sub: 'Vercel + Cloudflare' },
    ],
    tech: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Node.js', 'Express', 'PostgreSQL', 'Supabase', 'Razorpay', 'Vercel', 'Cloudflare'],
    metrics: [
      { value: 3, label: 'Portals', detail: 'Buyer, seller & admin' },
      { value: 1, label: 'Checkout', detail: 'End-to-end Razorpay' },
    ],
    accent: '#0F766E',
  },
  {
    id: 'mambojambo',
    index: '02',
    title: 'MamboJambo Surf School Booking System',
    shortTitle: 'MamboJambo',
    category: 'High-Scale Production Platform',
    year: '2026',
    tagline: 'A booking engine serving 120,000+ records at sub-70ms',
    description:
      'A high-performance booking platform serving 120,000+ records with sub-70ms filtered queries — query times cut by 57% and admin workload by ~90%.',
    longDescription:
      'Automated reservations, accommodation allocation and WhatsApp payment reminders for MamboJambo Surf School. PostgreSQL Row-Level Security, transaction-safe capacity validation (zero overbookings) and a tamper-proof Razorpay pipeline verified with HMAC-SHA256 webhook signatures.',
    features: [
      'Indexing & pagination cut response times by 57% (658ms → under 281ms)',
      'Sub-70ms filtered queries across 120,000+ records',
      'PostgreSQL Row-Level Security & transaction-safe capacity locks — zero overbookings',
      'Automated booking workflows & WhatsApp reminders cut admin effort by ~90%',
      'Tamper-proof Razorpay pipeline with HMAC-SHA256 webhook signature verification',
    ],
    architecture: [
      'React & TypeScript frontend with dynamic batch calendars',
      'Node.js & Express REST API handling concurrent booking transactions',
      'PostgreSQL & Supabase with custom indexes and RLS policies',
      'HMAC-SHA256 cryptographic webhook verification in TypeScript',
      'Automated messaging pipeline for guest onboarding & reminders',
    ],
    flow: [
      { label: 'Calendar UI', sub: 'React + TypeScript' },
      { label: 'Booking API', sub: 'Capacity locks' },
      { label: 'Postgres', sub: 'Indexes · RLS' },
      { label: 'Razorpay', sub: 'Webhook in' },
      { label: 'HMAC verify', sub: 'SHA-256 signature' },
      { label: 'WhatsApp', sub: 'Auto reminders' },
    ],
    tech: ['React', 'TypeScript', 'Node.js', 'Express', 'Razorpay API', 'HMAC-SHA256', 'PostgreSQL', 'Supabase', 'Vercel', 'REST APIs'],
    metrics: [
      { value: 57, suffix: '%', label: 'Faster', detail: '658ms → 281ms' },
      { value: 120, suffix: 'k+', label: 'Records', detail: 'Sub-70ms filters' },
      { value: 90, prefix: '~', suffix: '%', label: 'Less admin', detail: '33h → <4h / week' },
      { value: 0, label: 'Overbookings', detail: 'Transaction-safe' },
    ],
    accent: '#6D28D9',
  },
  {
    id: 'ai-agents',
    index: '03',
    title: 'AI Agents & Heuristic Optimization Engine',
    shortTitle: 'Agent Engine',
    category: 'AI / Machine Learning',
    tagline: 'PEAS agent architecture with heuristic state-space search',
    description:
      'An intelligent agent system built on the PEAS framework, with heuristic search algorithms and data-analysis pipelines in Python, Pandas and Matplotlib.',
    longDescription:
      'Autonomous agent architectures modelled on PEAS (Performance measure, Environment, Actuators, Sensors), heuristic search for path optimisation with benchmarking, and visualisation modules built with Pandas and Matplotlib.',
    features: [
      'PEAS-based intelligent agent architecture',
      'Heuristic state-space search with performance benchmarking',
      'Data exploration & visualisation pipelines with Pandas & Matplotlib',
      'AI-assisted development workflows with Claude & Cursor',
    ],
    architecture: [
      'Python computational core with algorithm benchmark scripts',
      'Data-processing layer on Pandas dataframes',
      'Interactive visualisation front end in React',
    ],
    flow: [
      { label: 'Sensors', sub: 'Environment state' },
      { label: 'PEAS agent', sub: 'Decision core' },
      { label: 'Heuristic search', sub: 'State-space' },
      { label: 'Pandas', sub: 'Benchmarks' },
      { label: 'Visualise', sub: 'Matplotlib · React' },
    ],
    tech: ['Python', 'Pandas', 'Matplotlib', 'AI Agents', 'Search Heuristics', 'TypeScript', 'React'],
    metrics: [{ value: 4, label: 'PEAS parts', detail: 'Performance · Env · Actuators · Sensors' }],
    accent: '#3D35F5',
  },
];

export const timeline: TimelineItem[] = [
  {
    id: 'surferofindia',
    period: 'Jun 2026 — Present',
    mode: 'Remote · Client engagement',
    type: 'work',
    title: 'Full Stack Developer',
    org: 'SurferOfIndia',
    description:
      'Architected and built SurferOfIndia, a multi-vendor marketplace on React, Next.js, Node.js/Express, PostgreSQL and Supabase — RBAC multi-tenant seller accounts, end-to-end Razorpay payments, admin analytics and Cloudflare edge performance.',
    highlights: [
      'Multi-vendor marketplace with independent buyer, seller & admin portals',
      'PostgreSQL & Supabase data layer with JWT authentication & RBAC',
      'Razorpay payment gateway for end-to-end checkout',
      'Admin analytics dashboard; deployed on Vercel with Cloudflare edge caching',
    ],
    tags: ['React', 'Next.js', 'TypeScript', 'Node.js', 'PostgreSQL', 'Supabase', 'Razorpay', 'Cloudflare'],
  },
  {
    id: 'mambojambo',
    period: 'Jan 2026 — Jun 2026',
    mode: 'Remote · Client engagement',
    type: 'work',
    title: 'Full Stack Developer',
    org: 'MamboJambo Surf School',
    description:
      'Engineered a booking platform serving 120,000+ records with sub-70ms queries. Cut query times by 57% through indexing & pagination, automated workflows to remove ~90% of admin effort, and built a Razorpay HMAC-SHA256 verification pipeline.',
    highlights: [
      '120,000+ records with sub-70ms filtered queries',
      'Database response times cut by 57% (658ms → under 281ms)',
      'Row-Level Security & transaction-safe capacity validation — 0 overbookings',
      'Admin workload down ~90% (33+ hrs/week → under 4)',
      'Tamper-proof Razorpay pipeline with HMAC-SHA256 webhook signatures',
    ],
    tags: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Supabase', 'Razorpay', 'HMAC-SHA256', 'RBAC'],
  },
  {
    id: 'bca',
    period: 'Jun 2024 — Jun 2027',
    mode: 'Currently in 4th semester',
    type: 'education',
    title: 'Bachelor of Computer Applications (AI & ML)',
    org: 'SCS First Grade College, Mangalore University',
    description:
      'Undergraduate degree focused on Artificial Intelligence and Machine Learning — AI agents, search heuristics, database systems, data structures and algorithms. SGPA 7.79.',
    highlights: [
      'SGPA 7.79 (4th semester)',
      'Coursework: Machine Learning, AI Agents, Data Structures, Algorithms, DBMS',
      'Mangalore, Karnataka, India',
    ],
    tags: ['AI & ML', 'Algorithms', 'Data Structures', 'DBMS', 'Python', 'Java'],
  },
];

export const skillCategories: { id: SkillCategory; label: string; short: string }[] = [
  { id: 'languages', label: 'Languages', short: 'LANG' },
  { id: 'frontend', label: 'Frontend', short: 'FE' },
  { id: 'backend', label: 'Backend', short: 'BE' },
  { id: 'database', label: 'Databases', short: 'DB' },
  { id: 'cloud', label: 'Cloud & DevOps', short: 'CLOUD' },
  { id: 'tools', label: 'Tools & Payments', short: 'TOOLS' },
  { id: 'aiml', label: 'AI & ML', short: 'AI' },
];

export const skills: Skill[] = [
  { name: 'JavaScript', level: 'Advanced', category: 'languages' },
  { name: 'TypeScript', level: 'Advanced', category: 'languages' },
  { name: 'Python', level: 'Proficient', category: 'languages' },
  { name: 'Java', level: 'Proficient', category: 'languages' },
  { name: 'C', level: 'Proficient', category: 'languages' },
  { name: 'C++', level: 'Intermediate', category: 'languages' },
  { name: 'React', level: 'Advanced', category: 'frontend' },
  { name: 'Next.js', level: 'Advanced', category: 'frontend' },
  { name: 'Tailwind CSS', level: 'Advanced', category: 'frontend' },
  { name: 'HTML5 & CSS3', level: 'Advanced', category: 'frontend' },
  { name: 'Framer Motion', level: 'Proficient', category: 'frontend' },
  { name: 'Redux & Zustand', level: 'Proficient', category: 'frontend' },
  { name: 'React Native', level: 'Proficient', category: 'frontend' },
  { name: 'Node.js', level: 'Advanced', category: 'backend' },
  { name: 'Express', level: 'Advanced', category: 'backend' },
  { name: 'REST API design', level: 'Advanced', category: 'backend' },
  { name: 'JWT auth', level: 'Advanced', category: 'backend' },
  { name: 'RBAC', level: 'Advanced', category: 'backend' },
  { name: 'GraphQL', level: 'Proficient', category: 'backend' },
  { name: 'WebSockets & real-time', level: 'Proficient', category: 'backend' },
  { name: 'PostgreSQL', level: 'Advanced', category: 'database' },
  { name: 'Supabase', level: 'Advanced', category: 'database' },
  { name: 'SQLite', level: 'Proficient', category: 'database' },
  { name: 'Query optimisation & RLS', level: 'Advanced', category: 'database' },
  { name: 'Prisma & Drizzle ORM', level: 'Proficient', category: 'database' },
  { name: 'Redis', level: 'Proficient', category: 'database' },
  { name: 'MongoDB', level: 'Proficient', category: 'database' },
  { name: 'Vercel', level: 'Advanced', category: 'cloud' },
  { name: 'Cloudflare Edge', level: 'Proficient', category: 'cloud' },
  { name: 'Docker', level: 'Certified', category: 'cloud' },
  { name: 'AWS', level: 'Proficient', category: 'cloud' },
  { name: 'CI/CD (GitHub Actions)', level: 'Proficient', category: 'cloud' },
  { name: 'Linux & Nginx', level: 'Proficient', category: 'cloud' },
  { name: 'Kubernetes', level: 'Proficient', category: 'cloud' },
  { name: 'Git & GitHub', level: 'Advanced', category: 'tools' },
  { name: 'Postman', level: 'Proficient', category: 'tools' },
  { name: 'Razorpay API & webhooks', level: 'Advanced', category: 'tools' },
  { name: 'Testing (Jest, Vitest, Playwright)', level: 'Proficient', category: 'tools' },
  { name: 'AI agents & PEAS', level: 'Proficient', category: 'aiml' },
  { name: 'Search heuristics', level: 'Proficient', category: 'aiml' },
  { name: 'Pandas', level: 'Proficient', category: 'aiml' },
  { name: 'Matplotlib', level: 'Proficient', category: 'aiml' },
  { name: 'AI-assisted dev (Claude, Cursor)', level: 'Advanced', category: 'aiml' },
  { name: 'LLM APIs & prompt engineering', level: 'Proficient', category: 'aiml' },
  { name: 'RAG & vector databases', level: 'Proficient', category: 'aiml' },
  { name: 'scikit-learn & NumPy', level: 'Proficient', category: 'aiml' },
  { name: 'PyTorch & TensorFlow', level: 'Proficient', category: 'aiml' },
];

export const certifications: Certification[] = [
  {
    title: 'Learning Docker',
    issuer: 'LinkedIn Learning',
    year: '2026',
    topics: 'Containerisation, images, Dockerfiles, volume mapping & deployment',
  },
  {
    title: 'Git Workflows',
    issuer: 'LinkedIn Learning',
    year: '2026',
    topics: 'Branching strategies, merge-conflict resolution, rebase & team git pipelines',
  },
  {
    title: 'Practical GitHub Project Management and Collaboration',
    issuer: 'LinkedIn Learning',
    year: '2026',
    topics: 'Issue tracking, pull-request management, code reviews & collaborative CI',
  },
];

export const achievements: Achievement[] = [
  {
    title: 'Academic Excellence in AI & ML',
    period: '2024 — Present',
    category: 'Academic',
    subtitle: 'BCA in Artificial Intelligence & Machine Learning',
    description:
      'Consistently strong results across machine learning, database architecture and algorithms at SCS First Grade College, Mangalore University.',
  },
  {
    title: 'Production Full-Stack Architecture',
    period: '2024',
    category: 'Technical milestone',
    subtitle: 'End-to-end platform deployments',
    description:
      'Shipped complete web systems — a booking engine with real-time occupancy tracking and a multi-tenant e-commerce marketplace.',
  },
  {
    title: 'Algorithms & Problem Solving',
    period: '2020 — Present',
    category: 'Core competency',
    subtitle: 'Data structures, C/C++, Python & JavaScript',
    description:
      'A strong foundation in computational logic, procedural and object-oriented programming, and relational SQL modelling.',
  },
];

/** Section registry: drives nav, palette, scroll tracking and the 3D shape for each section. */
export const sections = [
  { id: 'home', label: 'Home', shape: 'brain' },
  { id: 'about', label: 'About', shape: 'lattice' },
  { id: 'skills', label: 'Skills', shape: 'constellation' },
  { id: 'projects', label: 'Projects', shape: 'ring' },
  { id: 'experience', label: 'Experience', shape: 'helix' },
  { id: 'github', label: 'GitHub', shape: 'terrain' },
  { id: 'contact', label: 'Contact', shape: 'monogram' },
] as const;

export type SectionId = (typeof sections)[number]['id'];
export type ShapeId = (typeof sections)[number]['shape'];
