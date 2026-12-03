// Every word the site shows lives here. Sources: CONTENT.md, the previous src/content.ts, and the READMEs and
// manifests of the two public repositories (Voice-enabled-RAG, HH_Goa_Task_1). Nothing is invented: no metrics,
// no outcomes, and projects without a confirmed public destination have no link.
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

export const sections = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'expertise', label: 'Expertise' },
  { id: 'journey', label: 'Journey' },
  { id: 'contact', label: 'Contact' },
] as const;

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
};

export const about = {
  statement: 'Understand the problem.',
  accent: 'Then make it simple.',
  lead: 'I’m a second-year Artificial Intelligence and Data Science engineering student and frontend developer who enjoys turning ideas into real, usable products.',
  body: [
    'My work sits between frontend development, artificial intelligence and product experience. I like taking complicated ideas and transforming them into interfaces that feel simple, fast and intuitive.',
    'I’m especially interested in AI-powered products, intelligent interfaces, developer tools and systems that solve problems people actually face. I don’t just want to build something that works — I want to understand why it should exist, how people will use it, and how the experience can be made better.',
  ],
  principles: [
    { title: 'Start with the problem', text: 'Understand the problem before deciding what technology to use.' },
    { title: 'Make complex things simple', text: 'Good products hide complexity instead of making users deal with it.' },
    { title: 'Build, test, iterate', text: 'Turn ideas into working products, then improve them through iteration.' },
    { title: 'AI is a tool, not the product', text: 'Use AI where it creates real value — not simply because it can be added.' },
  ],
  building: ['AI-powered applications', 'Modern web interfaces', 'Intelligent user experiences', 'Developer tools', 'Recommendation systems', 'AI agents', 'Voice-enabled applications', 'Experimental product ideas'],
  exploring: ['AI agents', 'RAG systems', 'Recommendation systems', 'AI product design', 'Frontend interactions', 'Intelligent user experiences'],
};

export type ProjectId = 'finance' | 'voice' | 'goa' | 'music' | 'placement' | 'agri';

export type Project = {
  id: ProjectId;
  title: string;
  kicker: string;
  category: string;
  domain?: string;
  year?: string;
  summary: string;
  body?: string;
  flow?: { label: string; steps: string[] };
  list?: { label: string; items: string[] };
  stack?: { label: 'Built with' | 'Disciplines'; items: string[] };
  link?: { href: string; label: string };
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
      summary: 'An AI-powered financial agent built to answer a deceptively simple question: “Can I afford this?”',
      body: 'Instead of looking only at the current account balance, it considers recurring expenses, upcoming payments, essential spending, confirmed income, payment options and the user’s financial safety margin before making a recommendation.',
      list: { label: 'What I explored', items: ['Financial reasoning', 'AI decision-making', 'Context-aware recommendations', 'User-specific affordability analysis'] },
      stack: { label: 'Disciplines', items: ['LLM applications', 'AI agents'] },
      note: 'Private — case study, no public link yet',
    },
    {
      id: 'voice',
      title: 'Voice-enabled RAG',
      kicker: 'Ask it anything, out loud.',
      category: 'AI / Voice',
      domain: 'Voice · RAG · AI',
      year: '2026',
      summary: 'A retrieval-augmented generation system you can question by speaking — connecting speech, retrieval and generation into a more natural way to search a knowledge base.',
      body: 'It takes text and voice queries in English, Hindi, Tamil, Telugu and Malayalam. Retrieval is hybrid — Qdrant vector search and a BM25 index, fused with reciprocal-rank fusion and reranked by a cross-encoder — and guardrails check relevance before generation and validate citations after it, so answers stay grounded in their sources.',
      flow: { label: 'Core flow', steps: ['Voice', 'Transcribe', 'Retrieve', 'Generate'] },
      stack: { label: 'Built with', items: ['Python', 'FastAPI', 'Qdrant', 'BM25', 'Sentence-Transformers', 'Gemini', 'Sarvam AI speech', 'Docker'] },
      link: { href: 'https://github.com/Spyro007-06/Voice-enabled-RAG', label: 'Source on GitHub' },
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
      flow: { label: 'Core experience', steps: ['Upload', 'Customize', 'Preview', 'Share'] },
      list: { label: 'What it includes', items: ['PFP frame', 'Builder ID', 'Template selection', 'Dynamic photo', 'Name + role', 'Builder title', 'QR code', 'Live preview'] },
      stack: { label: 'Built with', items: ['Next.js', 'React', 'TypeScript', 'Vercel Blob'] },
      link: { href: 'https://github.com/Spyro007-06/HH_Goa_Task_1', label: 'Source on GitHub' },
    },
    {
      id: 'music',
      title: 'Personalized Music Platform',
      kicker: 'Music that learns your taste.',
      category: 'Web App',
      domain: 'Music · Personalisation · Product',
      year: '2026',
      summary: 'A Spotify-inspired music platform focused on personalisation rather than a large catalogue.',
      body: 'It aims to make recommendations feel increasingly relevant by learning from listening history and the preferences someone shares when they first join.',
      flow: { label: 'Personalisation loop', steps: ['Preferences', 'Listening history', 'Understanding', 'Recommendations'] },
      list: { label: 'In the interface', items: ['Made for you', 'Based on your listening', 'Recently played', 'Mood discovery', 'Personalized picks'] },
      stack: { label: 'Disciplines', items: ['Recommendation systems', 'Interactive UI', 'UI / UX'] },
      note: 'No public link',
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
      title: 'SIH Agri AI',
      kicker: 'Farmer support & advisory.',
      category: 'AI',
      summary: 'An AI project focused on supporting farmers with timely, practical advisory.',
      list: { label: 'Focus', items: ['Farmer support', 'Advisory', 'AI'] },
      note: 'No public link',
    },
  ] satisfies Project[],
};

export const projectTitle = Object.fromEntries(work.items.map((p) => [p.id, p.title])) as Record<ProjectId, string>;

export type Skill = { name: string; text: string; usedIn?: ProjectId[] };

export const expertise = {
  heading: 'What I work with',
  accent: 'and what it was for.',
  intro: 'Grouped by intent rather than by logo. Where a skill carried a project, the project is named — hover or focus a row to see it light up.',
  groups: [
    {
      name: 'Frontend',
      skills: [
        { name: 'HTML', text: 'Semantic, accessible markup.' },
        { name: 'CSS', text: 'Layout systems, animation, responsive design.' },
        { name: 'JavaScript', text: 'Interactive, dynamic client-side logic.' },
        { name: 'Responsive design', text: 'Interfaces that hold up across screen sizes.' },
        { name: 'Interactive UI', text: 'Hover, scroll and input-driven interaction.', usedIn: ['goa', 'music'] },
        { name: 'Animation', text: 'Motion that supports the interface, not just decorates it.' },
        { name: 'UI / UX', text: 'Designing interactions that feel considered.', usedIn: ['goa', 'music'] },
      ],
    },
    {
      name: 'AI systems',
      skills: [
        { name: 'LLM applications', text: 'Applying language models to real product problems.', usedIn: ['finance', 'voice'] },
        { name: 'RAG', text: 'Retrieval-augmented generation for grounded answers.', usedIn: ['voice'] },
        { name: 'AI agents', text: 'Systems that reason toward a decision, not just respond.', usedIn: ['finance'] },
        { name: 'Recommendation systems', text: 'Personalising results from behaviour and preference.', usedIn: ['music'] },
        { name: 'Voice AI', text: 'Speech as an interface, not just a novelty.', usedIn: ['voice'] },
        { name: 'Prompt engineering', text: 'Shaping model behaviour deliberately, not by accident.' },
      ],
    },
    {
      name: 'Development',
      skills: [
        { name: 'Git', text: 'Version control as part of the daily workflow.' },
        { name: 'GitHub', text: 'Shipping and tracking real project history.', usedIn: ['voice', 'goa'] },
        { name: 'REST APIs', text: 'Connecting the frontend to real data and services.' },
        { name: 'Frontend ↔ backend', text: 'Wiring the interface to the systems behind it.' },
        { name: 'Debugging', text: 'Finding root causes, not just symptoms.' },
        { name: 'Rapid prototyping', text: 'Getting an idea into a clickable state fast.' },
      ],
    },
    {
      name: 'Workflow',
      skills: [
        { name: 'VS Code', text: 'Daily driver.' },
        { name: 'AI coding tools', text: 'Used deliberately, not as a crutch.' },
        { name: 'Vibe coding', text: 'Fast, exploratory building when an idea needs to exist quickly.' },
      ],
    },
  ] satisfies { name: string; skills: Skill[] }[],
  toolsLabel: 'Daily toolkit',
  tools: [
    { name: 'React', role: 'UI library', path: bi.react.path },
    { name: 'TypeScript', role: 'Type safety', path: bi.typescript.path },
    { name: 'JavaScript', role: 'Interactivity', path: bi.javascript.path },
    { name: 'Tailwind CSS', role: 'Styling', path: bi.tailwindcss.path },
    { name: 'shadcn/ui', role: 'Components', path: bi.shadcnui.path },
    // Official mark from motion.dev (Simple Icons has no Motion icon).
    {
      name: 'Motion for React',
      role: 'Animation',
      viewBox: '0 -7.7 25.4 24.4',
      path: 'M 9.587 0 L 4.57 9 L 0 9 L 3.917 1.972 C 4.524 0.883 6.039 0 7.301 0 Z M 20.794 2.25 C 20.794 1.007 21.817 0 23.079 0 C 24.341 0 25.364 1.007 25.364 2.25 C 25.364 3.493 24.341 4.5 23.079 4.5 C 21.817 4.5 20.794 3.493 20.794 2.25 Z M 10.443 0 L 15.013 0 L 9.997 9 L 5.427 9 Z M 15.841 0 L 20.411 0 L 16.494 7.028 C 15.887 8.117 14.372 9 13.11 9 L 10.825 9 Z',
    },
    { name: 'Git', role: 'Version control', path: bi.git.path },
    { name: 'Vite', role: 'Build tool', path: bi.vite.path },
  ],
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
      text: 'Second-year engineering student — learning the fundamentals underneath the interfaces, while building AI-powered applications and web experiences alongside.',
    },
    {
      mark: '2026',
      when: '2026 — Present',
      kind: 'Experience',
      title: 'Frontend Developer',
      org: 'AHAL AI',
      text: 'Working on frontend experiences for an AI-powered platform focused on understanding projects, codebases, documentation and technical context.',
      tags: ['Frontend development', 'AI product interfaces', 'Interactive experiences', 'Product thinking'],
    },
    {
      mark: '2026',
      when: '2026',
      kind: 'Projects',
      title: 'Four builds, four kinds of problem',
      org: 'AI Financial Agent · Voice-enabled RAG · HH Goa 2026 · Personalized Music Platform',
      text: 'Some explore AI reasoning, some explore interaction, some explore personalisation — each one an experiment in turning an idea into something usable.',
    },
    {
      mark: 'Cert.',
      when: 'Certification',
      kind: 'Certification',
      title: 'Microsoft Excel — Productivity & Data Analysis',
      org: 'Verified',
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
