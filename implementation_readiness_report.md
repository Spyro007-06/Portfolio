# Stage 9: Implementation Readiness Test (round 2)

* **Target:** `docs/designs/tolerance_portfolio.md`. DetailedRange is lines 493–654.
* **Date:** 2026-12-07
* **Reviewers** (all completed):
  * egm-implementation-readiness (implementation-readiness-standard)
  * egm-codebase-details (implementation-readiness-standard)
  * egm-style
* **GoldfishContext:** `concepts_brief.md`
* **Verdict:** Not implementation-ready yet, but much closer than round 1. Round 1 had 6 Blockers. This round has 2, and both are small decisions rather than missing design:
  * which files belong to which phase;
  * how the phone and desktop project list renders.

  After deduplication there are 17 Majors and about 20 Nits. Several overlap the Stage 7 and Stage 8 root causes. The codebase reviewer found the library claims consistent with what it knows (R3F `advance` in seconds, the Lenis wiring, drei props, the Vite SSR flags, Netlify header syntax, the GoatCounter CSP hosts). It had no network access, so nothing was checked against live docs.

IDs: IR = implementation readiness, CD = codebase details, SY = style. "Also" points to the earlier reports from this review: RC and M in `intermediate_zoom_out_report.md`, DC in `critic_report.md`, C in `comprehension_report.md`.

## 🔴 Blockers

| ID | Finding | Lines | Fix | Also |
| :-- | :-- | :-- | :-- | :-- |
| IR-1, CD-12 | **No file-to-phase map, so M1 can't build or pass its own exit check.** `entry-client.ts` always imports `./film/start`, which belongs to M2. `check-bundle.ts` checks chunks that don't exist yet. M1's `npm run e2e` includes `?film=2d` and M3 cases. | 495, 520–645, 372, 601 | Tag each of the 42 files M1, spike, M2 or M3. State M1's stand-ins: no film import, `?film` ignored, absent chunks skipped. List the spec cases each exit check runs. | RC-B |
| CD-1, IR-6 | **`boot.js` cannot open `<details>`.** It runs in `<head>`, before the body is parsed. With JavaScript off, desktop loses the project list, which breaks G1. | 572, 334 | Render a plain `<ul>` at ≥ 900 px and the `<details>` below that, switching with `display: none` media queries. Remove the task from `boot.js`. | DC-1-3, RC-B |

## 🟡 Major

| ID | Finding | Lines | Fix | Also |
| :-- | :-- | :-- | :-- | :-- |
| IR-4, CD-13 | **The geometry formula is wrong or missing.** `offsetTop` is not a document position. The sweep runs for the pin's whole `offsetHeight`, but the stage only sticks for `pin − stage` height. No file owns `labelToScroll`. | 244–247, 611, 636 | `docTop = getBoundingClientRect().top + scrollY` on non-sticky elements. Range = `[top, top + pin.offsetHeight − stage.offsetHeight]`, with the `.stage` height stated. Export `labelToScroll` from `nav.ts`. | RC-A, DC-1-6 |
| IR-5 | **`act_reached` never fires for project acts.** An element taller than two viewports never reaches 0.5 visibility. | 601, 361 | `rootMargin: "-50% 0px -50% 0px"`, `threshold: 0`. | DC-1-5 |
| IR-7 | **Skip/Play visibility is undefined, and Play does nothing in M1.** | 591, 601, 285–286 | Film tier → Skip. Static with `skipFilm` set and the film available → Play. Otherwise hide both. | C2, DC-1-19 |
| IR-2 | **Content decisions are left to the implementer:** slugs (which set URLs and OG file names), pipeline stages, gate index and rule text, kicker, context, year, which source line becomes the tagline or credits, and how far "long passages shortened" may go. | 576, 594 | Add a content table, or make an owner-approved `site.json` an M1 entry criterion. | M-3 |
| IR-3 | **Schema types are unset:** `year`, `figures.value`, `email` format, `alsoBuilt.link`, whether `gate.stage` counts from 0, OG lengths. | 578, 184–209 | Write the zod schema into the plan. Use `z.url({ protocol: /^https$/ })` and a regex for the résumé path (CD-15). | — |
| IR-8, CD-9 | **`check-bundle.ts` can't enforce the budgets from the manifest.** `boot.js` and the typeface JSON live in `public/`. The manifest keys and shared chunks are not mapped to budget rows. "Fails on chunk growth" has no baseline. | 586, 615, 345–348, 389 | Name the manifest key for each row, add `public/` files by path, count a shared chunk in every row that imports it, and drop the growth claim. | — |
| IR-9, CD-2, CD-3 | **Build and dev glue is unspecified.** `prerender.ts` names no template source, no server-bundle import and no placeholder strings. In dev with `appType: "mpa"`, `/work/<slug>/` returns 404 before `transformIndexHtml` runs. | 526, 531, 584–585 | Spell out the prerender steps. Use a `configureServer` middleware that serves `index.html` for every route (Vite's SSR-guide pattern). | ZO-M1 (an SSG would remove this) |
| CD-4 | **A failed `import("./film/start")` is not caught.** | 601, 608 | Add `.catch(() => capTier("static", "load_error"))` in `entry-client.ts`. | C13 |
| CD-5 | **Clock start order is wrong.** `startClock({ r3fAdvance })` runs before `film3d` (which supplies `advance`) is imported. | 608, 610, 619 | Import the film module first, or have `startClock` return `setAdvance(fn)`. | — |
| CD-6 | **`--light-x` cannot drive a `<stop offset>`.** | 595, 298 | Translate the gradient `<rect>` with a CSS transform, or tween the attribute with GSAP. | DC-1-10 |
| CD-7 | **The lean quality level renders the name black.** Metalness 1 with no environment reflects nothing, and an emissive strip lights nothing. `anisotropy` exists only on `MeshPhysicalMaterial`. | 325, 514, 620 | At the lean level keep `<Environment frames={1}>`. Name the material. (Moot if RC-C's single-level fix is applied.) | RC-C |
| CD-8 | **`npm run typecheck` will fail.** `types: ["vite/client"]` excludes the Node types used by the scripts and configs. | 530 | Add `"node"` or a separate `tsconfig.node.json`. State `moduleResolution: "bundler"` and the `paths` setting for the `@/` alias. Also fold in IR-12: ESLint 9 needs `ignores: ["dist/**"]` and browser globals for `boot.js`. | — |
| CD-10 | **GoatCounter sends nothing in the tests.** `count.js` skips counting on localhost by default, and `**/count*` also intercepts `count.js` itself. | 604, 638, 642 | Intercept `https://gc.zgo.at/count.js` and serve a stub that records `goatcounter.count` calls. Assert on those calls. | — |
| CD-11 (unverified) | **The Lighthouse plugin may audit the built folder, not the preview URL.** With `fail_deploy_on_score_thresholds` it may run in `onPostBuild` and gate production deploys too. A threshold of 0.9 in a build container is noisy. | 557–570, 372, 652 | Confirm this in the plugin's README. Reword the claim and decide whether production deploys are gated. | SY-4 |
| IR-10 | **Test harness gaps.** LCP cases tagged only `@lcp` also run in `npm run e2e` (tag them `@perf @lcp`). Exact Slow 4G numbers are missing (150 ms RTT, 1.6 Mbps). Missing cases: `contact_click`, `act_reached`, the copy button, the `load_error` and `perf` caps, `?film=` removal, `popstate`, CLS per tier, unknown `/work/x/` paths and unknown `?film` values. | 632–644 | Add the tags, numbers and cases. | — |
| IR-11 | **No step updates the plan after the spike.** Files 33–37 are provisional. | 617–623, 326 | Make "plan amended with spike results and re-reviewed" an M3 entry criterion. | — |
| SY-1 | **The film order says "the order of the content audit table", but the brief has two different orders.** "Wording kept; long passages shortened" contradicts itself. | 576 | List the order explicitly. "Copy reuses source wording; long passages are cut, not reworded." | — |
| SY-2 | **17.5 ms here against 16.7 ms in the brief, with no explanation in this range.** | 644 | Cross-reference G4's jitter note. | SY-1-10 |
| SY-3 | **"Components use no `style=`" is stated as fact, and nothing enforces it.** | 570 | Make it a rule ("must not"), or add a lint rule or test. | — |
| SY-4 | **"Any failure fails the deploy" sits next to tests that don't run in the build.** | 649–652 | "Unit, lint, typecheck and e2e run locally before each push; they do not block the deploy." | CD-11 |

## 🟢 Nits

| ID | Finding | Lines |
| :-- | :-- | :-- |
| CD-14 | Use `PerformanceMonitor`'s built-in `flipflops` and `onFallback` instead of counting by hand. | 325, 623 |
| CD-16 | Several dev dependencies have no major version. In December 2026, Node 22 may be in maintenance and Vite 8 / Vitest 4 may be current (unverified). `@types/three` must match `three`. | 499–501 |
| CD-17 | The path of Playwright's bundled `chrome.exe` changes with each upgrade, so the GPU setting must be reapplied. Note it in the README. | 470, 645 |
| CD-18 (unverified) | Headless WebGL2 may need `--enable-unsafe-swiftshader`. | 641–642 |
| CD-19 (unverified) | `lenis.scrollTo` may ignore `scroll-margin-top`. Pass `offset: -64`. | 255, 597 |
| CD-20 | Line 9 says the source export "is committed", but L495 says every file is new and L577 creates it. | 9, 495, 577 |
| CD-21 | "The stylesheet": which files, in what order, loaded through which entry? | 532 |
| IR-13 | `public/fonts/` and `public/og/*.png` should name exact files (the preloads depend on them). Pick one typeface converter. Name who supplies the OG images and the résumé. | 627–628 |
| IR-14 | How jsdom loads `boot.js`, given its side effects. | 572, 634 |
| SY-5 | The success metric has no threshold or decision (round 1 declined a numeric target). | 654 |
| SY-6 to SY-12 | Wording: the three.js reason, the Tailwind reason, "natural" (say content height), the unexplained 10% of the light sweep, "slash-tolerant", "fails on any chunk budget", "the entry reveals", the CSS sentence that covers four files. | 500–601 |
| SY-13 | `labelToScroll` is not exported by any file. `@lcp` and "mobile profile" are undefined. The converter choice is open. | 627, 636, 644 |

## Not checked

* Live docs and registries (no network): current release lines, the Lighthouse plugin's run phase, `vite preview` serving directory indexes, headless WebGL behaviour, and whether Archivo and Plex cover the glyphs `→ ≥ ≤`.
* `content/source/About-Tharun-BL.md`, which doesn't exist yet.
* Whether the CSP holds once the real GoatCounter script loads.
