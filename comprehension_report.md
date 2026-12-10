# Stage 6: Comprehension Test (round 2)

* **Target:** `docs/designs/tolerance_portfolio.md`, revision 2. FeatureRange is lines 1–492 and DetailedRange is lines 493–654.
* **Date:** 2026-12-07
* **Reviewer:** egm-comprehension. It had no document standard and no context files, so this tests whether the document makes sense on its own.
* **Result:** No Blockers: the reviewer could paraphrase both ranges. There are 3 Majors and 12 Nits, down from 16 Majors in round 1.

## Paraphrase of FeatureRange (lines 1–492)

**What this proposes.** A new portfolio for a second-year AI/Data Science student who wants frontend roles at design-led studios. It replaces his current Netlify site at the same URL.

* The base is a pre-rendered static HTML page that every visitor gets first. It holds all the content. A corner "title block" shows name, role, the project list and contact links from the first screen.
* On top sits an optional scroll-driven "product film" in one of two forms:
  * a WebGL/R3F version for capable desktops: a camera moves through a dark studio while a strip light sweeps over pipelines of procedurally generated "machined parts";
  * an SVG/GSAP version for phones and for browsers without WebGL2.
* Reduced-motion visitors and anyone who presses "Skip the film" get the static page.
* The theme is "tolerance". In the two projects that have a confidence check (Voice RAG and Financial Agent), the light pauses on that check.

**How it is built.**

* React runs only at build time (`renderToString`).
* One JSON content file, validated by zod, feeds all tiers.
* The DOM is the only source of scroll positions, and CSS sets each act's length.
* A blocking `boot.js` picks the tier before first paint. After that, a tier changes only through a reload that keeps the visitor's place. Four things trigger a reload: skip/play, a poor frame rate, WebGL context loss, and a chunk failing to load.
* Navigation, analytics (GoatCounter, cookie-free) and accessibility are plain TypeScript in Layer 1.

**Release order.**

* M1 ships the static page only.
* M2 ships the 2D film, reachable only with `?film=2d`. A throwaway 3D spike runs alongside it to test feasibility.
* M3 ships the 3D film and turns on automatic tier choice.

Budgets for LCP, CLS, JS size and p95 frame time are release blockers. If the spike fails, desktops get the 2D film.

**How the existing system works, per this document.** An older portfolio runs at tharunblportfolio.netlify.app on Netlify. Some of its URLs may have inbound links; which ones is an open question. All copy comes from his `About-Tharun-BL.docx`, exported to Markdown. No code exists yet for the new site. Netlify's deploy history is the rollback route, including back to the old site.

## Paraphrase of DetailedRange (lines 493–654)

**Project setup.** A new Node 22 / Vite 7 / React 19 project with pinned major versions. The plan fixes:

* the typefaces: Archivo and IBM Plex Mono, self-hosted and subset;
* a five-colour palette, styled with plain CSS;
* a table of starting tuning values: act lengths, sweep share, rail spacing and material parameters.

`netlify.toml` sets the build, cache headers, a strict CSP that allows only GoatCounter as a third party, and Lighthouse thresholds.

**Files.** About 42, listed by responsibility:

* **Setup:** `boot.js` holds the tier table and exposes `__decideTier` for tests.
* **Content:** `site.json`, the zod schema, and a typed import that keeps zod out of the bundle.
* **Build:**
  * routes and the SSR entry;
  * `prerender.ts`: validates content, writes per-route HTML and the sitemap, and fails if a route lacks its `<h1>` or `mailto:` link;
  * `check-bundle.ts`: fails on chunk budgets.
* **Layer 1:** components and CSS, used at build time only.
* **Entry modules:** entry, nav, tier and analytics.
* **Motion core:** start, acts, clock (the GSAP ticker drives Lenis and R3F's `advance`) and the pixel-based master timeline.
* **2D film:** act builders.
* **3D film:** a `createRoot` canvas, Studio, NameMesh, PipelineRail and the quality levels. All of it is provisional until the spike.
* **Assets and tests:**
  * fonts, OG images and the résumé;
  * unit tests: schema, tier table, routes, timeline geometry and contrast;
  * Playwright specs: e2e, a11y, fallback and perf;
  * a README.

**Verification.** `build`, `test`, `lint`, `typecheck` and `e2e`, with the Lighthouse gate. Then a manual `perf` run on the reference laptop, and after launch, a comparison of contact clicks per visit.

## Findings

### Blocker

None.

### Major

| ID | Finding | Lines | Suggested fix |
| :-- | :-- | :-- | :-- |
| C1 | **The spike-failure fallback is attributed to Alternative B, but B is described differently.** Line 378 says the fallback is "the same 2D film on all devices, with no 3D code shipped". Alternative B is "a conventional sectioned scroll site with WebGL accents". A reader cannot tell which one ships. | 378, 401–405 | Rename the fallback "2D film everywhere" and drop the reference to B, or rewrite B to match the fallback. |
| C2 | **The skip/play button doesn't work before M3.** While `AUTO_TIER` is false, every visitor without `?film` gets the static tier. Yet the entry reveals the button, and G12 promises "Skip the film" to everyone. The reload also removes `?film=`, so "Play the film" on `?film=2d` reloads into the static tier. `tiers.spec.ts` "play restores" therefore cannot pass in M2. | 69, 266–277, 285–291, 591, 601, 641 | State the button's visibility and label for each tier and milestone. Hide it while `AUTO_TIER` is false, or keep `?film` on a play reload. |
| C3 | **`tier_served` is sent only for film tiers,** although the analytics table says "once per page load". As a result, static visits (every visit in M1 and M2) never record a tier, which weakens the M1 baseline. | 68, 360, 601 | Send it for every tier, including static. |

### Nit

| ID | Finding | Lines | Suggested fix |
| :-- | :-- | :-- | :-- |
| C4 | "EGM review", "Goldfish review" and "review RC-1 / RC-3" are not defined, and the report files are not linked. | 4, 130, 132, 477, 480 | Expand EGM once. Link the reports by relative path. Name the report that RC-1 and RC-3 come from. |
| C5 | Projects are named without saying what they are. HH Goa 2026 is never described, and the order depends on it being "most frontend-led". No reason is given for leaving out the Placement Preparation Platform. Bhoomi's "0.70 / 0.45" and Musify's "−1…1" are unexplained. | 215–225 | Add a one-line description of each project and the reason for the exclusion. |
| C6 | "Fixes the film's contents for M1", but M1 has no film. | 213, 21 | Say it fixes the content for M1 and the film order for M2 and M3. |
| C7 | Label coverage is inconsistent. The `work` act has no label of its own, and `credits` has two labels but no `credits` label. It is unclear what `act_reached` emits for those acts. | 229–236, 361, 590 | List exactly which elements carry which labels, and which label `act_reached` reports for each act. |
| C8 | `kicker`, `plainWords`, `now` and `availability` are never explained. | 186–200 | Add a short comment for each. |
| C9 | "First 80% / 10% of the project's act" is ambiguous: does the gate hold fall inside the 80% or after it? | 511 | Spell out the timing for a gated act and for an ungated act. |
| C10 | In M1, `boot.js` still honours `?film=2d/3d`, but no film chunk exists yet. | 266, 372 | Say that `?film` is ignored in M1, or that it falls back through `load_error`. |
| C11 | `offsetTop` is measured from `offsetParent`, not from the top of the document. `scroll-margin-top: 4rem` also makes `scrollIntoView` and `labelToScroll` land in different places. | 244, 597 | Define document offset as `getBoundingClientRect().top + scrollY`, and say how the scroll margin is applied. |
| C12 | `--light-x` is set "on the act's section", but each project article has its own sweep. | 295, 311 | Make each project article a sweep target with its own `--light-x`. |
| C13 | Nothing handles a failure of the entry's own `import("./film/start")`. | 601, 608 | Put the `load_error` cap in the entry's catch. |
| C14 | "The folder holds only…" doesn't say which folder. | 495, 9 | Name the folder. |
| C15 | It is unclear whether the "Jump to <project>" link stays visible when JavaScript is on. | 256, 594 | State what it does when JavaScript is on. |

## Overlap with Stage 5

* **C5** relates to ZO-M2: the project content is thin.
* **C14** matches ZO-N5: the folder inventory.
* **C3** affects ZO-N2: the analytics simplification.

## Not checked

This was a self-containment review only. The reviewer did not check library APIs (R3F `advance` units, the Lighthouse plugin's inputs, Lenis options).
