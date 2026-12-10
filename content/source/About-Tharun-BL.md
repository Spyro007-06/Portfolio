Tharun B.L
Frontend Developer × AI Builder
Location: Coimbatore, India
Status: Available for opportunities
Email: b.l.tharun1465@gmail.com
GitHub: https://github.com/Spyro007-06
LinkedIn: https://www.linkedin.com/in/tharun-b-l-143655398/
Introduction
A frontend developer and Artificial Intelligence and Data Science student, building modern digital experiences where frontend engineering, AI and product design meet.
Based: Coimbatore, India
Now: Frontend Developer, AHAL AI
Focus: Frontend engineering × AI products
About me
Understand the problem. Then make it simple.
Second year into an Artificial Intelligence and Data Science degree, and a Frontend Developer at AHAL AI — I work where the model meets the person using it.
I like taking complicated ideas and turning them into interfaces that feel simple, fast and intuitive. The problems I enjoy most have a real person on the other end: deciding whether a purchase is safe, getting an answer by asking out loud, music that learns what you like.
I’m drawn to AI-powered products, developer tools and interfaces that adapt to the people using them.
Principles
Start with the problem: Understand the problem before deciding what technology to use.
Make complex things simple: Good products hide complexity instead of making users deal with it.
Build, test, iterate: Turn ideas into working products, then improve them through iteration.
AI is a tool, not the product: Use AI where it creates real value — not simply because it can be added.
What I build
AI-powered applications
Modern web interfaces
Recommendation systems
Voice-enabled applications
Developer tools
Experimental product ideas
What I'm exploring
AI agents
RAG systems
AI product design
Frontend interactions
Intelligent user experiences
Selected work
I don’t build projects just to fill a GitHub profile. Each one is an experiment in a different kind of problem — AI reasoning, interaction, personalisation, or turning an idea into something usable. The common thread is simple: build something real.
AI Financial Agent
Buy or wait? · AI Agent · 2026
An AI-powered financial agent built to answer a deceptively simple question: “Can I afford this?” Built for the September edition of HackerRank Orchestrate.
Instead of looking only at the current account balance, it considers recurring expenses, upcoming payments, essential spending, confirmed income, payment options and the user’s financial safety margin before making a recommendation.
Problem: A balance on its own can’t answer the question, and the records that can are messy: entries that contradict each other, amounts in different currencies, payments that only exist inside a screenshot. A wrong “yes” costs real money.
Approach: Deterministic core, agentic surface. Plain Python does everything that has to be exact — currency conversion, resolving conflicting records, a 90-day balance simulation and ranking the plans. A Gemini tool-use loop does what needs judgement: gathering evidence, reading ambiguous messages and images, and proposing candidate plans.
The model never declares a plan safe on its own: it has to call check_plan_safety, which runs the simulator.
Gemini native function calling with a JSON response schema — gemini-2.5-flash by default, escalating to gemini-2.5-pro only for low-confidence extractions.
Plans are ranked by a fixed six-step tie-break, and every answer is validated against the output schema.
Checkpoint and resume per row, with a separate evaluation script for full runs.
Architecture:
Evidence — Records, messages, images
Agent loop — Gemini reads, extracts, proposes plans
Safety check — check_plan_safety → 90-day simulator
Ranker — Six-step deterministic tie-break
Answer — Schema-validated recommendation
What I explored: Financial reasoning, AI decision-making, Context-aware recommendations, User-specific affordability analysis
Built with: Python, Gemini API, Function calling, JSON Schema
Source on GitHub: https://github.com/Spyro007-06/HackerRank-1
Voice-enabled RAG
Ask it anything, out loud. · AI / Voice · 2026
A retrieval-augmented generation system you can question by speaking — connecting speech, retrieval and generation into a more natural way to search a knowledge base.
Problem: Searching a knowledge base usually means typing, in English, and trusting whatever comes back. This one had to take spoken questions in five languages — English, Hindi, Tamil, Telugu and Malayalam — and say so when its sources don’t cover a question, instead of guessing.
Approach: Hybrid retrieval with a guard on each side of the model. Qdrant vector search and a BM25 index are fused with reciprocal-rank fusion and reranked by a multilingual cross-encoder. A relevance pre-guard declines weak matches without calling Gemini at all, and a post-guard checks that the answer’s citations hold.
Speech in and out through Sarvam AI: Saarika v2.5 transcribes, Bulbul v2 speaks the answer in voice mode.
multilingual-e5-small embeddings (384 dimensions); reciprocal-rank fusion with k = 60; mmarco-mMiniLMv2 cross-encoder.
Gemini 2.5 Flash answers stream token by token over server-sent events, each with expandable sources.
FastAPI service with a pytest suite, packaged with Docker.
Pipeline:
Speak — Five languages · Saarika v2.5
Retrieve — Qdrant + BM25, fused by RRF
Rerank — Multilingual cross-encoder
Pre-guard — Weak match: decline, no model call
Generate — Gemini 2.5 Flash, streamed
Verify · speak — Citation check · Bulbul v2
Built with: Python, FastAPI, Qdrant, BM25, Sentence-Transformers, Gemini, Sarvam AI speech, Docker
Source on GitHub: https://github.com/Spyro007-06/Voice-enabled-RAG
HH Goa 2026
Identity, built for the community. · Creative Tool · 2026
A photo-to-design web experience for creating personalised HH Goa 2026 profile frames and Builder ID cards.
Upload a photo, choose a design, enter identity details and instantly generate a personalised visual to share.
Problem: An on-brand profile frame or ID card normally takes a design tool and a template file — and phone photos often arrive as HEIC, which many web tools can’t read. This puts the whole job in one browser tab.
Approach: The work happens on the client. Photos are converted and compressed in the browser, the card is composed as live React, and html-to-image exports that same DOM — so what you preview is exactly what you download.
Six templates, each with a profile frame and a front and back Builder ID card.
A step-by-step flow — upload, format, profile frame, Builder ID, result — with state shared across steps in Zustand.
Forms validated with react-hook-form and Zod; each card carries a generated QR code.
A companion share route stores the image in Vercel Blob and gives it a page of its own.
Core experience: Upload → Customize → Preview → Share
What it includes: PFP frame, Builder ID, Template selection, Dynamic photo, Name + role, Builder title, QR code, Live preview
Built with: Next.js, React, TypeScript, Zustand, Zod, html-to-image, Vercel Blob
Source on GitHub: https://github.com/Spyro007-06/HH_Goa_Task_1
Musify
Music that learns your taste. · Full-stack web app · 2026
A full-stack music streaming app built around personalisation rather than a large catalogue: playlists, likes and listening history feed recommendations that sharpen the more someone listens.
Problem: Rule-based recommendations treat two people with the same favourite genre as the same listener. Musify needed recommendations that learn from what each person actually does — and that still work for someone who signed up five minutes ago.
Approach: Listening behaviour becomes an implicit rating. Item-based collaborative filtering learns from listeners whose taste overlaps, a content-based score from genre and artist affinity covers new listeners, and the two are blended by how much history each person has.
Completions, replays, early skips, likes and dislikes fold into one rating per track, from −1 to 1.
Cosine-similarity item-based filtering — chosen because the catalogue is external, with no fixed item set to factorise ahead of time.
Scores are recomputed every six hours, or on demand, and each listener’s top 60 stored; requests read them cheaply and add real-time nudges for time of day and trending tracks.
An AI playlist generator: Gemini suggests songs for a written prompt, each is matched in the catalogue, and a rule-based parser fills any gaps.
Recommendation loop:
Listen — Plays, skips, replays, likes
Rate — One implicit score per track, −1…1
Learn — Collaborative + content-based, blended
Store — Top 60 per listener, every 6 h
Serve — Home and discovery, nudged live
In the interface: Made for you, Based on your listening, Recently played, Mood discovery, Personalized picks, AI playlists
Built with: Next.js, React, TypeScript, Tailwind CSS, TanStack Query, Zustand, Express, Prisma, PostgreSQL, Gemini
Open the live app: https://musify-adv.vercel.app
Source on GitHub: https://github.com/Spyro007-06/musify
Note: The live app asks you to sign in.
Placement Preparation Platform
Learn it, practise it, prove it. · Learning platform
A placement-preparation platform that brings learning, practice and assessment together in one place.
Structure: Learning → Practice → Assessment
Note: No public link
Bhoomi
Crop advice that knows when to ask. · AI · Smart India Hackathon
A crop-health assistant for Smart India Hackathon problem SIH26131, set by the Government of Maharashtra. A farmer sends a photo and a question in Marathi or Hindi, and gets advice grounded in sources — or one follow-up question, or an expert, when the system isn’t sure.
My role: A six-person team. I built the Flutter farmer app for Android.
Problem: Advice on a sick crop only helps if it is right: a wrong diagnosis can mean the wrong spray. Of the 26 diseases and pests Bhoomi covers across four crops, only 14 can be identified from a photo at all.
Approach: A confidence gate decides what happens next. At 0.70 or above, Bhoomi advises. Between 0.45 and 0.70 — or when two guesses are close — it asks one clarifying question. Below 0.45, the case goes to an agronomist.
Advice cites its sources and runs cultural → biological → chemical; a check of the farmer’s pesticide bottle can only veto a recommendation, never add one.
Weather-risk alerts from Open-Meteo, spread alerts and follow-ups, with expert review and a dashboard for officials.
FastAPI and PostgreSQL 16 with PostGIS and pgvector behind a PyTorch classifier, with Sarvam AI for Marathi and Hindi speech.
Decision flow:
Ask — Photo + Marathi or Hindi voice
Classify — PyTorch · 4 crops, 26 conditions
Gate — ≥ 0.70 · 0.45–0.70 · &lt; 0.45
Act — Advise, ask once, or escalate
Follow up — Weather and spread alerts
Built with: Flutter, FastAPI, PostgreSQL, PostGIS, pgvector, PyTorch, Sarvam AI, React
Note: Team repository is private — no public link
Skills
Frontend Engineering
HTML: Semantic, accessible markup.
CSS: Layout systems, responsive design and animation.
JavaScript: Interactive, dynamic client-side logic.
TypeScript: Typed components, state and data contracts.
React: Component-driven interfaces.
Next.js: App Router routing and multi-step flows.
Tailwind CSS: Utility-first styling.
shadcn/ui: Accessible component primitives.
Motion for React: Animation that supports the interface, not just decorates it.
UI / UX: Designing interactions that feel considered.
AI Engineering
LLM applications: Applying language models to real product problems.
AI agents: Tool-using systems that reason toward a decision, with deterministic checks around them.
RAG: Retrieval-augmented generation: hybrid search, reranking and cited answers.
Recommendation systems: Personalising results from behaviour and preference.
Voice AI: Speech as an interface, not a novelty.
Prompt engineering: Shaping model behaviour deliberately, not by accident.
Development and Systems
REST APIs: Wiring interfaces to the data and services behind them.
Python: AI pipelines and API services.
Flutter: Cross-platform mobile apps.
Git &amp; GitHub: Version control and real project history, every day.
Debugging: Finding root causes, not just symptoms.
Tools and Workflow
VS Code: Daily driver.
Vite: Fast builds and dev servers.
AI coding tools: Used deliberately, not as a crutch.
Rapid prototyping: Getting an idea into a working state fast, then making it real.
Journey
Still early, deliberately hands-on — learning the fundamentals underneath the interfaces while shipping the interfaces themselves.
Artificial Intelligence and Data Science (2025 — Present)
Sri Shakthi Institute of Engineering and Technology
In the second year of the degree, building AI-powered applications and web experiences alongside it.
Frontend Developer (2026 — Present)
AHAL AI
Working on frontend experiences for an AI-powered platform focused on understanding projects, codebases, documentation and technical context.
Focus: Frontend development, AI product interfaces, Interactive experiences, Product thinking
Hackathons and builds (2026)
Smart India Hackathon · HackerRank Orchestrate · HH Goa 2026
Bhoomi for Smart India Hackathon problem SIH26131, the AI Financial Agent for HackerRank Orchestrate’s September edition, and the HH Goa 2026 builds — alongside Musify, built end to end.
Microsoft Excel — Productivity &amp; Data Analysis (Certification)
Verified certificate
Full-stack developer (The next chapter)
Aspiring to build meaningful, scalable products — end to end.
Beyond code
I’m constantly exploring new tools, experimenting with AI, breaking things, rebuilding them, and looking for interesting problems worth solving.
Contact
Have an interesting idea, product, experiment or problem worth solving? I’m always interested in building and exploring something new.
Email: b.l.tharun1465@gmail.com
