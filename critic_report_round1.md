# Stage 7: Critic Review

* **Target:** `docs/designs/tolerance_portfolio.md`, FeatureRange (lines 1–426)
* **Date:** 2026-12-07
* **Round:** 1
* **Reviewers:**
  * egm-design (standard: feature-spec-standard): completed
  * egm-structural (standard: feature-spec-standard): completed
  * egm-style: completed
* **GoldfishContext:** none
* **Verdict:** Needs revision. There are 2 Blockers. After deduplication across the three reviewers there are 16 Major findings and 19 Nits.

Finding IDs use the form `<reviewer>-1-<n>`, where DC = design critic, ST = structural, SY = style. Where two or three reviewers raised the same issue, one consolidated row lists all of their IDs. **Seen before** points to earlier stage reports (ZO = `zoom_out_report.md`, IC = Inventive Catalyst, C = `comprehension_report.md`).

## 🔴 Blockers

| ID | Finding | Lines | Fix | Seen before |
| :-- | :-- | :-- | :-- | :-- |
| DC-1-B1 | **Scroll geometry is undefined.** Layer 1 is natural-flow HTML, but the act manifest derives scroll ranges from weights, and one ScrollTrigger maps the whole page height to the timeline. The doc never says whether section heights come from the DOM or from the weights, or how the 2D film's per-project "pin" works under a single ScrollTrigger. As a result, `labelToScroll()` has no defined way to turn a label into a pixel position. Tiers, deep links, focus handling and fallbacks all depend on it. | 142, 209–228, 276 | Add a "Scroll geometry" subsection and pick one model: (a) act lengths are measured from the DOM, and weights only shape timing inside each act; or (b) each act's section gets a spacer `weight × viewport height` with its content pinned inside it, and `labelToScroll` reads positions from the DOM. Say that pins are tweens inside the master timeline. Cover the handover from the static layout to the film layout, and what happens on resize. | ZO-M3, ZO-M6, C13 |
| ST-1-1, DC-1-M1 | **No Risks & Mitigations section, and no security coverage.** Risks are scattered across the doc. Nothing covers CSP or third-party scripts, spam harvesting of the public `mailto:`, keeping AGPL `@theatre/studio` out of the bundle, a late spike failure, the AHAL AI NDA, hydration flicker, or the 5-project cap. | whole scope; 244–248, 397, 405 | Add `## Risks & Mitigations` as a table: Risk, Type, Likelihood/Impact, Mitigation, Owner/Trigger. Seed it with the items above, plus detect-gpu misclassification, WebGL context loss, and analytics being blocked. | — |

## 🟡 Major

| ID | Finding | Lines | Fix | Seen before |
| :-- | :-- | :-- | :-- | :-- |
| DC-1-M2 | **`detect-gpu` makes a third-party CDN request at runtime.** This conflicts with the privacy NFR and the CSP. The doc also never checks whether the Iris Xe laptop actually scores tier ≥ 2. | 239, 405 | Self-host the benchmarks with `benchmarksURL`. Record the Iris Xe's tier as a measured fact. Budget the time this check takes. | ZO-M1, IC-1 |
| DC-1-M3 | **The light mask is untested and costly.** Unlit text at about 15% opacity fails contrast, and axe checks only the static tier. Animating `mask-image` repaints every frame, which risks G5 on phones. "Once lit, stays lit" has no latch, so a scrubbed timeline un-lights text when scrolling back up. | 256, 297–305 | Run axe on `?film=2d` and `?film=3d`. Light text that has focus or is a find-in-page match. Apply the mask only to elements near the viewport. Specify a one-time "lit" class. | ZO-M7 |
| DC-1-M4 | **The "≥ 1 number per project" rule may be impossible.** The Problem section says no project has an outcome number, yet the schema requires one and fails the build without it. | 19, 46, 192 | Define "number" as a metric, scale or parameter. Point to the content audit that confirms each project has one, or document an exception. | — |
| DC-1-M5 | **The budget table has gaps.** No budgets for the 2D chunk, the motion chunk, the typeface JSON, the cold-open assets, or video bytes. No CLS or INP budget. Lighthouse mobile only ever measures the 2D tier. | 298–305 | Add those rows. Add CLS ≤ 0.1 across the film takeover. Add a Lighthouse desktop run with `?film=3d`. | ZO-M6 |
| DC-1-M6, SY-1-5 | **G4 is a release blocker but can't be reproduced.** "Reference laptop" has no model, resolution, DPR, refresh rate or browser recorded. A 120 Hz panel changes the sampler. The gate is manual, and the doc doesn't say so. | 40, 302, 404 | Name the device and its configuration. State that G4 is a manual gate with recorded results. Fix the viewport and DPR used. | IC-4, C27 |
| DC-1-M7 | **Deep links, Back and duplicates.** With JavaScript off, `/work/<slug>` opens at the top of the page. With JavaScript on, it jumps after hydration. Back restores a label, not a scroll position. Six URLs serve the same page body. | 34, 283, 285 | Add a small inline pre-paint scroll script to each project route. Store `{label, scrollY}` in `history.state` and set `scrollRestoration = 'manual'`. Make each route canonical to itself, with its own lead text. | ZO-N9 |
| DC-1-M8 | **The mid-visit downgrade is underspecified.** The doc doesn't define how Lenis, ScrollTrigger and the masks are torn down without a reload, whether the downgrade is remembered for the session, or why `webglcontextrestored` is ignored. | 105, 246–247 | Define one `teardown(tier)` contract that saves the current label and restores it after layout. Store the downgrade in `sessionStorage`. Decide what happens on context restore. | IC-2, IC-7 |
| DC-1-M9, ST-1-6 | **Alternative F (Astro) gives no concrete reason for rejection.** E and F cite an unlinked "Technical Plan gate". H is deferred, but its label says "Rejected". | 351, 357, 369 | Rewrite F's reason around the cost of sharing one GSAP clock across islands, versus pre-rendering meeting G2 anyway. Change H's label to "Reason for Deferral". | — |
| DC-1-M10 | **G11 has no baseline or target.** | 53, 309 | Use the first 4 weeks after M1 as the baseline, and set a target relative to it. | — |
| ST-1-3, SY-1-1 | **"Option A" points nowhere.** "Technical Plan gate (Option A)" and "the flicker named under Option A" are easily confused with Alternative A ("Film first"), and the flicker is never described. | 115, 169, 323 | Say "the pre-render option (chosen over Alternatives E and F)", and describe the hydration-mismatch flicker inline. | C2 |
| ST-1-4, SY-1-2 | **"G1 spike" clashes with goal G1.** The spike tests G4. "G0 content audit" adds a third use of the letter G. | 317, 333, 393, 414 | Rename it "3D spike" everywhere. | C3 |
| ST-1-5 | **Release labels are inconsistent.** "v1" is never defined, and "v1.1" is used before it is defined. | 40, 61, 64, 318, 365, 393 | Define M1, v1.1 (= M3) and v2 once, near Goals. Replace "v1" with one of them. | C1 |
| ST-1-2 | **Additional Resources and Future Improvements are nested under the NFR section.** | 402, 412, 418 | Promote both to `##`. | — |
| ST-1-7 | **Key sources can't be reached.** The `.docx` is on a local drive, `concepts_brief.md` is not linked, and URLs are in backticks instead of links. | 11, 113–118, 268, 414–416 | Link the brief by relative path. Commit an export of the source document. Write URLs as Markdown links. | C25, C33 |
| SY-1-3, ST-1-12, DC-1-N3 | **The kill-switch flag has two names.** It appears as `FORCE_STATIC` and as `VITE_FORCE_STATIC`. G12 says "without a code change", but the flag is baked in at build time and needs a redeploy. | 54, 237, 408 | Use `VITE_FORCE_STATIC` everywhere and write "env var + redeploy". | ZO-N8, C17, IC-6 |
| SY-1-4, ST-1-13, DC-1-N1 | **"No Lenis on touch devices" contradicts "Lenis runs with `syncTouch: false`".** | 278 | Rewrite as: "Lenis runs with `syncTouch: false`, so touch scrolling stays native." | ZO-N3, C9 |
| SY-1-6 | **Overclaim: "the light stops at that check".** Only some projects have a gate. | 15 | Rewrite as: "Where a project has a confidence check, the light stops at it." | C5 |
| SY-1-7 | **"Procedural materials look cheap" can't be tested as a trigger.** | 393 | Rewrite as: "If the owner rejects the cold-open material at the 3D spike review…" | — |
| SY-1-8 | **"No consent banner needed" is a legal claim with no support.** | 405 | Ground it in GoatCounter's behaviour (no cookies, no personal identifiers), and note that it should be rechecked if the provider changes. | — |

## 🟢 Nits

| ID | Finding | Lines |
| :-- | :-- | :-- |
| DC-1-N2 | GSAP's ticker `time` is in seconds, but `lenis.raf` and `advance` expect milliseconds. Write `time * 1000`. | 226 |
| DC-1-N5 | The `focusin` scroll competes with the browser's own scroll-into-view. Specify `preventScroll` or a debounce. | 291 |
| DC-1-N6 | Before M1 deploys over the old site: make the redirects and an archive of the old site entry criteria for M1. | 73, 407 |
| DC-1-N7 | "Hidden `<h1>`" should say *visually* hidden, and only in the 3D tier. | 58 |
| ST-1-8 | Use the standard's section names: "Problem Statement" and "Proposed Architecture". | 17, 107 |
| ST-1-9 | The goal groups are bold text. Make them `###` headings. | 32–50 |
| ST-1-10 | Code blocks tagged `ts` contain pseudo-code. Tag them `text`. | 175, 211 |
| ST-1-11 | "Optional, not rejected" breaks the alternatives format. Move it to Future Improvements. | 395–398 |
| ST-1-13b | "Reconciliation" is never defined. | 63 |
| ST-1-14 | Horizontal rules are used inconsistently, the box diagram looks misaligned, and "file 38" is not an anchor link. | 7, 125–139, 309 |
| SY-1-N1 | "Strong on engineering but invisible as frontend craft" is subjective. Rewrite as a factual statement. | 19 |
| SY-1-N2 | "Recruiters spend under a minute" has no source. Mark it as an assumption to check against G11 data. | 21, 327 |
| SY-1-N3 | "ordinary, fast, readable": "fast" is already measured by G2. | 13 |
| SY-1-N4 | "No recordings are needed" contradicts the open question about recordings. | 28 vs 71 |
| SY-1-N5 | "Honest" is a value word. Use "accurate", and say what it tells visitors. | 46, 205 |
| SY-1-N6 | Metaphors and buzzwords: "the brand", "memorable", "high visual ceiling". | 253, 332, 337 |
| SY-1-N7 | "Brief" and "reconciliation" are labels a new reader can't resolve. | 62, 113–118 |
| SY-1-N8 | "Purple gradients" sits in a motion list. The "Visible frame" bullet is about interactivity, not the frame. | 66, 292 |
| SY-1-N9 | "Rejected by author" is repeated 11 times. State it once under the heading. | 327–393 |

## Not checked

Lines 427 onward were out of scope. Reviewers had neither `concepts_brief.md` nor the source `.docx`, so DC-1-M4 (whether every project has a number) could not be verified. The box-diagram alignment (ST-1-14) was counted by eye.
