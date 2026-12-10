# Stage 9: Implementation Readiness Test

* **Target:** `docs/designs/tolerance_portfolio.md`, DetailedRange (lines 427–914), unchanged since Stage 5
* **Date:** 2026-12-07
* **Round:** 1
* **Reviewers:**
  * egm-implementation-readiness (standard: implementation-readiness-standard): completed
  * egm-codebase-details (standard: implementation-readiness-standard): completed. It had no web access, so library claims marked *unverified* come from the reviewer's recall.
  * egm-style: completed
* **GoldfishContext:** none
* **Verdict:** **Not implementation-ready.** After deduplication there are 6 Blockers, 21 Major findings and about 35 Nits. An engineer would still have to decide the 3D act choreography, the scroll geometry, static-tier navigation, the CSP and the dependency versions. Three Blockers (B4, B5 and B6) would fail silently: they pass the build and the unit tests and only show up for real visitors.

IDs: IR = implementation readiness, CD = codebase details, SY = style. **Seen before** refers to earlier reports: ZO/IC for Stage 5, C for Stage 6, DC/ST/SY for Stage 7 and RC/M for Stage 8.

## 🔴 Blockers

| ID | Finding | Lines | Fix | Seen before |
| :-- | :-- | :-- | :-- | :-- |
| B1 = IR-B1, CD-M1, CD-M10 | **Navigation breaks the static tier and the chunk boundary.** `navigation.ts` calls `lenis.scrollTo(labelToScroll())` "in the static tier", which has no Lenis and no timeline. `FilmHost` (entry) always mounts it, so a static import pulls gsap and lenis into the entry chunk, which breaks line 483 and puts the 170 KB budget at risk. `clock.ts`, `timeline.ts` and `light.ts` are not assigned to any chunk, so film3d silently depends on the film2d chunk. | 483, 724, 728, 746 | Split the module in two. `navigation-core` sits in the entry with no Lenis or GSAP: it uses `pushState`, `scrollIntoView` on `[data-label]`, `popstate` and `focusin`. A `scrollTo` adapter is registered by the film once it mounts. Add a shared `film-core` chunk for gsap, lenis and `src/film/**`. | ZO-M2, C8, RC-1 |
| B2 = IR-B4, CD-M3 | **Scroll length and pinning are undefined or contradictory.** `min-height` "from act weight" has no unit. The 2D builder "pins" articles, which needs a ScrollTrigger per element (forbidden by spec line 228), and `pinSpacing` breaks the weight-to-height mapping. `warmup` is never defined. | 684, 708, 757 | State `min-height = weight × 100svh` (or another chosen unit). Pin with CSS `position: sticky` inside tall sections. Define `warmup` or delete it. | DC-1-B1, RC-1, ZO-N1 |
| B3 = IR-B3, CD-M15 | **The 3D film has no act builders, no world layout and no rule for aligning labels.** `film3d` never calls `buildMaster`. `cameraHandoff` values, rail positions, studio scale and viewing poses are all missing. Sampling the camera curve from global progress misaligns it with the acts. CSS-positioned labels cannot follow a 3D projection. The mapping from `light.x` to world space is undefined, and so is which SVG parts are hidden under `.tier-3d`. | 686, 763–807 | Add 3D builders: per-act `light.x` tweens and label reveal timing. Add a world-layout table, with placeholders marked "art-tuned in M3". Map the camera per act segment. Use drei `<Html>` for every stage label, or hold the camera still while a rail is lit. List the hidden SVG parts. | ZO-M3, ZO-M4, IC-3, C11–C13, RC-2 |
| B4 = CD-B1 | **R3F `advance()` gets milliseconds but expects seconds.** Under `frameloop="never"`, passing `t*1000` makes every `useFrame` delta about 1000× too large, which breaks damping and `PerformanceMonitor` timing. *Silent failure.* | 696, 769 | Call `r3fAdvance(t)` with seconds and keep `lenis.raf(t*1000)`. Re-check against the R3F version you pin (*unverified for R3F 10*). | Not raised before |
| B5 = CD-B2 | **`<Environment>` built from `<Lightformer>`s renders once by default (`frames={1}`).** The moving strip light would never update its reflection, so the site's central visual effect would not work. *Silent failure.* | 779 | Use `<Environment frames={Infinity} resolution={256}>` at quality 3, and include the 6-face cube render in the frame-time budget. At quality 2, lower the resolution or re-render only while `light.x` is changing (*unverified API*). | Not raised before |
| B6 = IR-B2, CD-B3 | **`detect-gpu` fetches its benchmarks from unpkg, which the CSP blocks**, so every desktop gets 2D. The CSP string itself is not written out: `script-src`, `connect-src`, `img-src`, `style-src` (including SSR `style=`), `media-src`, `font-src`, `worker-src` and the Permissions-Policy are all undecided, and so is the GoatCounter site code. *Silent failure.* | 506, 675–676, 831 | Either drop `detect-gpu` (RC recommendation) or self-host its benchmarks. Write the exact `netlify.toml` header lines, including `gc.zgo.at` and `<code>.goatcounter.com`. | ZO-M1, IC-1, DC-1-M2 |

## 🟡 Major

| ID | Finding | Lines | Fix |
| :-- | :-- | :-- | :-- |
| IR-M1, CD-M6 | The link schema rejects valid content (`note`, `/resume.pdf`). `SkillCallout` has no `group` field, though the page shows 4 groups. The content model says "illustrative" but must be implemented "exactly". Several types are unstated. The zod major version and `.superRefine` checks for uniqueness and `gateStage` are missing. | 173, 534, 543, 626, 651 | Apply the https rule only to github, linkedin, code and live. Make `resume` root-relative. Add `group: enum[4]`. Pin a zod major and give a typed sketch. |
| IR-M2 | The ≥1-number rule may be impossible to meet. | 192, 540 vs 19 | List each project's number in the plan, or define a fallback. *(Also C5, DC-1-M4, RC-4.)* |
| IR-M3 | `.lit` means "dimmed" in CSS but "highlighted" in the 2D builder. The masked selectors, the `bindLightToCss` target, and how `.done` latches under a scrubbed timeline are all unspecified. | 665, 715, 757 | Rename the stage state to `.stage-on`. List the masked selectors. Set `--light-x` per act container. Add `.done` with `tl.call()` and never remove it. |
| IR-M4 | Label fractions inside acts are not given. "Also built" and "Contact" have no `href` or `id`. | 558, 600, 608, 705 | Give the full list of labels with their fractions. Use `#also-built` and `#contact` and map them to labels. |
| CD-M2 | `labelToScroll` is hand-written, but ScrollTrigger already provides `st.labelToScroll()` (*unverified min version*). | 707 | Use the built-in method. *(This changes if RC-1's DOM-based geometry is adopted.)* |
| IR-M7, CD-M4, CD-M5 | The perf fallback contradicts the spec: `flipflops={3}` counts reversals, not 3 s at level 1. No `bounds` are given. The start level is undefined when `?film=3d` is forced. `up()` logs `quality_down`. It is not stated how a level reaches the dpr (`setDpr` or the `factor` argument) or the Environment resolution. | 770, 821–825 | Pick one rule. Give the bounds. Have `selectTier` return `{tier, gpuTier?}` and default to level 2. Specify how each level is applied. |
| CD-M7, SY-2 | Vite does not run modules, so `SiteSchema.parse` does not run during `vite build`. It first runs in prerender. It also ships zod (~13 KB gz) to the client and re-parses on every view. | 549 | Validate in `prerender.ts` and the unit test. `content/index.ts` exports JSON typed with `z.infer`. |
| CD-M8, IR-M11 | `"type": "module"` is missing, so the SSR bundle may be emitted as `.mjs` and the prerender import fails (*unverified*). | 459, 579 | Add `"type": "module"` to `package.json`. |
| CD-M9, IR-M11 | Dependencies are incomplete and unpinned. Missing: `@types/react`, `@types/react-dom`, `@types/three`, `@types/node`, `eslint-plugin-react-hooks`, `@eslint/js` and `jsdom`. React 19 needs R3F 9.x and drei 10.x. Vite 8 may deprecate `manualChunks` (*unverified*). | 432–433, 475, 483 | Pin the major version of every package. Choose a Vite major and the matching chunking API. |
| CD-M11 | `/fonts/*` is marked immutable for a year, but the filenames are not hashed. The HTML cache rule is redundant. The `NODE_VERSION` key path is wrong. | 502–506 | Mark only `/assets/*` immutable. Give fonts a one-week max-age or versioned names. Drop the HTML rule. Use `[build.environment] NODE_VERSION`. |
| CD-M12, IR-M13 | Lighthouse plugin: deploy previews are `noindex`, so an SEO score of 1.0 fails there (*unverified*). Thresholds do not fail the deploy unless `fail_deploy_on_score_thresholds` is set (*unverified*). LCP and total-byte-weight are never asserted. | 507 | Write out the exact `[[plugins]]` TOML. Add assertions on the LCP and byte-weight audits. State which context (preview or production) the SEO check runs against. |
| CD-M13, IR-M6 | Netlify redirects `/work/x` to `/work/x/`, so `routeToLabel` misses and hydration can mismatch. No site origin is defined for canonical, OG and sitemap URLs, and relative `og:image` breaks link previews. | 558, 560, 571, 581, 880 | Normalise trailing slashes. Define `SITE_ORIGIN`. Make all OG, canonical and sitemap URLs absolute. |
| CD-M14, IR-M5, SY-5 | Analytics events are lost: `tier_served` fires before the idle-loaded script exists. `value` is discarded. pushState navigations record no pageview. `act_reached` is attributed to the wrong module. `contact_click` sources are incomplete. `quality_down` is used with three meanings. | 572, 737, 745, 824, 832–834 | Queue events until `count.js` loads. Encode the value in the path. Count pageviews after `pushState`. Fire `act_reached` once per act per view, from the timeline. List all contact sources. Use `tier_down`, `quality_down` and `quality_up`. *(Also C14; Stage 8 recommends cutting the event list.)* |
| IR-M8 | The downgrade teardown is unspecified: who kills the ScrollTrigger, and whether heights, `.done`, masks, the tier class and the GL context are removed. | 698, 739–745 | An ordered teardown checklist, or Stage 8's RC-3: set a tier cap and reload. |
| IR-M9 | Interfaces between components are undefined: how TitleBlock learns the tier, how film3d reaches `downgrade`, how the label survives a skip reload, and what the button does under reduced motion. | 609, 739, 770 | A `FilmContext {tier, downgrade}`, the label kept in `sessionStorage`, and the button hidden under reduced motion. |
| IR-M10 | The phone title block hides the project list, which conflicts with G1. | 611 vs 34 | Decide with the author. *(Also C15.)* |
| IR-M12 | There are no per-milestone phases. Files are not mapped to M1, M2, the spike and M3. M1 "Layer 1 only" conflicts with `App` mounting `FilmHost`. There is no plan for falling back to Alternative B. | whole range | Add a phase table: the files, stubs and verification command for each milestone. *(Also RC-2.)* |
| IR-M13 | The test plan does not observe its own assertions. `vite preview` serves `dist`, not `dist/client`. The `webServer` command and port are missing. There is no hook to observe `context_lost`. There are no tests for the 3D-to-2D fallback, the prerender assertions or `localStorage` failure. | 875, 883, 900–910 | Run `vite preview --outDir dist/client`. Intercept `**/count*` with `page.route`. Add the missing specs. |
| CD-M16 | The perf gate fails because of frame jitter: on 60 Hz, rAF deltas sit around 16.67 ms, so p95 ≤ 16.7 ms fails even on a clean run. Headless rAF is not vsync-accurate. The Windows GPU preference must point at Playwright's bundled `chrome.exe`. | 888, 909 | Run headed. Assert p95 ≤ 17.5 ms, or "≤ 1% of frames above 20 ms". Document the exe path. |
| SY-1 | "Swapping analytics means editing one file" is false: the CSP in `netlify.toml` also changes. | 443, 506 | Name both files. |
| SY-3, SY-4 | "Word for word" contradicts "trimmed". The source `.docx` is missing from the folder inventory. | 448, 522 | Clarify the copy rule and give the path of the `.docx`. |
| SY-7, SY-8, SY-9 | The reference hardware is named three ways and never defined. The coverage requirement has no tool. The success metric has no target. | 433, 889, 897, 905, 909–910 | Define the reference laptop once. Either add `@vitest/coverage-v8` or say coverage is reviewed by hand. *(Stage 8 recommends declining both the coverage requirement and the numeric target.)* |

## 🟢 Nits (grouped)

* **CSS, HTML and fonts:**
  * Font preloads need `as="font" type="font/woff2" crossorigin`.
  * `.film-3d` should be `tier-3d`.
  * `.cold` is never assigned.
  * The `scroll-margin-top` value is missing.
  * "Archivo for headings" contradicts its use for body text.
  * "The CSS file is small" is not measured.
* **3D name:**
  * The typeface JSON is uppercase-only, so the text must be the literal `"THARUN B.L"`, not `site.person.name`.
  * facetype.js is a web page, not a CLI. Describe the manual step, or use opentype.js.
  * Make the static instance with `fonttools varLib.instancer`.
* **React and hydration:**
  * Decide whether to show the "Copy email" button in `useEffect`, not during render.
  * "This is the hydration rule" should say why the rule exists.
* **Library reuse:**
  * Use drei `useVideoTexture` for video.
  * Pass the probe's `glContext` to detect-gpu.
  * Import `lenis/dist/lenis.css`.
* **Build and config:**
  * `vite preview` needs `appType: 'mpa'`.
  * `tsconfig` needs `resolveJsonModule` and `types: ["vite/client"]`.
  * Limit `manualChunks` to the client build.
* **Runtime safety:**
  * Wrap `localStorage` access in `try/catch`.
  * Set `history.scrollRestoration`.
  * Refresh the layout on resize and when the viewport crosses 900 px.
* **Wording** (style findings SY-11 to SY-29):
  * "(author choice)"
  * the scope of the contrast test
  * "KB" units
  * "it" in line 676
  * "macro 0 (v2)"
  * "kills everything"
  * "mount" a `.ts` file
  * pin and hold fractions given without units
  * "brushed look"
  * "sizes driven by stage index"
  * no pass condition for focus visibility
  * the "*Drafted with EGM*" footer
* **OG images:** no template is specified.

## Cross-stage pattern

Every Blocker except B4 and B5 was already found in an earlier stage, most of them in Stage 8's root causes:

| Root cause | Stage 9 findings |
| :-- | :-- |
| RC-1 (scroll geometry) | B1, B2 |
| RC-2 (3D tested last, over-specified) | B3 |
| Stage 5 ZO-M1 | B6 |

B4 (the R3F time units) and B5 (Environment rendering once) are new. Both are library facts that no earlier reviewer was asked to check, and both would ship unnoticed.

## Not checked

No reviewer had web access, so library versions and options marked *unverified* need checking against current docs before the edits are made. The source `.docx` was not available to confirm the pipelines and numbers.
