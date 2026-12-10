# TOLERANCE: a portfolio shot like a product film

* **Author:** Spyro007-06
* **Date:** 2026-12-06

## Overview

This is the portfolio of Tharun B.L, who describes himself as "Frontend Developer × AI Builder". He is a second-year Artificial Intelligence and Data Science student at Sri Shakthi Institute of Engineering and Technology and a Frontend Developer at AHAL AI, based in Coimbatore. His stated line is *"Understand the problem. Then make it simple."* Source for all content: `D:\Project\portfolio\About-Tharun-BL.docx`. The site is built as one continuous product film, and the "product" is his work. The visual language comes from automotive and luxury product commercials: a dark studio, a single moving strip light, macro close-ups, exploded technical views and spec callouts. Scrolling moves one camera through one studio without hard section cuts. Film crews call this an unbroken single shot a "oner".

**Tolerance** is the internal codename. In machining, tolerance is how far a part may differ from its drawing. The public site title is his name, because recruiters search for and remember names.

The real content gives the codename a meaning beyond style. Almost every project he has built has a **tolerance gate**, a point where the system checks whether it is sure enough to act:

* Bhoomi advises at confidence ≥ 0.70, asks one question between 0.45 and 0.70, and sends the case to an expert below 0.45.
* The Voice RAG pre-guard declines weak matches without calling the model, and a post-guard checks the citations.
* The Financial Agent's model cannot call a plan safe itself. It must pass `check_plan_safety`, a 90-day simulation.

The story of the film is therefore: *"I build systems that know their tolerance: when to answer, when to ask, and when to decline."* The end credits say this in one line, and the live readout uses the same idea as a "tolerance band" around the frame-time target (see Analysis, Contradiction 2).

Target visitors are technical recruiters, hiring managers at design-led companies, creative studios and freelance clients. Success means a visitor contacts him.

The brief rests on one decision taken during review: **the static editorial page is the base layer, and the film is an upgrade on top of it.** All text, project data and contact options exist first as indexable HTML. On capable desktops, the WebGL film loads behind that page and takes over. Every later section follows from this decision.

### What sets it apart

1. **The studio light is the main animation.** A strip light sweeps across surfaces the way it does across a car body in a commercial. Light reveals each piece of content, so motion means "being inspected". It is not decoration.
2. **The site is its own spec sheet.** An optional readout shows measured numbers against stated budgets. When frame time leaves its tolerance band, the site lowers its own quality level and says so in the readout.
3. **Director's commentary (v2).** One toggle shows the film as "how it's made": wireframes, the scroll timeline as a labelled scrub bar, and short technique notes. It is built from data that already exists (timeline labels, one material override, notes in the content file), so it is not a second film.

### The film, act by act

All ranges are fractions of the film's total scroll length. The total length is set in the act manifest (see Key Decisions). Act 3's range grows or shrinks with the number of projects. The numbers below assume 4 projects.

| Act | Scroll range | What the visitor sees | What it proves | Release |
| :-- | :-- | :-- | :-- | :-- |
| 0. Warm-up | Before scrolling | The page is readable from the first paint: an HTML/CSS poster of the cold open with name, role line, work index and contact. The studio lights come up as the cold-open assets (name mesh, one light, small environment map) actually load, then the poster crossfades to the live canvas. | Honest loading; nobody waits | v1.1 |
| 1. Cold open | 0–10% | Darkness. A strip light sweeps across "THARUN B.L" in brushed metal, then *"Understand the problem. Then make it simple."* and one line naming the role and offer: *"Frontend Developer × AI Builder · Coimbatore · Available for opportunities."* The project slabs are already visible, unlit, at the back of the studio. A title block in the corner (as on a technical drawing) lists the projects, Contact and "Skip the film". It stays on screen for the whole film. | First impression; the work is one click away | v1.1 |
| 2. Exploded view | 10–22% | The name object separates into an exploded technical drawing. Each part is labelled with a skill in plain words (for example "React Three Fiber (3D in React)", "Accessibility", "Performance") and one line of evidence. In v1.1, the skills are spec-sheet HTML callouts revealed by the light, and the mesh does not separate. | Replaces the logo-grid skills section | v1.1 (callouts), v2 (mesh separation) |
| 3. Proving ground | 22–75% | Each project is a "test run", shown as an **exploded pipeline**: its stages (taken from the document, for example Speak → Retrieve → Rerank → Pre-guard → Generate → Verify) are laid out as machined parts on a rail. The strip light travels the rail stage by stage as the visitor scrolls, and it stops at the project's tolerance gate, where the threshold appears as a spec callout. No recordings exist today, so the pipelines are drawn from data in the content file and need no video. Projects with a real interface (AHAL AI, Musify, HH Goa 2026) also end on a slab showing the UI. This starts as stills and becomes a short loop once recorded (see G0). Only the slab in view plays video. Spec callouts show problem, role, stack, key numbers, and links to code or the live app. Each project has its own URL (`#work/<slug>`). | The work itself, and how he thinks | v1.1 |
| 4. Macro | 75–85% | The camera pushes into a detail until the pixel grid and the live frame-timing graph (with its tolerance band) appear. This is where the readout is introduced. | Attention to detail, performance discipline | v2; cut if v1.1 cannot hold its budgets |
| 5. End credits | 85–100% | About text styled as film credits ("Directed and engineered by Tharun B.L"), one line explaining "Tolerance", then a final title card: email with a copy button, resume, LinkedIn, GitHub, location and availability. | The call to action | v1.1 |

### Art direction

* **Palette:** warm graphite, bone white and one signal color, signal orange as on a test vehicle. No purple gradients and no spread of accent colors.
* **Type:** a tight grotesk for titles and a monospace for spec callouts, the title block and the readout, so the "engineering drawing" voice stays consistent. Both need web licences that allow self-hosting.
* **Motion grammar:** slow camera dollies, light sweeps and the exploded-view separation. Text never flies in. HTML text is "lit" by a CSS `mask-image` gradient driven by the same progress value as the WebGL light, or it sits still while the camera moves past. This keeps it readable. Jumps from the title block are fast dollies, and they become instant cuts under reduced motion.
* **Banned:** floating shapes, fade-up-on-scroll, particles used as filler, purple gradients. This is the only copy of the list; Non-Goals refers here.

## Analysis

### Inventive contradictions

1. **Cinematic immersion vs. fast access to the work.** The longer the story, the fewer recruiters reach Act 3 (originally at 25–70%) or the contact card (85–100%). All seven lenses raised this.
2. **Visual richness vs. an honest performance readout.** The more the scene renders, the more likely the readout shows the site missing its own claim.
3. **One unbroken shot vs. editability.** In a single master timeline, retiming one act shifts every later act.
4. **Product-film polish vs. unconfirmed projects.** A luxury frame makes weak or tutorial-level work look worse, and the 3–5 strong projects are not yet confirmed.
5. **Three tiers vs. one solo developer.** Desktop film, phone film and static page can turn into three products to keep in sync.
6. **Honest loading vs. a fast first screen.** The scripts alone (three.js, R3F, drei, GSAP, Lenis) are an estimated 250–300 KB gzipped before any model, environment map, video or font loads. If the first image waits for those assets, the first 5 seconds become a loading screen.
7. **"Text revealed by light" vs. "text stays in HTML".** WebGL lights cannot light DOM text.

### Suggested patterns

* **Contradiction 1. Inversion and segmentation:** the film is the navigation. The persistent title block lists every project from the first frame, and a click sends the camera on a fast dolly to that slab. Each act has an anchor pose and a URL hash, so a recruiter can forward one project and the Back button works. The static page is the base layer and the canonical, pre-rendered HTML, with social preview tags, so search engines and link previews see real content.
* **Contradiction 2. Turn the harm into evidence:** the readout shows p95 frame time (the time 95% of frames come in under) against a target with a tolerance band, not a jumpy fps figure. When the band is exceeded, drei's `PerformanceMonitor` and `AdaptiveDpr` step quality down. The readout then says something like "tolerance exceeded: baked lighting engaged". The step-down and step-up thresholds sit apart so the quality level does not flip back and forth. The readout is off by default and labelled in plain words ("Show performance stats").
* **Contradiction 3. Intermediary:** one act manifest lists each act's weight. The master timeline turns weights into ranges, and each child timeline works only on its own 0–1 progress with named labels. A single camera rig follows a spline through fixed handoff poses at act boundaries, and acts never move the camera directly. The HTML layer reads the same progress value, with no separate per-element ScrollTriggers, so text and 3D cannot drift apart.
* **Contradiction 4. Self-adjusting frame plus a hard gate:** spec callouts are generated from the content file. Act 3's length comes from the project count. A project without a measured result is not given a full turntable. If fewer than 3 projects pass the content gate, the concept is reworked before any 3D work.
* **Contradiction 5. Segment by capability, not by codebase:** one scene graph with quality flags, one content file, one act manifest. The static tier is the same HTML with the canvas off. Its stills are captured by a Playwright script at each act's anchor pose, so they are regenerated instead of hand-made.
* **Contradiction 6. Prior action:** the first paint is the HTML/CSS poster. The cold open needs only the name mesh, one light and a small environment map. Each later act is its own code chunk and asset group, loaded during the act before it. Shaders compile while the page is idle, and poster frames stand in for any recording not yet loaded.
* **Contradiction 7. Split by role:** the hero name is geometry (drei `Text3D` or a glTF), backed by a visually hidden `<h1>`. Every other piece of text is HTML, "lit" by a CSS mask synced to the light's position.

### Secondary trade-offs

* Jump navigation needs a camera path for each target, URL-to-scroll syncing, and a reduced-motion fallback. Fast dollies can cause motion sickness.
* Visible quality step-downs mid-scroll are honest but less polished. The readout is only as believable as its measurements (see Goals).
* Handoff poses limit camera freedom between acts.
* The Playwright still-capture step adds build time, and the stills go stale if the step is skipped.
* Keyboard focus on an off-camera callout must scroll the camera to it. This is extra work that comes with HTML over a moving canvas.
* Only one video texture decodes at a time. Video is most of the site's bandwidth, so clips are capped.
* drei `<Html>` runs a CSS transform every frame. It is kept for the few callouts that must follow a slab, and the rest are fixed-position HTML.

### Ideal Final Result

One scene graph, one content file and one act manifest produce the static page, the desktop film, deep links, the commentary view and the static stills. A recruiter reaches any project or the contact card in one action from the first frame. The site measures its own performance in front of the visitor and corrects itself when it leaves tolerance, so the engineering claim is shown rather than written.

## Goals vs. Non-Goals

**In-scope goals**

* **Fast path:** within 10 seconds of arrival, a visitor can see the name, role, project list and contact options without scrolling.
* **Contact:** email with a copy button, resume, LinkedIn and GitHub, reachable from every act and every tier. A plain `mailto:` link works without JavaScript.
* **One content source:** every project is written once in the content file and is identical across tiers. The file is validated at build time (zod or JSON Schema).
* **Accessibility:** all copy is real HTML. Reading order matches act order. Keyboard focus moves the camera to the focused item. Reduced motion goes to the static layout. axe checks pass on the static tier.
* **Budgets.** These are hard limits, each with a named method; the device and numbers are confirmed in the PRD.
  * First screen: LCP ≤ 2.5 s on Lighthouse mobile "Slow 4G".
  * Initial JS ≤ 170 KB gzipped, and ≤ 400 KB total on the first screen.
  * Each act is a separate chunk. Models are compressed with meshopt or Draco, and textures with KTX2, via `gltf-transform`.
  * Desktop film: p95 frame time ≤ 16.7 ms on a named laptop with integrated graphics. Measured with a scripted Playwright scroll plus frame traces.
  * Recordings: 720p, ≤ 1.5 MB, 8–12 s each, loaded when Act 3 is near.
  * Lighthouse CI runs on Netlify deploy previews.
* **Honest readout.** Each number has a named source:
  * Frame time: p95 from a rAF sampler, with `stats-gl` or `r3f-perf` for the graph. It does not claim GPU time, because the GPU timer query is missing on Safari and most mobile browsers.
  * Draw calls: `gl.info` with `autoReset = false` and one reset per frame, so postprocessing does not undercount.
  * JS size: the build-time gzip size from the Vite manifest, labelled "build". Live `transferSize` reads 0 for cached files, which would be shown as "cached".
  * Time to first frame: a custom `performance.mark` from the first rendered frame, because the canvas is not an LCP candidate.
* **Measured success:** privacy-friendly analytics (for example Plausible) with events for tier served, quality downgrades, acts reached, title-block jumps, contact clicks, WebGL context loss and JS errors.

**Out-of-scope non-goals**

* Body text, headings or callouts rendered inside WebGL. Only the hero name is geometry.
* A CMS. Content lives in a file in the repo.
* More than 5 projects in the film. Projects that fail G0 (currently the Placement Preparation Platform) are left out entirely.
* A WebGL film on phones in v1 (see Alternatives). Phones get the 2D film tier (Decision 8), not the bare static page.
* Supporting browsers without WebGL2 beyond the static fallback.
* Anything on the Art direction "Banned" list.
* A live GPU-time figure in the readout.

## Alternatives Weighed

| Alternative | Verdict | Reason |
| :-- | :-- | :-- |
| Film first, with "Skip the film" as the fallback (the original draft) | Rejected | It gates the work and contact behind loading and scrolling. The static base layer gives the same film and also protects the recruiter path, SEO and rollback. |
| Sectioned scroll site with WebGL accents | Rejected as the concept, kept as a fallback | Easier to maintain, but it loses the single-shot idea that serves the owner's first two priorities. The act manifest takes away most of the maintenance gap. |
| Pre-rendered video instead of real-time WebGL | Rejected | Lighter and predictable, but it cannot show a live readout or a commentary view, and it undercuts the technical showcase. |
| Static editorial site only | Rejected as the final product, adopted as milestone M1 | On its own it covers "visitor contacts him", but it does not meet the top owner priority. It ships first as a complete portfolio. |
| Separate phone WebGL tier with baked lighting in v1 | Deferred | It is a third render path for one developer. Phones get the 2D SVG film (Decision 8), which reuses the static page's pipeline SVGs. WebGL on phones comes back as quality flags on the same scene graph only if analytics show phone traffic from the target audience. |
| Static page only on phones | Rejected by owner | The owner wants phones to feel designed too. Replaced by the 2D film tier. |
| One global master timeline with absolute durations | Rejected | Retiming one act shifts every later act. Replaced by the weighted act manifest with normalized child timelines. |
| drei `ScrollControls` as the scroll owner | Rejected | It creates its own scroll container, which conflicts with Lenis and with native page scroll for the HTML layer. |
| Theatre.js for camera authoring | Optional | `@theatre/core` (Apache-2.0) may be shipped. `@theatre/studio` is AGPL-3.0 and must stay out of the production bundle. Check the current release state before adopting it. |
| Vanilla three.js instead of R3F | Rejected | R3F and drei already provide `PerformanceMonitor`, `AdaptiveDpr`, `useGLTF`, `useKTX2` and `Text3D`, which this concept needs. |
| Netlify Forms contact form | Optional | It needs a hidden static `<form netlify>` in `index.html` for the build bot, a `form-name` field and a honeypot, and the free tier caps submissions. The mailto link and copy button always stay. |

## Key Decisions & Staging for Next Steps

### Decisions

1. **Static base layer, film as the upgrade.** The pre-rendered editorial page is canonical. The film loads behind it on desktops whose capability passes the checks.
2. **Stack:** React + Vite, React Three Fiber + drei, GSAP ScrollTrigger, Lenis, Netlify.
3. **One clock:** GSAP's ticker drives `lenis.raf` and R3F's `advance()`, with R3F set to `frameloop="never"`. Lenis calls `ScrollTrigger.update` on scroll, and `gsap.ticker.lagSmoothing(0)` is set. There is one scroll owner and no second listener.
4. **Act manifest:** one config file holds act weights, labels and handoff poses. Child timelines are 0–1 with named labels. Deep links, the title block, the scrub bar and the Playwright still-capture all read those labels.
5. **Content:** one JSON file (MDX only if long case studies are added later), with a versioned, build-validated schema.
6. **Tier selection:** `prefers-reduced-motion`, no WebGL2, or the stored "Skip the film" choice (kept in localStorage, and forceable with `?film=off`) leads to the static page. On desktop, `detect-gpu` together with `deviceMemory` and `hardwareConcurrency` sets the starting quality level, and `PerformanceMonitor` lowers it at runtime. On `webglcontextlost`, the site falls back to the static page and logs the event.
7. **Rollback:** Netlify atomic deploys, plus an environment flag that forces the static tier without code changes.
8. **Phones get a 2D film, not just the static page** (owner asked for a strong phone experience). The project pipelines are drawn as inline SVG from the content file, because the static page needs them anyway. On phones, the same act manifest drives them with GSAP scrub:
   * The light becomes a CSS gradient sweep travelling along the SVG rail.
   * Text is revealed by the same CSS mask as on desktop.
   * The cold-open name is a large typographic lockup lit by the sweep.

   No WebGL and no video autoplay, so it stays within the phone budget. It shares the act manifest and content file, so it adds no third source of truth. Only reduced-motion users get the fully static page.

### Staging

| Gate / milestone | Content | Exit criterion |
| :-- | :-- | :-- |
| **G0. Content gate (blocks all 3D work)**: passed with 5 projects; see audit below | List of projects. For each: pipeline stages, recording where a UI exists (codec, length, resolution, poster frame), role, stack, one concrete spec number (outcome number where it exists), live and code URLs. Plus skill evidence lines, resume, fonts with licences, and the contact method. | At least 3 projects pass. If not, rework the concept before continuing. |
| **G1. Asset and video spike** | Decide who makes the name mesh, slabs, turntable and environment (Blender, procedural or bought), and the triangle and texture budget. Prototype one slab playing one video texture plus the strip light. | p95 ≤ 16.7 ms on the reference laptop. The prototype's bundle stays within budget. |
| **M1. Static portfolio** | Editorial page with real content, deep links, contact, analytics, Lighthouse CI, axe checks. | Deployed, and it is a complete portfolio on its own. |
| **M2. Film skeleton** | Canvas, one clock, act manifest, camera rig with placeholder geometry, title-block jumps, tier selection, context-loss fallback. | Playwright smoke tests pass for each tier, forced by query param. |
| **M3. Acts 0, 1, 2 (callouts), 3, 5** | Final assets, CSS-mask text lighting, video playback rules, keyboard focus-to-camera. | Every budget passes, and content matches across tiers. This is release v1.1. |
| **M4. v2 candidates** | Act 4 with the readout and tolerance band, exploded mesh separation in Act 2, director's commentary, phone quality flags. | Each one ships only if M3 still meets every budget with it switched on. |

### G0 content audit (run 2026-12-06 against About-Tharun-BL.docx)

The gate as written asked for a screen recording and a **measured result** per project. No project in the document has an outcome metric (users, accuracy, hackathon placing). Every project does have precise **spec numbers** (thresholds, languages, cadence), which suit spec callouts. The gate is therefore revised: each project needs one concrete spec number now, and an outcome number where one exists.

Owner answers (2026-12-06): no screen recordings, no live links for HH Goa or Voice RAG, no Musify demo login, and no outcome numbers. AHAL AI was added: he did the UI/UX design and the entire frontend.

| Project | Public link | Visual material for the film | Spec numbers available | Verdict |
| :-- | :-- | :-- | :-- | :-- |
| **AHAL AI** (current role) | Unknown | His own UI/UX and frontend for an AI platform that explains projects, codebases and docs | None yet | **Pass, and it leads Act 3**: the only project where both design and frontend are entirely his. Depends on what he is allowed to show (open question). |
| Voice-enabled RAG | Code | 6-stage pipeline; streamed answer UI (recording needed) | 5 languages, RRF k = 60, 384-dim embeddings | Pass |
| AI Financial Agent (HackerRank Orchestrate) | Code | 5-stage pipeline; no UI | 90-day simulation, 6-step tie-break | Pass as a pipeline-only project |
| Musify | Live app + code | Real UI (sign-in wall; needs a demo account or recording) | Rating −1…1, top 60 per listener every 6 h | Pass, with the sign-in wall fixed |
| HH Goa 2026 | Code | Strongest visual: frames, ID cards, 6 templates | 6 templates, 5-step flow | Pass; best candidate for the opening project |
| Bhoomi (Smart India Hackathon, SIH26131) | Private team repo | 5-stage decision flow; Flutter app (his part) | 4 crops, 26 conditions, gates at 0.70 / 0.45 | Pass, labelled with his role ("built the Flutter farmer app in a six-person team") |
| Placement Preparation Platform | None | None | None | **Fail**: leave out |

Result: **6 projects pass**, so the concept continues. The film holds 5, so the order for Act 3 is AHAL AI → HH Goa 2026 → Musify → Voice RAG → Financial Agent. The interface-heavy work comes first, then the tolerance story builds. It closes on `check_plan_safety`, a gate he built alone. Bhoomi moves to an "Also built" list on the title block and static page, labelled with his role. Its confidence gate was team work, so the film does not present it as his.

**Recordings: the cheapest fix in the brief.** Musify is live, and HH Goa and Voice RAG run locally. Three 8–12 s clips at 720p (OBS or the Windows Snipping Tool) are about an hour of work, and they turn three slabs from stills into working software. This is a G0 task, not a nice-to-have.

**Positioning: decided by evidence, since the owner had no preference.** None of the projects shows GSAP, Three.js or WebGL work. The portfolio site itself is the only creative-development evidence. Calling him a "creative developer" in the copy would promise work the project list does not show. The site's line is **"Frontend Developer × AI Builder: I design and build the interfaces where AI meets the person using it."**

* AHAL AI backs the frontend and design claim.
* The AI projects back the "builder" claim.
* The film itself backs the creative-engineering claim.

What a recruiter should remember: *"the frontend developer who builds AI products, and whose portfolio was itself a technical showcase."*

**Old site.** `https://tharunblportfolio.netlify.app` stays live until M1. M1 deploys to the same Netlify site so the URL keeps working, and Netlify's atomic deploys allow a one-click rollback to the old version. Before M1, list the old site's paths and add `_redirects` for any that change.

**Reference devices.** The owner's laptop has two GPUs: Intel Iris Xe (integrated) and an NVIDIA RTX 4050. **The film's budget is measured on the Iris Xe**, which is what most recruiters' laptops have. Force it by setting the browser to "Power saving" in Windows Graphics settings. The RTX 4050 is not a reference device. A mid-range Android phone is still to be named. Until then, phone checks use Lighthouse mobile with 4× CPU throttling.

### Open questions for the owner

Answered on 2026-12-06 (see audit above). Still open:

* **AHAL AI:** what may be shown publicly (screenshots, product name, a live URL), and is any of it under NDA? If nothing can be shown, the slab uses a redesigned mock labelled "concept recreation", or AHAL AI moves to the credits.
* **Recordings:** will he record Musify, HH Goa 2026 and Voice RAG before M3? Without them, those slabs stay as stills.
* **Phone:** which mid-range Android phone can be used for checks before v1.1 ships?
