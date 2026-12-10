# Tolerance: Tharun B.L portfolio

*   **Author and owner:** Spyro007-06 (Tharun B.L). "Author" and "owner" in this document are the same person.
*   **Status:** Proposed (revision 3, after two rounds of review)
*   **Date:** 2026-12-07

## Overview

A new portfolio site for Tharun B.L. It replaces [tharunblportfolio.netlify.app](https://tharunblportfolio.netlify.app) at the same address. He presents himself as **"Frontend Developer × AI Builder"**: a second-year AI and Data Science student at Sri Shakthi Institute of Engineering and Technology who does the UI/UX design and the full frontend at AHAL AI. All copy comes from his document `About-Tharun-BL.docx`. An M1 task commits a plain-text export of it as `content/source/About-Tharun-BL.md`. The brainstorm behind this design is in [concepts_brief.md](../../concepts_brief.md).

On a desktop with a fine pointer, a window at least 900 px wide and WebGL2, the site plays as one continuous product film. The visitor's scroll moves a single camera through a dark studio, and a moving strip light sweeps across each piece of content, in the style of automotive and Apple product films. Underneath the film is an ordinary HTML page with the same content. Phones get a 2D version of the film drawn in SVG. Visitors who ask for reduced motion get the plain page.

The organising idea is **tolerance**: how far a part may differ from its drawing before it fails inspection. Two of his projects contain a point where the system checks whether it is sure enough to act. The Financial Agent cannot call a plan safe until `check_plan_safety` runs a 90-day simulation. The Voice RAG system declines weak matches before calling the model. The film shows each project as a pipeline of machined parts with the light travelling along it. Where a project has such a check, the light holds on it. The site's one-line message is *"I build systems that know their tolerance: when to act, and when to decline."* "Tolerance" is an internal codename. The public title is his name.

### Release names

| Name | What ships |
| :-- | :-- |
| **M1** | The static page on the live site, with project clips and stills. A complete portfolio on its own. |
| **3D spike** | A throwaway branch, run right after M1. It decides whether the 3D film is feasible and how to build it. No spike code reaches `main`. |
| **M2** | The motion core and the 2D film, reachable only with `?film=2d`. Visitors still get M1. |
| **M3** | The 3D film, and automatic tier selection for every visitor. |
| **v2** | Extras under Future Improvements. |

Phases, files and exit checks are under Release Plan. Goal IDs (G1–G12) and decision IDs (D1–D7) restart in this document and do not match the brief's IDs.

## Problem Statement

**For the owner.** His project list reads as AI engineering, not frontend craft. Four of his six listed projects are AI systems (an agent, retrieval, recommendations, a crop-advice app), and the source document describes them mostly as backend pipelines. None yet has a screen recording or an outcome metric. His frontend role at AHAL AI has no write-up. A conventional portfolio, with a hero, a project-card grid and an About section, would present him as a Python/AI student. He is aiming for frontend roles at design-led companies and creative studios.

**His success priorities, in his order:** technical showcase, visual impact, credibility, career opportunities, recognition.

**For the visitor.** Two audiences:

*   Recruiters often browse on phones and decide quickly (an assumption, checked against analytics after M1). They need name, role, work and contact without effort.
*   Hiring managers and studio leads look longer and judge craft: motion quality, performance, accessibility, code.

A film-first portfolio makes visitors scroll a scripted sequence before any work appears, and in this stack the 3D code alone is about 250–300 KB gzipped (the brief's estimate). That serves the second audience and loses the first.

**Proposed solution, in one sentence:** a static page that every visitor gets first, with real clips and stills of his frontend work, and a film layered on top that turns each project's pipeline into the set (see Proposed Architecture).

## Goals

### Access

*   **G1. Work and contact in one action.** The first screen shows name, role line and contact without scrolling, on every tier and with JavaScript off. On desktop it also shows the project list. On phones the list is one tap away, behind "Work". Each project has its own URL (`/work/<slug>/`, a real pre-rendered path) that opens at that project. Back returns to the exact previous position.
*   **G2. Readable before any film code loads.** The first paint needs only HTML, CSS and a ~1 KB `boot.js`. LCP is ≤ 2.5 s on the mobile profile defined under Performance budgets. First-screen JavaScript is ≤ 30 KB gzipped, and first-screen transfer is ≤ 400 KB.
*   **G3. Contact always works.** The email is a plain `mailto:` link that works with JavaScript off, plus a copy button. Résumé, LinkedIn and GitHub links appear in the title block and the end credits on every tier.

### Craft

*   **G4. Desktop film holds 60 fps.** On the reference laptop (defined under Non-Functional Requirements), p95 `requestAnimationFrame` delta is ≤ 17.5 ms in a headed browser during a scripted scroll through every act. The 16.7 ms frame budget plus 0.8 ms allows for vsync jitter; the spike confirms or revises that margin. A manual release gate with recorded results.
*   **G5. Phone film holds 60 fps.** The 2D film meets the same p95 with Chrome's 4× CPU throttle until a reference phone is named (by M3's exit), then on that phone.
*   **G6. Motion only reveals, shows progress or navigates.** Text is never animated in by flying, fading up or sliding. Headings are revealed by the light. Body copy stays still and fully readable.

### Credibility

*   **G7. Accurate project presentation.** Each project shows the problem, his role, the stack and links that exist. Figures (a parameter, scale or count stated in the source, such as "90-day simulation") appear where the source has them. Team work is labelled with his part. The owner approves the final `site.json` before M1 ships.
*   **G8. Accessible on every tier.** All text is real HTML in reading order. `prefers-reduced-motion` serves the static page. axe reports no violations on the static, 2D and 3D tiers.
*   **G9. Shareable.** Every project URL has its own title, description and preview image for link previews. Search engines index the home page; project URLs declare it as canonical, because they serve the same page body.

### Operation

*   **G10. One source of truth.** Content is written once, in one file, and validated at build time. All three tiers render from it.
*   **G11. Measurable outcome.** Cookie-free analytics record the tier served, labels reached, contact clicks, tier drops and JavaScript errors. The success measure is contact clicks per unique visitor. It is directional, because a personal site sees few clicks: if it falls below the 4-week baseline after M1 for 4 weeks after M3, the owner reviews tier and label data before v2. M1's baseline has no tier or label data beyond "static".
*   **G12. Safe release.** M1 ships first as a complete portfolio. Netlify's deploy history rolls back in one click, including to the old portfolio. From M3, any visitor can turn the film off with "Skip the film"; `?film=off` works from M2.

## Non-Goals

*   **Text inside WebGL.** Only the hero name is geometry. The real `<h1>` stays in the DOM (transparent in the 3D tier).
*   **A CMS.** Content lives in a file in the repository.
*   **Client-side React for the page.** React renders the HTML at build time only (see D3).
*   **WebGL on phones**, and **3D without WebGL2**: both get the 2D film.
*   **Project media inside the 3D scene.** Clips and stills are HTML in each project's body copy on every tier.
*   **Calling him a "creative developer".** The copy uses his own title.
*   **Banned motion:** floating shapes, fade-up-on-scroll, filler particles. **Banned look:** purple gradients.

## Critical User Journeys (CUJs)

### CUJ 1: Recruiter on a phone, 30 seconds

*   **Given**: A recruiter opens the site from a LinkedIn link on a mid-range Android phone over 4G.
*   **When**: They look at the first screen, tap "Work", then tap a project.
*   **Then**: Name, role line, "Work" and "Contact" are readable within 2.5 s. The project's heading appears at once, and its body copy and clip start within two screen-heights of scrolling. "Contact" goes to the contact card, and the `mailto:` link opens their mail app.

### CUJ 2: Hiring manager on a desktop, full film

*   **Given**: A hiring manager opens the site on a laptop with integrated graphics, with motion allowed.
*   **When**: They scroll from the cold open through the end credits.
*   **Then**: The page is readable at first paint. The film takes over once its code loads. Every project plays as a pipeline scene within the frame budget, and the end credits show contact options.

### CUJ 3: Shared project link

*   **Given**: Someone receives `/work/voice-rag/` in a chat message.
*   **When**: They open it.
*   **Then**: The link preview shows the project's title, summary and image. The page opens at that project on whichever tier the device gets, and Back returns to the previous page.

### CUJ 4: Reduced motion or skipped film

*   **Given**: A visitor has `prefers-reduced-motion: reduce` set, or (from M3) clicks "Skip the film".
*   **When**: The page loads, or reloads after the click.
*   **Then**: They get the static page with the same content and no scroll-driven motion, at the same project. The skip choice persists and can be reversed with "Play the film".

### CUJ 5: WebGL fails mid-visit

*   **Given**: The 3D film is running and the GPU drops the WebGL context, or frame rate falls.
*   **When**: `webglcontextlost` fires, or the performance monitor declines.
*   **Then**: The page reloads into the 2D film at the exact same scroll position, and the drop is logged.

## Proposed Architecture

### Decisions

| # | Decision | Source |
| :-- | :-- | :-- |
| D1 | The static HTML page is the base layer. The films are upgrades on top of it. | Brief |
| D2 | React (components), GSAP + ScrollTrigger (one timeline engine for both films), Lenis (smooth scroll on the window, so native find-in-page and screen readers keep working), React Three Fiber (R3F) + drei (3D helpers). GoatCounter for analytics (free, cookie-free; Plausible is the paid alternative). Netlify, on the existing site. | Brief; owner |
| D3 | **Astro builds the pages; React runs at build time only.** Astro renders the React components to static HTML with no client directives, so no React reaches the browser for Layer 1. The few interactive parts are plain TypeScript. React loads in the browser only inside the 3D film chunk, on its own root. | Owner, after review |
| D4 | One content file feeds all tiers. The DOM is the only source of scroll geometry. | Brief; round 1 review |
| D5 | One clock: GSAP's ticker drives Lenis and R3F. | Brief |
| D6 | Three tiers: **static**, **2D film** (SVG; phones and browsers without usable WebGL2) and **3D film** (WebGL; desktops that pass the tier rule). A tier change after the first choice is a page reload. | Brief; round 1 review |
| D7 | Real clips and stills of his frontend work are part of M1's content. | Owner, after review |

Round-1 root causes (RC-n) are defined in [intermediate_zoom_out_report_round1.md](../../intermediate_zoom_out_report_round1.md).

### Layering

Each upper layer is optional; removing it leaves a working page.

```text
Layer 3  FILM CANVAS (3D tier only)
         one fixed <canvas> behind the HTML, pointer-events off, aria-hidden;
         R3F scene: studio, strip light, name, pipeline rails
Layer 2  MOTION (2D and 3D tiers)
         Lenis + one GSAP master timeline; drives the camera (3D)
         or the SVG sweep (2D), and the light on headings
Layer 1  STATIC PAGE (every visitor, pre-rendered HTML)
         title block, cold open, skills, one article per project
         (pipeline SVG, copy, clip or still), "Also built", credits
```

### Build and request flow

```text
 content/site.json ── validated in the layout's build-time code ──┐
                                                                  ▼
 astro build: "/" and "/work/<slug>/" → dist/**/index.html
              React components → HTML only
              <script> entry → hashed JS in dist/_astro/,
              film code → dynamic-import chunks
                                                                  ▼
 Netlify serves dist/ as static files

 Browser:
   1. boot.js (M2+, blocking, ~1 KB, in <head>) sets the tier class on <html>
   2. HTML paints in that tier's layout                  ← LCP
   3. entry script wires navigation, copy, analytics
   4. film tiers: import the motion core and the tier's film,
      which builds its timeline from the DOM and takes over
```

The tier is fixed before first paint and never changes during a visit; only a reload changes it.

### Content model

`content/site.json`, validated by a zod schema in the page layout's build-time code, so an invalid file fails `astro build`. The schema itself is written out in the Detailed Implementation Plan.

```text
Site {
  person:   { name, roleLine, tagline, location, availability,  // "Available for opportunities"
              now,                                           // "Frontend Developer, AHAL AI"
              email, links: { github, linkedin, resume } }
  skills:   { group, label, plainWords }[]   // plainWords: one-line plain description
  projects: Project[]                        // 1–5, in film order
  alsoBuilt:{ name, role, oneLine, link? }[]
  credits:  { lines: string[] }
}
Project {
  slug, title, kicker, year, context  // kicker: the one-line hook, e.g. "Buy or wait?"
  role, problem, approach, stack[]
  figures?: { value, label }[]        // 0–3, from the source
  pipeline: { id, label, detail }[]   // 3–7 stages
  gate?: { stage, label, rule }       // stage: 0-based index into pipeline
  media?: { still, clip?, alt }       // files in /media/; clip optional
  links: { code?, live?, note? }
  share: { ogTitle, ogDescription }   // og:image is always /og/<slug>.png
}
```

### Content audit

Checked against the source document. It fixes M1's content and the film order for M2 and M3.

| Order | Project | What it is | Gate | Figures | Media (M1 task) | Showable |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| 1 | HH Goa 2026 (`hh-goa-2026`) | Browser tool that turns a photo into a profile frame and Builder ID card | none | 6 templates; 5-step flow | clip of the flow | yes |
| 2 | Musify (`musify`) | Music streaming app with personalised recommendations | none | top 60 per listener; every 6 h; listen score from −1 to 1 | clip of home and discovery | yes |
| 3 | Voice RAG (`voice-rag`) | Spoken question answering over a knowledge base, five languages | Pre-guard: weak match → decline, no model call | 5 languages; RRF k = 60; 384-dim embeddings | still of a cited answer | yes |
| 4 | Financial Agent (`financial-agent`) | Agent that answers "Can I afford this?" | Safety check: `check_plan_safety` → 90-day simulation | 90-day simulation; six-step tie-break | still of a recommendation | yes |
| — | AHAL AI | His current frontend role | — | — | write-up and visuals, if permitted | "Also built" until a write-up and permission exist; then film project 1 |
| — | Bhoomi | Crop-advice app; team of six | team's gate (advise at ≥ 0.70 confidence, ask between 0.45 and 0.70, escalate below), not his | 26 conditions; 4 crops | — | "Also built": he built the Flutter app |
| — | Placement Preparation Platform | Learning and practice platform | — | — | — | left out: the source has one line and no link |

Only the two gated projects hold the light on a gate. The order runs from the most frontend-led project to the two gated ones, so the film builds to the tolerance idea.

### Labels

A **label** names a place on the page. Every label is one element with `data-label`:

| Label | Element |
| :-- | :-- |
| `cold` | cold-open section |
| `skills` | skills section |
| `work:<slug>` | each project `<article>` |
| `also-built` | "Also built" section |
| `contact` | contact card |

Title-block links, project routes, `act_reached` and reload restore all use these labels. `routeToLabel` maps `/` → `cold` and `/work/<slug>/` → `work:<slug>`. The `cold`, `skills` and `work:*` elements are also **sweep targets**: each has an `.act-pin` wrapper and its own `--light-x`.

### Scroll geometry and place

This is the single model for position, used by every tier and feature.

1.  **Document position** of an element is `docTop(el) = el.getBoundingClientRect().top + window.scrollY`. It is measured only on label elements and `.act-pin` wrappers, never on sticky elements or their children.
2.  **Act length is CSS.** In the film tiers, each sweep target's `.act-pin` has `min-height: var(--act-len)` and contains a `.stage` (heading and pipeline SVG) with `position: sticky; top: 0`. Body copy and media follow the `.act-pin` in normal flow. In the static tier, `.act-pin` has its content height and nothing is sticky. `--act-len` uses `svh`, which does not change when a mobile URL bar shows or hides, and has a shorter value on phones (see Starting values). No GSAP pins.
3.  **Sweep range** of a target is `[docTop(pin), docTop(pin) + pin.offsetHeight − stage.offsetHeight]`: the span during which its stage is stuck. If the range is zero or negative (a stage taller than its pin, or the cold open), the target is lit at once, except the cold open, which plays a short timed sweep when the film starts.
4.  **The master timeline is measured in pixels.** One ScrollTrigger with `scrub` maps scroll position to timeline time one to one, and each target's sweep is placed at its range. The timeline rebuilds when the viewport **width** changes (debounced) and after `document.fonts.ready`.
5.  **Saving place.** Before each `pushState`, and before each tier reload, the current history entry gets `replaceState({ label, scrollY })`, where `label` is the last label whose element top is above the viewport's middle. `history.scrollRestoration` is `"manual"`.
6.  **Restoring place.** On Back/Forward, and after a tier reload, restore `state.scrollY` when the layout is the same (2D ↔ 3D, or same tier). Otherwise (to or from static) jump to `state.label`. A fresh visit to `/work/<slug>/` jumps to the label, and jumps again after `document.fonts.ready` if the visitor has not scrolled since.

### Navigation

Plain TypeScript in the entry script; works without Lenis or GSAP.

*   **Title-block links** are real links (`/work/<slug>/`, `/#also-built`, `/#contact`). With JavaScript, a click saves place, pushes the new URL for project paths, scrolls to the label, moves focus to the target heading (`tabindex="-1"`, `preventScroll: true`), and counts a pageview.
*   **Scrolling to a label** is an instant jump by default. A film registers a smooth replacement once it mounts (Lenis `scrollTo` with a 1.2 s duration and a `-64` px offset matching the title block).
*   **Keyboard focus** is left to the browser's own scroll-into-view. There is no focus-driven jump.
*   **Project routes** start with a "Jump to <project>" link to `#<slug>`, visible with or without JavaScript.
*   **URLs** end in `/`. `routeToLabel` accepts paths with or without the trailing slash. Canonical and Open Graph URLs are absolute, built from `SITE_ORIGIN = "https://tharunblportfolio.netlify.app"`.

### Tier selection (M2+)

`public/boot.js` runs in `<head>` before first paint and sets a class on `<html>`:

```text
?film=off|2d|3d                                  → that tier
localStorage.skipFilm  OR  prefers-reduced-motion
OR  sessionStorage.tierCap = "static"            → static
AUTO_TIER is false (M2)                          → static
coarse pointer  OR  width < 900 px
OR  sessionStorage.tierCap = "2d"                → 2d
otherwise                                        → 3d
```

*   Storage reads are wrapped in `try/catch`; on error they count as unset. Unknown `?film` values are ignored.
*   For `3d`, the entry then creates a WebGL2 context with `failIfMajorPerformanceCaveat: true`. If that fails (no WebGL2, or a software renderer), it switches the class to `tier-2d`. Both film tiers share one layout, so nothing shifts. Rules that apply only to 3D (hidden rail shapes, transparent `<h1>`) key off `.film-3d-ready`, added after the first 3D frame, never off `tier-3d`.
*   In M1 there is no `boot.js` and no tier class: every visitor gets the static layout.

### Tier changes

Every change after the first choice is a reload:

| Trigger | Available | Sets | Event |
| :-- | :-- | :-- | :-- |
| "Skip the film" | M3 | `localStorage.skipFilm = 1` | — |
| "Play the film" | M3 | clears `skipFilm` and `tierCap` | — |
| Performance monitor declines in 3D | M3 | `sessionStorage.tierCap = "2d"` | `tier_down/perf` |
| `webglcontextlost` | M3 | `sessionStorage.tierCap = "2d"` | `tier_down/context_lost` |
| Film code fails to load | M2 | `sessionStorage.tierCap = "static"` | `tier_down/load_error` |

Each one saves place (Scroll geometry, item 5), removes any `?film=` parameter so a forced tier cannot loop, and calls `location.reload()`. A cap only lowers the tier, so there is no reload loop and no return to 3D in the same session.

**Skip/Play button** (rendered `hidden`; the entry reveals at most one):

| Situation | Button |
| :-- | :-- |
| 2D or 3D tier, `AUTO_TIER` true | "Skip the film" |
| Static because of `skipFilm`, `AUTO_TIER` true, no reduced motion | "Play the film" |
| Any other case (M1, M2, reduced motion, capped) | none |

### The light

The strip light is one value per sweep target: `--light-x` from 0 to 1, set on the target and tweened over its sweep range.

1.  **Headings:** `background-clip: text` with a gradient from `--bone-100` (lit) to `--bone-400` (unlit), positioned by `--light-x`. On `--graphite-950` these are 15.3:1 and 7.5:1, both above WCAG AA, and the palette unit test asserts it. Body copy is never dimmed.
2.  **Pipeline SVG:** each stage gets `.stage-on` as the light passes. The gradient `<rect>` behind the rail moves with a CSS `transform: translateX(...)` driven by `--light-x` (a gradient's `offset` attribute cannot read CSS variables).
3.  **3D:** the strip `Lightformer` moves along the target's rail: `light.x` 0 is the first part, 1 the last.

**Timing within a sweep range** (starting values): an ungated project sweeps 0 → 1 over the first 90% and holds lit for the last 10%. A gated project sweeps to its gate over 0–50%, holds on the gate (rule shown) over 50–70%, and finishes 70–100%.

When a sweep finishes, `tl.call()` adds `.done` to the target, which pins it fully lit; `.done` is never removed. Before a film mounts, and in the static tier, everything is fully lit. "Also built" and credits are always fully lit.

### The 2D film (M2)

Uses Layer 1's markup, no canvas: the sweeps above, applied to the skills heading and each project's stage, plus the timed cold-open sweep. `PipelineSvg` has no `viewBox`: its CSS width and height change at 900 px, and each stage `<g>` is placed by CSS transforms keyed by `data-stage` (0–6). Rails are horizontal on wide screens and vertical on narrow ones, and text is never rotated.

### The 3D film (M3; provisional until the spike)

| Act | Scene | Source |
| :-- | :-- | :-- |
| Cold | Dark cyclorama, one strip `Lightformer`, "THARUN B.L" as drei `Text3D` in brushed metal | Typeface JSON from Archivo Expanded 700. Planned with no modelling; Alternative L applies if the owner rejects the look. |
| Skills | Camera passes a matte plate; skill groups are the HTML stage. | Procedural plane |
| Work | One rail per project: 3–7 parts from `RoundedBox` and cylinders, one per stage. The gate part uses the signal-orange material. | Generated from `pipeline` |
| Credits | Camera pulls back to the empty studio. | None |

*   **Clock:** R3F runs with `frameloop="never"`. The GSAP ticker calls R3F's `advance` with time in seconds and Lenis's `raf` with milliseconds (unverified for the pinned R3F version; checked at setup).
*   **Camera:** each sweep target's pose is in `film3d/poses.ts`. Over a target's sweep range the camera moves from the previous pose to its own, using that target's 0–1 progress.
*   **Lighting:** a drei `<Environment>` built from `Lightformer`s renders once unless `frames={Infinity}` is set (unverified default; checked at setup). The moving strip needs the live setting, and that cube render is inside the G4 measurement.
*   **One quality level.** drei's `PerformanceMonitor` `onDecline` triggers the 3D-to-2D reload. A lower level is added only if spike data shows a gap between "passes" and "should be 2D".
*   **Contrast over the canvas:** a dark scrim (`--graphite-950` at about 70%) sits behind each HTML stage in the 3D tier, and the strip's brightest pass never crosses behind a text block. The owner checks this visually at the spike.
*   **Stage labels over moving parts:** the spike picks one: (a) drei `<Html>` labels (marked `aria-hidden`, because the HTML pipeline already carries the text), or (b) the camera holds still while a rail's stage is stuck and moves only between projects, with the HTML pipeline labels over the rail. The SVG rail shapes are hidden in the 3D tier either way.
*   **Name:** the `<h1>` becomes transparent (`opacity: 0`, which keeps its box) after the first 3D frame.

### Accessibility

*   Document order follows act order. The title block is a `<nav>` landmark; projects are `<article>`s with headings.
*   **Project list:** a plain `<ul>` shown at ≥ 900 px, and a `<details>` "Work" list shown below 900 px. Media queries switch them with `display: none`, so only one is ever in the accessibility tree. No JavaScript needed.
*   **Media:** clips are `<video muted playsinline preload="none" controls>` with a poster; they never autoplay. Stills have alt text.
*   **Reduced motion:** the static tier, with no "Play the film" button.
*   **Contrast:** every text colour pair passes AA (unit test). The 3D tier adds the scrim rule above.

### Performance budgets

| Budget | Limit | Measured by |
| :-- | :-- | :-- |
| LCP | ≤ 2.5 s | `perf.spec.ts` on the mobile profile: Pixel 7 viewport, 150 ms RTT, 1.6 Mbps down, 750 Kbps up, 4× CPU |
| CLS | ≤ 0.1 | `perf.spec.ts`, per tier |
| First-screen JS (`boot.js` + entry) | ≤ 30 KB gzip | `check-bundle.ts` |
| First-screen transfer | ≤ 400 KB | `perf.spec.ts`, sum of `transferSize` |
| Motion core + 2D film | ≤ 70 KB gzip | `check-bundle.ts` |
| 3D chunk + typeface JSON | ≤ 350 KB gzip (confirmed by the spike) | `check-bundle.ts` |
| 3D frame time | p95 ≤ 17.5 ms (see G4) | `perf.spec.ts`, headed, reference laptop |
| 2D frame time | p95 ≤ 17.5 ms | `perf.spec.ts`, `?film=2d`, 4× CPU throttle |
| Accessibility | 0 axe violations | `a11y.spec.ts` on `?film=off`, `?film=2d` and `?film=3d` |

### Analytics

GoatCounter, cookie-free. The entry adds its script on `requestIdleCallback` (or `load` plus 2 s). `count()` waits for the script to load, then sends. Values are encoded in the path (`event/tier_down/perf`).

| Event | Sent by | When |
| :-- | :-- | :-- |
| pageview | GoatCounter on load; `nav.ts` after each `pushState` | page load, title-block jump |
| `tier_served/<static\|2d\|3d>` | `entry-client.ts` | once per page load, every tier |
| `act_reached/<label>` | `entry-client.ts` (IntersectionObserver, `rootMargin: "-50% 0px -50% 0px"`) | first time a label element crosses the viewport's middle |
| `contact_click/<mailto\|copy\|linkedin\|github\|resume>` | `entry-client.ts` | click on a contact link or the copy button |
| `tier_down/<reason>` | `tier.ts` | before a tier-change reload |
| `js_error` | `analytics.ts` | `error` and `unhandledrejection` |

Swapping providers means editing `src/analytics.ts` and the CSP in `netlify.toml`.

## Release Plan

| Phase | Ships | Entry criteria | Exit check |
| :-- | :-- | :-- | :-- |
| M1 | Layer 1, entry script (no film import), analytics, headers, redirects, media | Old-site redirect list; GoatCounter site created; clips and stills recorded | `npm run build` (includes unit tests) and `npm run e2e` pass; `npx playwright test --grep @lcp` passes; owner approves `site.json`; checked by hand on one phone |
| 3D spike | Branch `spike/3d`: studio, live environment, strip light, name, one rail, on the reference laptop | M1 shipped | p95 ≤ 17.5 ms; owner approves the cold-open look and the 3D contrast; label option chosen; 3D chunk size recorded in the README |
| M2 | `boot.js`, motion core, 2D film, `load_error` cap, behind `?film=2d` | Spike done | `npm run e2e` including the M2 cases; 2D frame time in `npm run perf` |
| M3 | 3D film; `AUTO_TIER = true`; skip/play | This plan amended with the spike's results and re-reviewed | every budget passes; `fallback.spec.ts` passes; reference phone named and G5 run on it; owner review of the full film |
| v2 | Future Improvements | — | each item ships only if every budget still passes with it on |

**If the spike fails** (frame time or look): M3 ships with `boot.js` treating every desktop as `2d`: the 2D film on all devices, with no 3D code shipped.

**If time runs short** (one developer, three tiers), cut in this order: M3, then M2. M1 is a complete portfolio on its own.

## Risks & Mitigations

*   **3D misses frame time on integrated graphics** → the spike runs right after M1, before any 3D code reaches `main`; the 3D-to-2D reload covers weak GPUs in the field.
*   **A mid-session reload surprises the visitor** (3D → 2D) → it restores the exact scroll position; it happens at most once per session.
*   **Text over the 3D canvas loses contrast** → scrim and strip-path rule, checked at the spike.
*   **Scope for one developer** → the cut order above; M1 stands alone.
*   **Unverified API details** (R3F `advance` units, `Environment` frames default, Astro's script handling under the CSP) → marked where used and checked against the pinned versions at setup; an e2e test asserts the built HTML has no inline scripts or styles.
*   **Old inbound links break when M1 replaces the old site** → redirect list is an M1 entry criterion; Netlify rollback restores the old site.
*   **Security** → a strict CSP with no inline scripts and only GoatCounter as a third party (see `netlify.toml`).

**Limits:** at most 5 film projects; no return to 3D within a session; one analytics provider; `position: sticky` stops working if an ancestor gets `overflow: hidden` (no ancestor of `.stage` may set it).

## Alternatives Considered

### Alternative A: Film first, with "Skip the film" as the escape

*   **Pros**: One render path; the film controls every frame from the first paint.
*   **Cons**: Work and contact wait behind loading and scrolling. The first screen waits for hundreds of KB of 3D code. Link previews see an empty canvas.
*   **Reason for Rejection**: Fails G1 and G2 for recruiters.

### Alternative B: Conventional sectioned scroll site with WebGL accents

*   **Pros**: Independent sections; less code and risk.
*   **Cons**: No continuous scroll-driven shot, which is the main evidence for his first priority, the technical showcase.
*   **Reason for Rejection**: Fails priority 1. Per-act CSS lengths already give each act a section's independence.

### Alternative C: Pre-rendered video instead of real-time WebGL

*   **Pros**: Predictable playback, offline-rendered quality, no GPU risk.
*   **Cons**: Large files (hurts G2). Text cannot sit live in the scene. A video shows editing, not real-time rendering.
*   **Reason for Rejection**: Fails priority 1.

### Alternative D: Static editorial site only

*   **Pros**: Fastest to ship; meets the contact goal.
*   **Cons**: Shows no motion or 3D skill.
*   **Reason for Rejection**: Rejected as the final product; adopted as M1.

### Alternative E: Single-page app with hash links (`/#work/<slug>`)

*   **Pros**: Simplest build.
*   **Cons**: Browsers do not send the part after `#` to the server, so every shared project link previews as the home page.
*   **Reason for Rejection**: Fails G9.

### Alternative F: Custom pre-render with Vite and `renderToString`

*   **Pros**: Stays inside the React + Vite stack named in the brief.
*   **Cons**: Needs our own prerender script, server entry, second build, dev-server routing and head-tag plumbing, all of which Astro provides.
*   **Reason for Rejection**: More code to write and maintain for the same output (revision 2's design; replaced by D3).

### Alternative G: Hydrate the whole page with React

*   **Pros**: One programming model for Layer 1 and the 3D film.
*   **Cons**: About 60 KB of React on every first screen for three small interactive parts, plus the risk of a flicker when server and browser renders differ.
*   **Reason for Rejection**: D3 removes both.

### Alternative H: Static page only on phones

*   **Pros**: Least work; no motion cost on weak devices.
*   **Cons**: Phones, where many recruiters browse, would get none of the craft evidence.
*   **Reason for Rejection**: The owner asked for a designed phone experience ([concepts_brief.md](../../concepts_brief.md)). The 2D film reuses the static page's pipeline SVGs, so it adds little.

### Alternative I: WebGL film on phones

*   **Pros**: Same look on every device.
*   **Cons**: A second 3D quality profile to tune, on the weakest GPUs, with no reference phone yet.
*   **Reason for Deferral**: The cost outweighs the benefit until analytics show phone visitors from the target audience.

### Alternative J: GPU benchmark library (`detect-gpu`)

*   **Pros**: Predicts weak GPUs before the film starts.
*   **Cons**: Fetches benchmark data from unpkg.com by default, which the CSP blocks.
*   **Reason for Rejection**: `failIfMajorPerformanceCaveat` plus the performance monitor cover the same cases with no third-party request.

### Alternative K: drei `ScrollControls` as the scroll owner

*   **Pros**: Built into drei.
*   **Cons**: Creates its own scroll container, breaking document scroll for the HTML layer, find-in-page and screen readers.
*   **Reason for Rejection**: Lenis on the window plus one ScrollTrigger keeps one scroll owner.

### Alternative L: Modelled assets (Blender or purchased)

*   **Pros**: Custom bevels, decals, baked lighting.
*   **Cons**: Modelling time not budgeted; larger downloads; every project needs new modelling.
*   **Reason for Rejection**: Procedural parts scale with the content file. If the owner rejects the cold-open material at the spike review, revisit this for the name only.

## Non-Functional Requirements

*   **Performance:** the budgets are release blockers.
*   **Reference laptop:** the owner's laptop, Intel Core i7-13700H, with the browser forced onto the Intel Iris Xe GPU (Windows Settings → System → Display → Graphics → Playwright's bundled `chrome.exe` → Power saving; reapply after each Playwright upgrade, because the path changes). Headed Chrome, 1440×900 viewport. Each perf report records the panel's resolution, refresh rate and device pixel ratio.
*   **Privacy:** no cookies, no third-party fonts, no trackers. GoatCounter states that it sets no cookies and stores no personal data, so the owner judges no consent banner is needed; recheck if the provider changes.
*   **Security headers:** strict CSP, `Referrer-Policy`, `Permissions-Policy` (see `netlify.toml`).
*   **Rollback:** Netlify keeps every deploy; "Publish deploy" on an earlier one rolls back in one click.

## Open Questions

*   **AHAL AI:** may he show a write-up and visuals? If yes, it becomes film project 1 (needs a content-audit row and pipeline). Until then it stays under "Also built".
*   **Reference phone:** which mid-range Android phone is used for G5? Needed by M3's exit.
*   **Old-site paths:** which old URLs have inbound links? Needed before M1 (entry criterion).

## Additional Resources

*   [concepts_brief.md](../../concepts_brief.md): the brainstorm brief and its original content audit.
*   `content/source/About-Tharun-BL.md`: plain-text export of the source document (an M1 task).
*   Current site: [tharunblportfolio.netlify.app](https://tharunblportfolio.netlify.app).
*   EGM (Elephant-Goldfish Model) review reports. Round 1: [zoom out](../../zoom_out_report_round1.md), [comprehension](../../comprehension_report_round1.md), [critic](../../critic_report_round1.md), [intermediate zoom out](../../intermediate_zoom_out_report_round1.md), [implementation readiness](../../implementation_readiness_report_round1.md). Round 2: [zoom out](../../zoom_out_report.md), [comprehension](../../comprehension_report.md), [critic](../../critic_report.md), [intermediate zoom out](../../intermediate_zoom_out_report.md), [implementation readiness](../../implementation_readiness_report.md).

## Future Improvements

*   **Live performance readout:** p95 frame time, draw calls and build-time JS size, shown as a tolerance band.
*   **Director's commentary:** one wireframe material for everything, plus the master timeline as a labelled scrub bar.
*   **Exploded skills mesh:** the name mesh separates into labelled parts.
*   **Media inside the 3D scene** (UI slabs showing the clips).
*   **Renderer proxy budgets in e2e** (draw calls, triangles per act), with ceilings from the spike.
*   **Phone WebGL**, only if analytics justify it.

--------------------------------------------------------------------------------

## Detailed Implementation Plan

Files are grouped by the phase that creates them; each phase leaves a building, testable site. Behaviour is specified in Proposed Architecture; entries here give each file's job and interface. All paths are in the project folder `refinedPORTFOLIO/`, which today holds only the brief, `design_draft.md`, the review reports and `docs/designs/`.

### Fixed choices

*   **Node 24 LTS, npm.** `package.json` has `"type": "module"`. Every dependency is pinned to its current major at setup and locked in `package-lock.json`; `three` is pinned to an exact version because three.js makes breaking changes in minor (`0.x`) releases, and `@types/three` matches it.
*   **Runtime dependencies:** `astro`, `@astrojs/react`, `react`, `react-dom`, `gsap`, `lenis`; from M3: `three`, `@react-three/fiber`, `@react-three/drei`.
*   **Dev dependencies:** `typescript`, `@astrojs/check`, `tsx`, `zod`, `vitest`, `jsdom`, `@playwright/test`, `@axe-core/playwright`, `eslint`, `@eslint/js`, `typescript-eslint`, `globals`, `@types/react`, `@types/react-dom`, `@types/node`; from M3: `@types/three`.
*   **Typefaces:** Archivo (variable, width axis) — expanded width at 700 for display headings, normal width at 400–500 for body; IBM Plex Mono 400 and 500 for the title block, labels and figures. OFL, self-hosted WOFF2, subset to Basic Latin plus `× → · − … ≥ ≤` (check glyph coverage when subsetting).
*   **Palette:** `--graphite-950 #121110`, `--graphite-800 #2A2826`, `--bone-100 #EDE8DF` (text, lit), `--bone-400 #A9A398` (secondary, unlit), `--signal-500 #FF5A1F` (gate, focus ring and the main call to action only).
*   **Styling:** plain CSS with custom properties, because every value comes from the tokens above. Components must not use `style=` attributes or React `style` props, so `style-src 'self'` holds; GSAP and drei set styles through the CSSOM, which CSP does not block.

### Starting values, tuned in the spike or M2

| Value | Start |
| :-- | :-- |
| `--act-len`, desktop: skills / each project | `160svh` / `200svh` |
| `--act-len`, below 900 px: skills / each project | content height / `140svh` |
| Sweep timing | see "The light" |
| Jump duration / offset | 1.2 s / −64 px |
| Rail part spacing | 1.2 world units |
| Name material | `MeshPhysicalMaterial`, metalness 1, roughness 0.35, anisotropy 0.6, bevel 0.01, 6 curve segments |
| Gate part emissive | 0.4 |
| Environment resolution | 256 |
| 3D scrim | `--graphite-950` at 70% |
| Camera poses | placeholders in `poses.ts`, art-tuned in the spike |

### M1 files

1.  **`package.json`.** Scripts: `dev` = `astro dev`; `build` = `vitest run && astro build && tsx scripts/check-bundle.ts`; `preview` = `astro preview`; `test` = `vitest run`; `e2e` = `playwright test --grep-invert @perf`; `perf` = `playwright test --grep @perf` (local only); `lint` = `eslint .`; `typecheck` = `astro check`.
2.  **`.nvmrc`, `.gitignore`, `tsconfig.json`, `eslint.config.js`.** Node 24. Ignore `dist/`, `.astro/`, `node_modules/`, `test-results/`, `playwright-report/`. `tsconfig` extends `astro/tsconfigs/strict`, with `jsx: "react-jsx"`, `jsxImportSource: "react"`, `types: ["node"]` and `paths: { "@/*": ["src/*"] }`. ESLint: recommended rules, `ignores: ["dist/**", ".astro/**"]`, browser globals for `public/boot.js`.
3.  **`astro.config.mjs`.** `site: SITE_ORIGIN`, `trailingSlash: "always"`, `build.format: "directory"`, `build.inlineStylesheets: "never"`, `integrations: [react()]`, `vite.build.assetsInlineLimit: 0`. A small Vite plugin (`generateBundle` hook) writes `dist/bundle-sizes.json`: each chunk's file name, `facadeModuleId`, `isDynamicEntry` and `imports`, for `check-bundle.ts` (verify the hook runs for the client build at setup).
4.  **`netlify.toml`.**

    ```toml
    [build]
      command = "npm run build"
      publish = "dist"
    [build.environment]
      NODE_VERSION = "24"

    [[headers]]
      for = "/_astro/*"
      [headers.values]
        Cache-Control = "public, max-age=31536000, immutable"
    [[headers]]
      for = "/fonts/*"
      [headers.values]
        Cache-Control = "public, max-age=604800"
    [[headers]]
      for = "/media/*"
      [headers.values]
        Cache-Control = "public, max-age=604800"
    [[headers]]
      for = "/*"
      [headers.values]
        Content-Security-Policy = "default-src 'self'; script-src 'self' https://gc.zgo.at; connect-src 'self' https://<code>.goatcounter.com; img-src 'self' data: blob: https://<code>.goatcounter.com; media-src 'self'; style-src 'self'; font-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'none'"
        Referrer-Policy = "strict-origin-when-cross-origin"
        Permissions-Policy = "camera=(), microphone=(), geolocation=(), payment=()"
    ```

    `<code>` is the GoatCounter site code.
5.  **`public/_redirects`.** One `301` line per old-site path with inbound links.
6.  **`public/robots.txt`, `public/sitemap.xml`.** The sitemap lists only `SITE_ORIGIN + "/"` (G9).
7.  **`content/site.json`.** The four projects in the content-audit order with slugs `hh-goa-2026`, `musify`, `voice-rag`, `financial-agent`. Copy reuses the source wording; long passages are cut, not reworded. Values from the source:

    | Field | Value |
    | :-- | :-- |
    | `person.roleLine` / `tagline` / `now` | "Frontend Developer × AI Builder" / "Understand the problem. Then make it simple." / "Frontend Developer, AHAL AI" |
    | HH Goa 2026 | kicker "Identity, built for the community."; context "HH Goa 2026"; pipeline Upload → Format → Profile frame → Builder ID → Result |
    | Musify | kicker "Music that learns your taste."; context "Full-stack web app"; pipeline Listen → Rate → Learn → Store → Serve |
    | Voice RAG | kicker "Ask it anything, out loud."; context "AI / Voice"; pipeline Speak → Retrieve → Rerank → Pre-guard → Generate → Verify · speak; gate stage 3, rule "Weak match: decline, no model call" |
    | Financial Agent | kicker "Buy or wait?"; context "HackerRank Orchestrate, September edition"; pipeline Evidence → Agent loop → Safety check → Ranker → Answer; gate stage 2, rule "check_plan_safety → 90-day simulator" |
    | all projects | year 2026; stage `detail` = the source's text after each "—" |
    | `alsoBuilt` | AHAL AI ("UI/UX design and the full frontend, 2026–present"); Bhoomi ("Built the Flutter farmer app in a six-person team", no link) |
    | `credits.lines` | "Directed and engineered by Tharun B.L"; the tolerance line from the Overview |

    The owner approves the file before M1 ships.
8.  **`content/source/About-Tharun-BL.md`.** Plain-text export of the source document.
9.  **`src/content/schema.ts`.** zod schema, imported only by the layout's build-time code and tests:

    ```ts
    const https = z.url({ protocol: /^https$/ });
    const Stage = z.object({ id: z.string().regex(/^[a-z0-9-]+$/), label: z.string().min(1), detail: z.string() });
    const Project = z.object({
      slug: z.string().regex(/^[a-z0-9-]+$/),
      title: z.string().min(1), kicker: z.string(), year: z.number().int(), context: z.string(),
      role: z.string().min(1), problem: z.string().min(1), approach: z.string().min(1),
      stack: z.array(z.string()).min(1),
      figures: z.array(z.object({ value: z.string(), label: z.string() })).max(3).optional(),
      pipeline: z.array(Stage).min(3).max(7),
      gate: z.object({ stage: z.number().int().min(0), label: z.string(), rule: z.string() }).optional(),
      media: z.object({ still: z.string().regex(/^\/media\//), clip: z.string().regex(/^\/media\//).optional(), alt: z.string().min(1) }).optional(),
      links: z.object({ code: https.optional(), live: https.optional(), note: z.string().optional() }),
      share: z.object({ ogTitle: z.string().max(70), ogDescription: z.string().max(200) }),
    }).refine(p => !p.gate || p.gate.stage < p.pipeline.length, "gate.stage out of range");
    export const SiteSchema = z.object({
      person: z.object({ name: z.string(), roleLine: z.string(), tagline: z.string(), location: z.string(),
        availability: z.string(), now: z.string(), email: z.email(),
        links: z.object({ github: https, linkedin: https, resume: z.string().regex(/^\/[\w./-]+\.pdf$/) }) }),
      skills: z.array(z.object({ group: z.enum(["frontend", "ai", "systems", "tools"]), label: z.string(), plainWords: z.string() })),
      projects: z.array(Project).min(1).max(5)
        .refine(ps => new Set(ps.map(p => p.slug)).size === ps.length, "duplicate slug"),
      alsoBuilt: z.array(z.object({ name: z.string(), role: z.string(), oneLine: z.string(), link: https.optional() })),
      credits: z.object({ lines: z.array(z.string()) }),
    });
    export type Site = z.infer<typeof SiteSchema>;
    ```

10. **`src/routes.ts`.** `SITE_ORIGIN`; `routeToLabel(path)` and `labelToRoute(label)`, accepting paths with or without a trailing slash; `headFor(path)` → title, description, absolute canonical (`/` for every route) and absolute Open Graph / Twitter tags with `og:image = SITE_ORIGIN + /og/<slug or home>.png`.
11. **`src/layouts/Base.astro`.** Build-time frontmatter: `SiteSchema.parse(siteJson)` (an invalid file fails `astro build`) and `headFor(Astro.url.pathname)`. Head: tags, `<link rel="preload" as="font" type="font/woff2" crossorigin>` for `archivo-var-latin.woff2` and `plex-mono-400.woff2`, the four CSS files imported in the order tokens, base, acts, light. Body: `<App site={site} path={path}/>` with no client directive, then `<script>import "@/entry-client";</script>` (Astro bundles it as an external module).
12. **`src/pages/index.astro`, `src/pages/work/[slug].astro`.** Both render `Base`. `[slug]` uses `getStaticPaths()` over `site.projects` and passes the slug for the head tags and the "Jump to" link.
13. **`src/components/App.tsx`.** `<TitleBlock/>`, then `<main>` with `ColdOpen`, `Skills`, one `ProjectSection` per project, `AlsoBuilt`, `Credits`. Label elements and sweep-target wrappers as in the Labels table.
14. **`src/components/TitleBlock.tsx`.** `<nav aria-label="Site">` styled as a drawing title block: name, role line, the wide-screen `<ul>` and the narrow-screen `<details>` project lists, "Also built", "Contact", and a `hidden` skip/play `<button>`.
15. **`src/components/ColdOpen.tsx`.** `<h1>` with the name, tagline and role line in a `100svh` section.
16. **`src/components/Skills.tsx`.** Four groups from `skills[].group`: columns on desktop, a list on phones.
17. **`src/components/ProjectSection.tsx`.** `<article id={slug} data-label>`: on its own route the "Jump to" link; `.act-pin` > `.stage` (kicker, title, `PipelineSvg`); then context and year, problem, approach, role, stack, figures, media and the links that exist.
18. **`src/components/PipelineSvg.tsx`.** Inline SVG, `role="img"`, `aria-label` listing the stages. One `<g data-stage>` per stage, positioned by CSS; gate stage gets `class="gate"` and its rule as a sublabel; a gradient `<rect class="sweep">` behind the rail.
19. **`src/components/AlsoBuilt.tsx`, `src/components/Credits.tsx`.** "Also built" (`id="also-built"`). Credits, then the contact card (`id="contact"`): `mailto:` link, a `hidden` "Copy email" button with an `aria-live="polite"` status, résumé, LinkedIn, GitHub, location, availability.
20. **CSS files.**
    *   `src/styles/tokens.css`: palette, type scale, spacing, `@font-face` with `font-display: swap`.
    *   `src/styles/base.css`: layout, title block, the two project lists' media queries, focus rings (2 px `--signal-500`), `scroll-margin-top: 4rem` on label elements, media styles.
    *   `src/styles/acts.css`: `--act-len` values and the sticky rules, all under `.tier-2d, .tier-3d` (empty in effect until M2).
    *   `src/styles/light.css`: heading gradient, `.stage-on`, `.sweep` transform, `.done`, and the 3D scrim under `.film-3d-ready`.
21. **`src/entry-client.ts`.** Reveals the copy button when `navigator.clipboard` exists. Starts `nav.ts`, the `act_reached` observer and the delegated contact-click listener. Sends `tier_served/static`. Calls `initAnalytics()` on idle. (M2 adds the film start.)
22. **`src/nav.ts`.** Exports `docTop(el)`, `labelToScroll(label)`, `currentLabel()`, `savePlace()`, `restorePlace(state)`, `scrollToLabel(label, { instant? })` and `setScrollAdapter(fn)`. Implements Navigation and Scroll geometry items 1, 5 and 6.
23. **`src/analytics.ts`.** `initAnalytics()` adds `<script src="https://gc.zgo.at/count.js" data-goatcounter="https://<code>.goatcounter.com/count">` and resolves a load promise. `count(path)` awaits it, then calls `goatcounter.count({ path, event: true })`. `pageview()` for `pushState` navigations. `error` and `unhandledrejection` listeners send `js_error`.
24. **`scripts/check-bundle.ts`.** Reads `dist/bundle-sizes.json`. For each budget row, gzips the entry chunk named below plus everything it imports (a shared chunk counts in every row that imports it), and fails if any row exceeds its budget. Rows whose entry does not exist yet are reported as skipped. Entries: first screen = the module referenced by `dist/index.html` plus `dist/boot.js` (from M2); motion + 2D = `src/film/start.ts` + `src/film2d/index.ts`; 3D = `src/film3d/index.tsx` + `dist/fonts/archivo-expanded-700.typeface.json`. Prints a size table.
25. **`public/fonts/`.** `archivo-var-latin.woff2` (fonttools `pyftsubset`, `wdth` and `wght` axes kept), `plex-mono-400.woff2`, `plex-mono-500.woff2`, OFL texts in `LICENSES/`.
26. **`public/og/`, `public/media/`, `public/resume.pdf`.** Open Graph images at 1200×630: `home.png` and one per slug, made by the owner from one template. Media: `hh-goa-2026.mp4` + `.jpg`, `musify.mp4` + `.jpg`, `voice-rag.jpg`, `financial-agent.jpg` (clips H.264, 720p, ≤ 8 s, ≤ 1.5 MB, no audio; stills ≤ 150 KB). The résumé is supplied by the owner.
27. **Unit tests: `vitest.config.ts`, `tests/unit/`.**
    *   `schema.test.ts`: the real `site.json` parses; fixtures with a duplicate slug, out-of-range `gate.stage`, empty `role`, an `http:` GitHub URL, or a `media.still` outside `/media/` fail.
    *   `routes.test.ts`: `routeToLabel` / `labelToRoute` round-trip with and without trailing slashes; `headFor` URLs are absolute; canonical is `/`.
    *   `nav.test.ts` (jsdom, stubbed `getBoundingClientRect`): `docTop` adds `scrollY`; `currentLabel` picks the last label above the middle; `restorePlace` uses `scrollY` for same-layout and the label otherwise.
    *   `contrast.test.ts`: every text pair, including `--bone-400` on `--graphite-950`, is ≥ 4.5:1.
28. **E2E: `playwright.config.ts`, `tests/e2e/`.** `webServer`: `npm run preview` on port 4321. Projects: desktop Chromium and Pixel 7. Every test routes `https://gc.zgo.at/count.js` to a stub that records `goatcounter.count` calls in `window.__gc`; assertions read that.
    *   `routes.spec.ts`: with JavaScript disabled, every route has its title, `<h1>`, `mailto:` and project list (desktop) or "Work" (phone); `og:title` differs per route; the built HTML has no inline `<script>` without `src` and no `<style>` or `style=` (the CSP check); unknown `/work/x/` returns Netlify's 404 (preview: 404).
    *   `nav.spec.ts` (static): title-block links land on and focus the right article; scroll halfway, jump, press Back → same `scrollY` ±2 px; a fresh load of `/work/voice-rag/` lands on Voice RAG; Pixel 7: each project's body copy starts within two viewport heights of its heading.
    *   `events.spec.ts`: `tier_served/static`, `act_reached/<label>` after scrolling, `contact_click/copy` and `/mailto`; the copy button shows its status.
    *   `a11y.spec.ts`: axe on `/` and `/work/voice-rag/`, 0 violations; Tab through the title block shows a visible focus ring.
    *   `perf.spec.ts`, cases tagged `@perf @lcp`: LCP, CLS and transfer bytes on the mobile profile from the budgets table.
29. **`README.md`.** Setup; editing `site.json`; font subsetting; how to record clips (`ffmpeg -crf 28 -an -vf scale=-2:720`); running `npm run perf` on the reference laptop; operations (`?film=off` from M2, Netlify rollback).

### 3D spike (branch `spike/3d`, not merged)

A minimal page with the studio, a live `Environment`, the strip light, the name and one rail, measured with `perf.spec.ts` on the reference laptop. It records in the README: p95, 3D chunk size, the label option, the contrast check, and the owner's verdict on the look. M3 starts only after this plan is updated with those results and re-reviewed.

### M2 files

30. **`public/boot.js`.** Plain JavaScript, ~1 KB. Defines `window.__decideTier(env)`, a pure function implementing the Tier selection table, and `AUTO_TIER = false`. Unless `window.__BOOT_TEST__` is set, it applies the result to `<html>`. Loaded in `Base.astro` with `<script is:inline src="/boot.js"></script>` (external file, not bundled).
31. **`src/tier.ts`.** `capTier(to, reason)` and `setSkipFilm(on)`: the reload procedure from Tier changes. Sends `tier_down/<reason>`.
32. **`src/entry-client.ts` (amended).** Reads the tier class, sends `tier_served/<tier>`, and for film tiers: for `3d`, runs the WebGL2 probe and may switch to `tier-2d`; then `import("./film/start").then(m => m.start(tier)).catch(() => capTier("static", "load_error"))`.
33. **`src/film/start.ts`.** `start(tier)`: imports `film2d` or `film3d` first, then starts the clock with that module's `advance` (if any), builds the master timeline with the module's builders, registers the Lenis scroll adapter with `nav.ts`, adds `.film-ready`.
34. **`src/film/clock.ts`.** `startClock({ advance? })`: registers ScrollTrigger; creates Lenis with `{ autoRaf: false, syncTouch: false }` and imports `lenis/dist/lenis.css`; `lenis.on("scroll", ScrollTrigger.update)`; one `gsap.ticker` callback calling `lenis.raf(t * 1000)` then `advance?.(t)`; `gsap.ticker.lagSmoothing(0)`.
35. **`src/film/timeline.ts`.** `buildMaster(builders)`: the pixel timeline from Scroll geometry; for each sweep target, its range, `--light-x` tween, builder call and `.done` via `tl.call()`. Rebuilds on width change and after `document.fonts.ready`.
36. **`src/film2d/index.ts`.** Builders for the 2D film: per-target sweep, `.stage-on` by stage, gate hold, timed cold-open sweep.
37. **Tests added in M2.**
    *   `tests/unit/boot.test.ts`: loads `public/boot.js` as text with `__BOOT_TEST__` set and checks every row of the tier table through `__decideTier`, including storage errors and unknown `?film` values.
    *   `tiers.spec.ts`: `?film=off|2d` set the right class; `?film=2d` with the film chunk blocked (`page.route` abort) reloads to static at the same label and records `tier_down/load_error`, and the URL no longer has `?film`.
    *   `nav.spec.ts` and `a11y.spec.ts` gain `?film=2d` runs.
    *   `perf.spec.ts`: 2D frame time (`@perf`).

### M3 files (provisional until the plan is updated after the spike)

38. **`src/film3d/index.tsx`.** Creates a fixed container behind `<main>`, `createRoot` into it, renders `<Canvas frameloop="never" dpr={1.5} aria-hidden>`. Exports `advance` and act builders that move the camera between poses and the strip along each rail. Wraps the scene in `<PerformanceMonitor onDecline={() => capTier("2d", "perf")}>`. Listens for `webglcontextlost` → `capTier("2d", "context_lost")`. Adds `.film-3d-ready` after the first frame.
39. **`src/film3d/Studio.tsx`, `NameMesh.tsx`, `PipelineRail.tsx`, `poses.ts`.** Cyclorama and `Lightformer`s with `<Environment frames={Infinity} resolution={256}>`; `Text3D` with the literal text `"THARUN B.L"`; rails and parts from `pipeline`, gate part in signal orange, labels per the spike's choice; one camera pose (`[position, target]`) per sweep target.
40. **`public/fonts/archivo-expanded-700.typeface.json`.** A static instance made with `fonttools varLib.instancer` (`wdth=125`, `wght=700`), converted once with the facetype.js web page, restricted to the glyphs in "THARUN B.L". The output is committed.
41. **`boot.js` (amended):** `AUTO_TIER = true`. **`entry-client.ts` (amended):** reveals the skip/play button per its table.
42. **Tests added in M3.**
    *   `tiers.spec.ts`: a desktop with no `?film` gets `tier-3d` (Chromium launched with `--enable-unsafe-swiftshader` if needed, unverified); skip persists across reloads and keeps the label; play restores.
    *   `fallback.spec.ts`: `WEBGL_lose_context` reloads into `tier-2d` at the same `scrollY` ±2 px and records `tier_down/context_lost`.
    *   `a11y.spec.ts` gains a `?film=3d` run.
    *   `perf.spec.ts`: 3D frame time (`@perf`).

### Verification Plan

*   **Every deploy:** `npm run build` runs the unit tests, validates content, builds every route and checks bundle budgets. Any failure stops the Netlify deploy.
*   **Before each push (local):** `npm run lint`, `npm run typecheck`, `npm run e2e`. These do not block the Netlify deploy.
*   **Before each milestone (manual):** `npm run perf` on the reference laptop; results recorded in the README.
*   **After launch:** contact clicks per unique visitor in GoatCounter, against the 4-week baseline after M1 (G11).
