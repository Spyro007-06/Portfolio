// Every word the site shows lives here. Sources: CONTENT.md, the previous src/content.ts, and the READMEs, manifests
// and code of the project repositories (HackerRank-1, Voice-enabled-RAG, HH_Goa_Task_1, musify; Bhoomi's from its
// private repository). Nothing is invented: no metrics, no outcomes, and projects without a confirmed public
// destination have no link.
import { brandIcons as bi } from './brand-icons';

const email = 'b.l.tharun1465@gmail.com';

export const person = {
  name: 'Tharun B.L',
  initials: 'TBL',
  role: 'Frontend Developer × AI Builder',
  location: 'Coimbatore, India',
  coords: '11.01°N 76.95°E',
  status: 'Available for opportunities',
  email,
  resume: `mailto:${email}?subject=Resume%20request`,
  github: { href: 'https://github.com/Spyro007-06', handle: 'Spyro007-06' },
  linkedin: { href: 'https://www.linkedin.com/in/tharun-b-l-143655398/', handle: 'tharun-b-l' },
};

export const hero = {
  hello: 'Hi, I’m Tharun B.L —',
  // The last word is set in the serif italic.
  headline: ['I build', 'interfaces that', 'feel'],
  accent: 'alive.',
  lead: 'A frontend developer and Artificial Intelligence and Data Science student, building modern digital experiences where frontend engineering, AI and product design meet.',
  facts: [
    { k: 'Based', v: 'Coimbatore, India' },
    { k: 'Now', v: 'Frontend Developer, AHAL AI' },
    { k: 'Focus', v: 'Frontend engineering × AI products' },
  ],
  // The landing's cue, in the viewfinder.
  enter: 'Scroll to enter',
};

// The name as a machined object (the landing): its corner line, and the part names its exploded view calls out.
export const machine = {
  edition: 'Independent Digital Portfolio / 2026',
  parts: { face: 'Face plate · Ceramic', core: 'Core · Graphite', rear: 'Rear plate', jewel: 'Signal · Coral' },
};

export const about = {
  statement: 'Understand the problem.',
  accent: 'Then make it simple.',
  lead: 'Second year into an Artificial Intelligence and Data Science degree, and a Frontend Developer at AHAL AI — I work where the model meets the person using it.',
  body: [
    'I like taking complicated ideas and turning them into interfaces that feel simple, fast and intuitive. The problems I enjoy most have a real person on the other end: deciding whether a purchase is safe, getting an answer by asking out loud, music that learns what you like.',
    'I’m drawn to AI-powered products, developer tools and interfaces that adapt to the people using them.',
  ],
  principles: [
    { title: 'Start with the problem', text: 'Understand the problem before deciding what technology to use.' },
    { title: 'Make complex things simple', text: 'Good products hide complexity instead of making users deal with it.' },
    { title: 'Build, test, iterate', text: 'Turn ideas into working products, then improve them through iteration.' },
    { title: 'AI is a tool, not the product', text: 'Use AI where it creates real value — not simply because it can be added.' },
  ],
  // Each interest appears in one list only.
  building: ['AI-powered applications', 'Modern web interfaces', 'Recommendation systems', 'Voice-enabled applications', 'Developer tools', 'Experimental product ideas'],
  exploring: ['AI agents', 'RAG systems', 'AI product design', 'Frontend interactions', 'Intelligent user experiences'],
};

export type ProjectId = 'finance' | 'voice' | 'goa' | 'music' | 'placement' | 'agri';

export type Project = {
  id: ProjectId;
  title: string;
  kicker: string;
  category: string;
  domain?: string;
  year?: string;
  /** Product overview. */
  summary: string;
  body?: string;
  /** The case study: what made it hard, how it was approached, and what is under the hood. */
  problem?: string;
  approach?: string;
  details?: string[];
  /** Tharun's part, where the project was a team effort. */
  role?: string;
  /** The architecture, drawn as a pipeline: one step per stage, with what happens there. */
  arch?: { label: string; steps: { name: string; detail: string }[] };
  flow?: { label: string; steps: string[] };
  list?: { label: string; items: string[] };
  stack?: { label: 'Built with' | 'Disciplines'; items: string[] };
  /** The first link is the primary destination (the plate links there too). */
  links?: { href: string; label: string }[];
  /** Real interface captures, not mock-ups. */
  shots?: { src: string; alt: string; caption: string; width: number; height: number }[];
  /** Shown instead of a link when there is no public destination. */
  note?: string;
};

export const work = {
  heading: 'Selected work',
  intro: 'I don’t build projects just to fill a GitHub profile. Each one is an experiment in a different kind of problem — AI reasoning, interaction, personalisation, or turning an idea into something usable. The common thread is simple: build something real.',
  all: { href: person.github.href, label: 'Everything on GitHub' },
  items: [
    {
      id: 'finance',
      title: 'AI Financial Agent',
      kicker: 'Buy or wait?',
      category: 'AI Agent',
      domain: 'AI · Finance · Product',
      year: '2026',
      summary: 'An AI-powered financial agent built to answer a deceptively simple question: “Can I afford this?” Built for the September edition of HackerRank Orchestrate.',
      body: 'Instead of looking only at the current account balance, it considers recurring expenses, upcoming payments, essential spending, confirmed income, payment options and the user’s financial safety margin before making a recommendation.',
      problem: 'A balance on its own can’t answer the question, and the records that can are messy: entries that contradict each other, amounts in different currencies, payments that only exist inside a screenshot. A wrong “yes” costs real money.',
      approach: 'Deterministic core, agentic surface. Plain Python does everything that has to be exact — currency conversion, resolving conflicting records, a 90-day balance simulation and ranking the plans. A Gemini tool-use loop does what needs judgement: gathering evidence, reading ambiguous messages and images, and proposing candidate plans.',
      details: [
        'The model never declares a plan safe on its own: it has to call check_plan_safety, which runs the simulator.',
        'Gemini native function calling with a JSON response schema — gemini-2.5-flash by default, escalating to gemini-2.5-pro only for low-confidence extractions.',
        'Plans are ranked by a fixed six-step tie-break, and every answer is validated against the output schema.',
        'Checkpoint and resume per row, with a separate evaluation script for full runs.',
      ],
      arch: {
        label: 'Architecture',
        steps: [
          { name: 'Evidence', detail: 'Records, messages, images' },
          { name: 'Agent loop', detail: 'Gemini reads, extracts, proposes plans' },
          { name: 'Safety check', detail: 'check_plan_safety → 90-day simulator' },
          { name: 'Ranker', detail: 'Six-step deterministic tie-break' },
          { name: 'Answer', detail: 'Schema-validated recommendation' },
        ],
      },
      list: { label: 'What I explored', items: ['Financial reasoning', 'AI decision-making', 'Context-aware recommendations', 'User-specific affordability analysis'] },
      stack: { label: 'Built with', items: ['Python', 'Gemini API', 'Function calling', 'JSON Schema'] },
      links: [{ href: 'https://github.com/Spyro007-06/HackerRank-1', label: 'Source on GitHub' }],
    },
    {
      id: 'voice',
      title: 'Voice-enabled RAG',
      kicker: 'Ask it anything, out loud.',
      category: 'AI / Voice',
      domain: 'Voice · RAG · AI',
      year: '2026',
      summary: 'A retrieval-augmented generation system you can question by speaking — connecting speech, retrieval and generation into a more natural way to search a knowledge base.',
      problem: 'Searching a knowledge base usually means typing, in English, and trusting whatever comes back. This one had to take spoken questions in five languages — English, Hindi, Tamil, Telugu and Malayalam — and say so when its sources don’t cover a question, instead of guessing.',
      approach: 'Hybrid retrieval with a guard on each side of the model. Qdrant vector search and a BM25 index are fused with reciprocal-rank fusion and reranked by a multilingual cross-encoder. A relevance pre-guard declines weak matches without calling Gemini at all, and a post-guard checks that the answer’s citations hold.',
      details: [
        'Speech in and out through Sarvam AI: Saarika v2.5 transcribes, Bulbul v2 speaks the answer in voice mode.',
        'multilingual-e5-small embeddings (384 dimensions); reciprocal-rank fusion with k = 60; mmarco-mMiniLMv2 cross-encoder.',
        'Gemini 2.5 Flash answers stream token by token over server-sent events, each with expandable sources.',
        'FastAPI service with a pytest suite, packaged with Docker.',
      ],
      arch: {
        label: 'Pipeline',
        steps: [
          { name: 'Speak', detail: 'Five languages · Saarika v2.5' },
          { name: 'Retrieve', detail: 'Qdrant + BM25, fused by RRF' },
          { name: 'Rerank', detail: 'Multilingual cross-encoder' },
          { name: 'Pre-guard', detail: 'Weak match: decline, no model call' },
          { name: 'Generate', detail: 'Gemini 2.5 Flash, streamed' },
          { name: 'Verify · speak', detail: 'Citation check · Bulbul v2' },
        ],
      },
      stack: { label: 'Built with', items: ['Python', 'FastAPI', 'Qdrant', 'BM25', 'Sentence-Transformers', 'Gemini', 'Sarvam AI speech', 'Docker'] },
      links: [{ href: 'https://github.com/Spyro007-06/Voice-enabled-RAG', label: 'Source on GitHub' }],
    },
    {
      id: 'goa',
      title: 'HH Goa 2026',
      kicker: 'Identity, built for the community.',
      category: 'Creative Tool',
      domain: 'Identity · Design · Web',
      year: '2026',
      summary: 'A photo-to-design web experience for creating personalised HH Goa 2026 profile frames and Builder ID cards.',
      body: 'Upload a photo, choose a design, enter identity details and instantly generate a personalised visual to share.',
      problem: 'An on-brand profile frame or ID card normally takes a design tool and a template file — and phone photos often arrive as HEIC, which many web tools can’t read. This puts the whole job in one browser tab.',
      approach: 'The work happens on the client. Photos are converted and compressed in the browser, the card is composed as live React, and html-to-image exports that same DOM — so what you preview is exactly what you download.',
      details: [
        'Six templates, each with a profile frame and a front and back Builder ID card.',
        'A step-by-step flow — upload, format, profile frame, Builder ID, result — with state shared across steps in Zustand.',
        'Forms validated with react-hook-form and Zod; each card carries a generated QR code.',
        'A companion share route stores the image in Vercel Blob and gives it a page of its own.',
      ],
      flow: { label: 'Core experience', steps: ['Upload', 'Customize', 'Preview', 'Share'] },
      list: { label: 'What it includes', items: ['PFP frame', 'Builder ID', 'Template selection', 'Dynamic photo', 'Name + role', 'Builder title', 'QR code', 'Live preview'] },
      stack: { label: 'Built with', items: ['Next.js', 'React', 'TypeScript', 'Zustand', 'Zod', 'html-to-image', 'Vercel Blob'] },
      links: [{ href: 'https://github.com/Spyro007-06/HH_Goa_Task_1', label: 'Source on GitHub' }],
    },
    {
      id: 'music',
      title: 'Musify',
      kicker: 'Music that learns your taste.',
      category: 'Full-stack web app',
      domain: 'Music · Personalisation · Product',
      year: '2026',
      summary: 'A full-stack music streaming app built around personalisation rather than a large catalogue: playlists, likes and listening history feed recommendations that sharpen the more someone listens.',
      problem: 'Rule-based recommendations treat two people with the same favourite genre as the same listener. Musify needed recommendations that learn from what each person actually does — and that still work for someone who signed up five minutes ago.',
      approach: 'Listening behaviour becomes an implicit rating. Item-based collaborative filtering learns from listeners whose taste overlaps, a content-based score from genre and artist affinity covers new listeners, and the two are blended by how much history each person has.',
      details: [
        'Completions, replays, early skips, likes and dislikes fold into one rating per track, from −1 to 1.',
        'Cosine-similarity item-based filtering — chosen because the catalogue is external, with no fixed item set to factorise ahead of time.',
        'Scores are recomputed every six hours, or on demand, and each listener’s top 60 stored; requests read them cheaply and add real-time nudges for time of day and trending tracks.',
        'An AI playlist generator: Gemini suggests songs for a written prompt, each is matched in the catalogue, and a rule-based parser fills any gaps.',
      ],
      arch: {
        label: 'Recommendation loop',
        steps: [
          { name: 'Listen', detail: 'Plays, skips, replays, likes' },
          { name: 'Rate', detail: 'One implicit score per track, −1…1' },
          { name: 'Learn', detail: 'Collaborative + content-based, blended' },
          { name: 'Store', detail: 'Top 60 per listener, every 6 h' },
          { name: 'Serve', detail: 'Home and discovery, nudged live' },
        ],
      },
      list: { label: 'In the interface', items: ['Made for you', 'Based on your listening', 'Recently played', 'Mood discovery', 'Personalized picks', 'AI playlists'] },
      stack: { label: 'Built with', items: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'TanStack Query', 'Zustand', 'Express', 'Prisma', 'PostgreSQL', 'Gemini'] },
      links: [
        { href: 'https://musify-adv.vercel.app', label: 'Open the live app' },
        { href: 'https://github.com/Spyro007-06/musify', label: 'Source on GitHub' },
      ],
      shots: [
        { src: '/shots/musify-home.webp', alt: 'Musify’s home screen on a phone: a “Good evening” greeting marked Personalized For You, shortcuts to the listener’s playlists, and a row of today’s biggest hits.', caption: 'Home, signed in', width: 420, height: 910 },
        { src: '/shots/musify-ai-playlist.webp', alt: 'Musify’s AI Playlist Generator on a phone: example prompts such as “Lofi beats for coding and deep focus” above a prompt field.', caption: 'AI Playlist Generator', width: 420, height: 910 },
      ],
      note: 'The live app asks you to sign in.',
    },
    {
      id: 'placement',
      title: 'Placement Preparation Platform',
      kicker: 'Learn it, practise it, prove it.',
      category: 'Learning platform',
      summary: 'A placement-preparation platform that brings learning, practice and assessment together in one place.',
      flow: { label: 'Structure', steps: ['Learning', 'Practice', 'Assessment'] },
      note: 'No public link',
    },
    {
      id: 'agri',
      title: 'Bhoomi',
      kicker: 'Crop advice that knows when to ask.',
      category: 'AI · Smart India Hackathon',
      domain: 'Agriculture · AI · Mobile',
      summary: 'A crop-health assistant for Smart India Hackathon problem SIH26131, set by the Government of Maharashtra. A farmer sends a photo and a question in Marathi or Hindi, and gets advice grounded in sources — or one follow-up question, or an expert, when the system isn’t sure.',
      problem: 'Advice on a sick crop only helps if it is right: a wrong diagnosis can mean the wrong spray. Of the 26 diseases and pests Bhoomi covers across four crops, only 14 can be identified from a photo at all.',
      approach: 'A confidence gate decides what happens next. At 0.70 or above, Bhoomi advises. Between 0.45 and 0.70 — or when two guesses are close — it asks one clarifying question. Below 0.45, the case goes to an agronomist.',
      details: [
        'Advice cites its sources and runs cultural → biological → chemical; a check of the farmer’s pesticide bottle can only veto a recommendation, never add one.',
        'Weather-risk alerts from Open-Meteo, spread alerts and follow-ups, with expert review and a dashboard for officials.',
        'FastAPI and PostgreSQL 16 with PostGIS and pgvector behind a PyTorch classifier, with Sarvam AI for Marathi and Hindi speech.',
      ],
      role: 'A six-person team. I built the Flutter farmer app for Android.',
      arch: {
        label: 'Decision flow',
        steps: [
          { name: 'Ask', detail: 'Photo + Marathi or Hindi voice' },
          { name: 'Classify', detail: 'PyTorch · 4 crops, 26 conditions' },
          { name: 'Gate', detail: '≥ 0.70 · 0.45–0.70 · < 0.45' },
          { name: 'Act', detail: 'Advise, ask once, or escalate' },
          { name: 'Follow up', detail: 'Weather and spread alerts' },
        ],
      },
      stack: { label: 'Built with', items: ['Flutter', 'FastAPI', 'PostgreSQL', 'PostGIS', 'pgvector', 'PyTorch', 'Sarvam AI', 'React'] },
      note: 'Team repository is private — no public link',
    },
  ] satisfies Project[],
};

/** A brand mark: a Simple Icons path, drawn in currentColor. */
type Mark = { path: string; viewBox?: string };

export type Skill = { name: string; text: string; usedIn?: ProjectId[]; mark?: Mark };

// Official mark from motion.dev (Simple Icons has no Motion icon).
const motionMark: Mark = {
  viewBox: '0 -7.7 25.4 24.4',
  path: 'M 9.587 0 L 4.57 9 L 0 9 L 3.917 1.972 C 4.524 0.883 6.039 0 7.301 0 Z M 20.794 2.25 C 20.794 1.007 21.817 0 23.079 0 C 24.341 0 25.364 1.007 25.364 2.25 C 25.364 3.493 24.341 4.5 23.079 4.5 C 21.817 4.5 20.794 3.493 20.794 2.25 Z M 10.443 0 L 15.013 0 L 9.997 9 L 5.427 9 Z M 15.841 0 L 20.411 0 L 16.494 7.028 C 15.887 8.117 14.372 9 13.11 9 L 10.825 9 Z',
};

export const expertise = {
  heading: 'What I work with',
  accent: 'and what it was for.',
  intro: 'Grouped by the kind of work rather than by logo, each skill listed once. Where a skill carried a project, that project is named — hover a row, or a project, to see the connection.',
  groups: [
    {
      name: 'Frontend Engineering',
      skills: [
        { name: 'HTML', text: 'Semantic, accessible markup.' },
        { name: 'CSS', text: 'Layout systems, responsive design and animation.' },
        { name: 'JavaScript', text: 'Interactive, dynamic client-side logic.', mark: { path: bi.javascript.path } },
        { name: 'TypeScript', text: 'Typed components, state and data contracts.', usedIn: ['goa', 'music'], mark: { path: bi.typescript.path } },
        { name: 'React', text: 'Component-driven interfaces.', usedIn: ['goa', 'music'], mark: { path: bi.react.path } },
        { name: 'Next.js', text: 'App Router routing and multi-step flows.', usedIn: ['goa', 'music'] },
        { name: 'Tailwind CSS', text: 'Utility-first styling.', usedIn: ['goa', 'music'], mark: { path: bi.tailwindcss.path } },
        { name: 'shadcn/ui', text: 'Accessible component primitives.', mark: { path: bi.shadcnui.path } },
        { name: 'Motion for React', text: 'Animation that supports the interface, not just decorates it.', usedIn: ['goa'], mark: motionMark },
        { name: 'UI / UX', text: 'Designing interactions that feel considered.', usedIn: ['goa', 'music'] },
      ],
    },
    {
      name: 'AI Engineering',
      skills: [
        { name: 'LLM applications', text: 'Applying language models to real product problems.', usedIn: ['finance', 'voice', 'music'] },
        { name: 'AI agents', text: 'Tool-using systems that reason toward a decision, with deterministic checks around them.', usedIn: ['finance'] },
        { name: 'RAG', text: 'Retrieval-augmented generation: hybrid search, reranking and cited answers.', usedIn: ['voice'] },
        { name: 'Recommendation systems', text: 'Personalising results from behaviour and preference.', usedIn: ['music'] },
        { name: 'Voice AI', text: 'Speech as an interface, not a novelty.', usedIn: ['voice'] },
        { name: 'Prompt engineering', text: 'Shaping model behaviour deliberately, not by accident.' },
      ],
    },
    {
      name: 'Development and Systems',
      skills: [
        { name: 'REST APIs', text: 'Wiring interfaces to the data and services behind them.', usedIn: ['voice', 'music'] },
        { name: 'Python', text: 'AI pipelines and API services.', usedIn: ['finance', 'voice'] },
        { name: 'Flutter', text: 'Cross-platform mobile apps.', usedIn: ['agri'] },
        { name: 'Git & GitHub', text: 'Version control and real project history, every day.', mark: { path: bi.git.path } },
        { name: 'Debugging', text: 'Finding root causes, not just symptoms.' },
      ],
    },
    {
      name: 'Tools and Workflow',
      skills: [
        { name: 'VS Code', text: 'Daily driver.' },
        { name: 'Vite', text: 'Fast builds and dev servers.', mark: { path: bi.vite.path } },
        { name: 'AI coding tools', text: 'Used deliberately, not as a crutch.' },
        { name: 'Rapid prototyping', text: 'Getting an idea into a working state fast, then making it real.' },
      ],
    },
  ] satisfies { name: string; skills: Skill[] }[],
};

export const journey = {
  heading: 'The journey',
  accent: 'so far.',
  intro: 'Still early, deliberately hands-on — learning the fundamentals underneath the interfaces while shipping the interfaces themselves.',
  entries: [
    {
      mark: '2025',
      when: '2025 — Present',
      kind: 'Education',
      title: 'Artificial Intelligence and Data Science',
      org: 'Sri Shakthi Institute of Engineering and Technology',
      text: 'In the second year of the degree, building AI-powered applications and web experiences alongside it.',
    },
    {
      mark: '2026',
      when: '2026 — Present',
      kind: 'Experience',
      /** The current role: set apart in the timeline. */
      featured: true,
      title: 'Frontend Developer',
      org: 'AHAL AI',
      text: 'Working on frontend experiences for an AI-powered platform focused on understanding projects, codebases, documentation and technical context.',
      tags: ['Frontend development', 'AI product interfaces', 'Interactive experiences', 'Product thinking'],
    },
    {
      mark: '2026',
      when: '2026',
      kind: 'Projects',
      title: 'Hackathons and builds',
      org: 'Smart India Hackathon · HackerRank Orchestrate · HH Goa 2026',
      text: 'Bhoomi for Smart India Hackathon problem SIH26131, the AI Financial Agent for HackerRank Orchestrate’s September edition, and the HH Goa 2026 builds — alongside Musify, built end to end.',
    },
    {
      mark: 'Cert.',
      when: 'Certification',
      kind: 'Certification',
      title: 'Microsoft Excel — Productivity & Data Analysis',
      org: 'Verified certificate',
    },
    {
      mark: 'Next',
      when: 'The next chapter',
      kind: 'Direction',
      title: 'Full-stack developer',
      text: 'Aspiring to build meaningful, scalable products — end to end.',
    },
  ],
  beyondLabel: 'Beyond code',
  beyondLead: 'I’m constantly exploring new tools, experimenting with AI, breaking things, rebuilding them, and looking for interesting problems worth solving.',
  beyond: ['I explore.', 'I experiment.', 'I break things.', 'I rebuild them.', 'I learn.'],
};

export const contact = {
  label: 'Contact',
  heading: ['Let’s build', 'something'],
  accent: 'interesting.',
  body: 'Have an interesting idea, product, experiment or problem worth solving? I’m always interested in building and exploring something new.',
  footer: 'Built with code + curiosity.',
  copyright: '© 2026 Tharun B.L',
};
