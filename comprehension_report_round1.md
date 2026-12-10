# Stage 6: Comprehension Test

* **Target:** `docs/designs/tolerance_portfolio.md`. FeatureRange is lines 1–426 and DetailedRange is lines 427–914.
* **Date:** 2026-12-07
* **Reviewer:** egm-comprehension. No document standard and no GoldfishContext were given, so the test is whether the document makes sense on its own.
* **Result:** No blockers: the reviewer could paraphrase both ranges. There are 16 Major findings and 17 Nits.

## Paraphrase of FeatureRange (lines 1–426)

**What this proposes.** A replacement portfolio for a second-year AI and Data Science student who wants frontend jobs at design-led studios. It goes at the same Netlify address as the old site.

**The problem.** His projects read as backend AI pipelines with no demos. A normal card-grid portfolio would make him look like a Python student.

**The fix.** One content source, rendered as up to three tiers:

* **Static tier.** A pre-rendered HTML page that every visitor gets first. It holds all the content, a corner "title block" listing every project and the contact options, and real `/work/<slug>` URLs.
* **2D film.** An SVG version for phones and weak desktops.
* **3D film.** A WebGL "product film" for capable desktops. Scrolling moves one camera through a dark studio while a moving strip light reveals the content.

The theme is "tolerance". Each project appears as a pipeline of machined parts, and the light stops at the step where the system decides whether it is confident enough to act. No text is drawn in WebGL: HTML sits over a transparent canvas.

**Architecture.**

* React 19 + Vite, pre-rendered at build time, then hydrated in the browser.
* A zod-validated `content/site.json`.
* A weighted "act manifest". Its labels are the shared addresses for scroll, routes, focus and analytics.
* One clock: GSAP's ticker drives Lenis and R3F, and one ScrollTrigger scrubs a master timeline.
* Tier selection runs after hydration. At runtime the page can downgrade: 3D to 2D on poor performance, and to static on WebGL context loss.
* Hard budgets: LCP ≤ 2.5 s, first-screen JS ≤ 170 KB, and p95 frame time ≤ 16.7 ms.
* Cookie-free analytics.

**Release order.** M1 is the static page and M2 the motion skeleton. Then comes a frame-time "spike", then M3 (= v1.1, full 3D), then the v2 extras.

**How the existing system works, per this document.** A portfolio already exists at `tharunblportfolio.netlify.app` on Netlify. The document says nothing about how it is built, only that some of its paths may have inbound links that need redirects. All copy comes from a local Word document. There is no existing code: the project folder holds only a brief and this draft.

## Paraphrase of DetailedRange (lines 427–914)

A greenfield npm and Node 22 project.

**Build.** Four steps:

* a client Vite build
* an SSR build
* a `prerender.ts` script that writes six HTML routes, plus `sitemap.xml` and `robots.txt`, into `dist/client`
* a `check-bundle.ts` script that enforces the JS budgets

Netlify publishes `dist/client` with cache and CSP headers and runs the Lighthouse plugin.

**Content.** `site.json` holds the five film projects (AHAL AI, HH Goa 2026, Musify, Voice RAG, Financial Agent) and lists Bhoomi under "Also built". A zod schema checks it when the module loads.

**Layer 1 (static page).** Components: TitleBlock, ColdOpen, Skills, ProjectSection, PipelineSvg, AlsoBuilt and Credits. Styling is plain CSS tokens plus `light.css`, a mask driven by `--light-x`.

**Layer 2 (motion core).**

* `tier.ts`: the tier decision table. detect-gpu is lazy-loaded behind a 1.5 s timeout.
* `acts.ts`: the act weights.
* `clock.ts`: the single clock.
* `timeline.ts`: turns weights into scroll ranges, creates the one ScrollTrigger, provides `labelToScroll`, and sets section min-heights.
* `light.ts`: the light value.
* `navigation.ts`: link interception, pushState, popstate and focus handling.
* `FilmHost.tsx`: picks the tier, lazy-loads the film, and provides `downgrade()`.

**2D film.** Pins each article and sweeps the SVG gradient stage by stage, holding at the gate stage.

**3D film.** An R3F Canvas containing:

* a studio lit with Lightformers
* a CatmullRom camera rig
* the name as Text3D
* procedural pipeline rails
* video slabs, with one playing at a time
* three quality levels managed by PerformanceMonitor
* a fallback for WebGL context loss

**Assets.** A GoatCounter wrapper, subset fonts and a typeface JSON, OG images, posters and videos.

**Tests.** Vitest unit tests and Playwright e2e, accessibility and performance tests. The performance tests run locally on the Iris Xe laptop.

## Findings

### Major

| # | Finding | Lines | Suggested fix |
| :-- | :-- | :-- | :-- |
| C1 | "v1" and "v1.1" are never defined. A reader has to infer that v1.1 = M3. Line 61 ("WebGL on phones in v1") and line 64 ("v2 features in v1.1") use both names. | 40, 61, 64, 264, 318 | Define the release names once, or use only milestone names. |
| C2 | "Option A" clashes with "Alternative A". "Technical Plan gate (Option A)" and "the flicker named under Option A" point at an option not in the document. Alternative A is the rejected film-first design, and the flicker itself is never described. | 115–116, 169, 323 | Call it the "pre-render option" and describe the hydration flicker where it is used. |
| C3 | "G1 spike" clashes with goal G1. The spike tests frame time (G4) and chunk size, not G1. | 317, 334, 393 | Rename the spike to "3D spike" or "S1". |
| C4 | Act numbers ("Act 2", "Act 3", "Act 4") are never mapped to act ids. The `warmup` act (weight 0) is never explained. | 64, 70, 209–216, 684 | Add a table of act number → id → purpose → release. Explain `warmup` or remove it. |
| C5 | Only Financial Agent and Voice RAG have a `gateStage`. The document never says what happens for AHAL AI, HH Goa 2026 and Musify. HH Goa and Musify are never described at all. "Five of his six projects" does not match the seven names in the document. | 15, 19, 525 | Add one line per project with its gate (or "no gate"), and fix the count. |
| C6 | The schema says "every `links` value is an absolute https URL", but `links.note` is free text and `/resume.pdf` is relative. Read literally, the build would fail. | 198, 527, 543, 651 | Apply the rule only to `code`, `live`, `github` and `linkedin`. Allow a relative path for the résumé. |
| C7 | "Exactly the film's 5" projects contradicts "1–5 projects". The fallback of AHAL AI moving "to the credits" has nowhere to go, because credits is just `lines: string[]`. | 70, 180, 537 | Choose one rule, and say where a demoted AHAL AI lives in the schema. |
| C8 | The static tier has no Lenis and no timeline (line 229). Yet `navigation.ts` is always mounted and calls `lenis.scrollTo(labelToScroll())` in the static tier. GSAP and Lenis sit in the `film2d` chunk even though 3D also needs them, so it is unclear what the 300 KB 3D budget covers. | 229, 483, 707, 724, 746 | Static-tier navigation should use `scrollIntoView` on `[data-label]`. Put shared motion code in its own chunk with its own budget. |
| C9 | "No Lenis on touch devices" and "Lenis runs with `syncTouch: false`" contradict each other. | 131, 278 | Say instead: "Lenis runs, but does not smooth touch scrolling." |
| C10 | The 3D-to-2D fallback is described as "lowest level misses target for 3 s", but the code uses `flipflops={3}`, which counts quality changes rather than measuring time. | 246, 770 | State one rule and the parameter that implements it. |
| C11 | The meaning of `light.x` in 3D is undefined. It is unclear what 0 and 1 are in world space, which elements `bindLightToCss(el)` binds, and how one value drives both the HTML text and a 3D rail. | 253, 715, 779, 807 | Define the coordinate frame for each renderer and list the elements that are bound. |
| C12 | Stage labels positioned with CSS over the 3D parts cannot stay aligned while the perspective camera moves. The mechanism is not explained. | 142, 806 | Describe how each label's position is projected. |
| C13 | It is unclear how the CatmullRom curve, read from `master.progress()`, reaches a rail's pose exactly at that project's label. | 788 | State the mapping, for example piecewise per act with a knot at each label. |
| C14 | Analytics wiring is broken in several places: (a) context loss sends `quality_down` but the test expects `context_lost`; (b) `jump` is never emitted; (c) `act_reached` is attributed to `navigation.ts`, which does not handle ordinary scrolling; (d) `quality.up()` logs `quality_down`; (e) the `value` argument is dropped. | 53, 309, 745, 771, 824, 832–834, 883 | Add a table of event → emitting file → trigger. |
| C15 | On phones, the title block collapses into a bottom bar, so the project list is not on the first screen. That breaks G1 ("on every tier without scrolling") and CUJ 1. | 34, 611 | Restate G1 for phones, or keep the list visible on the first screen. |
| C16 | M1's exit check is "all Access, Credibility and Operation goals pass", but G11 needs tier events and G1 and G3 say "every tier". It is also unclear whether `FilmHost` and `tier.ts` ship in M1. | 315, 599 | List exactly which goal clauses M1 must meet. |

### Nit

| # | Finding | Lines |
| :-- | :-- | :-- |
| C17 | The env flag is called both `FORCE_STATIC` and `VITE_FORCE_STATIC`. Use one name, and note that it is inlined at build time. | 237, 408, 675 |
| C18 | The class name is `.film-3d` in one place and `tier-3d` in another. | 619, 736 |
| C19 | The output folder is `dist/<route>` in one place and `dist/client` in another. Say how `vite preview` is pointed at `dist/client`. | 153, 158, 458, 501, 580, 875 |
| C20 | "A CSS gradient on an SVG `<rect>`" contradicts `<linearGradient>`. CSS gradients cannot fill SVG shapes. | 257, 644 |
| C21 | Still captures are listed as a user of labels, but are also said to be not needed. | 221, 444 |
| C22 | The OG image has two sources: `share.ogImage` and `/og/<slug>.png` in `headFor`. | 199, 560 |
| C23 | The quality ladder is described as 2 steps and also as 3 levels. How the detect-gpu tier reaches `quality.ts` is not stated. | 245, 821, 825 |
| C24 | Unlit text has two mechanisms: the `--bone-400` colour and a 15% mask. Say which applies where. | 256, 439 |
| C25 | Process terms are never defined: brief, owner answers, reconciliation, Technical Plan gate, Goldfish review, G0 audit. Link `concepts_brief.md` the first time it is mentioned. | 62, 113, 414 |
| C26 | Terms are used before they are defined: tiers, slab, cold-open assets, tolerance band. | 34, 64, 70, 87, 420 |
| C27 | The reference laptop is named only by its GPU. Add the model, CPU and screen resolution. | 40, 302 |
| C28 | The link targets for "Contact" and "Also built" are not specified. | 608 |
| C29 | "Skip the film" reloads "at the current label", but labels that are not projects have no URL. | 249 |
| C30 | It is unclear how `FilmHost` tells `TitleBlock` the current tier, and what "Play the film" does for reduced-motion users. | 609 |
| C31 | Branch coverage is required, but no coverage provider is listed in the dependencies. | 433, 905 |
| C32 | Lighthouse CI and `@netlify/plugin-lighthouse` are both named. Choose one, and say how the Slow 4G preset is set. | 299, 507 |
| C33 | The source `.docx` is a local path that reviewers cannot open, so the claims about the numbers cannot be checked. | 11, 415 |

## Overlap with Stage 5

Several of these findings were also raised in `zoom_out_report.md`:

* **C8** = ZO-M2 (navigation in the static tier)
* **C12** = ZO-M4 and IC-3 (labels over the 3D rail)
* **C13** = ZO-M3 (camera progress)
* **C9** = ZO-N3 (Lenis on touch devices)
* **C17** = ZO-N8 (env flag name)
* **C21** = ZO-N6 (still captures)
* **C14**, partly = ZO-N7 (analytics events)
* **C4**, partly = ZO-N1 (`warmup` act)
