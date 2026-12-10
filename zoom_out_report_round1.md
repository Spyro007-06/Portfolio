# Stage 5: Initial Zoom Out Review

* **Target:** `docs/designs/tolerance_portfolio.md` (lines 1–914)
* **Date:** 2026-12-07
* **Reviewers:** egm-zoom-out (standard: zoom-out-standard), egm-inventive-catalyst (Mode: REVIEW)
* **GoldfishContext:** none
* **Verdict:** Approve with changes. No blockers. Both reviewers flagged the same two defects independently: GPU detection, and the labels over the 3D rail.

## Zoom Out (scope, root problem, reuse)

Context and root problem: **pass**. The static base layer, the 2D and 3D films as upgrades, and M1 shipping first address the real problem. The folder contains no code, so the reuse findings concern libraries and platform features.

### Major

| ID | Finding | Anchor | Suggested fix |
| :-- | :-- | :-- | :-- |
| ZO-M1 | **`detect-gpu` will push every desktop onto the 2D tier.** It fetches benchmark data from unpkg.com by default. The CSP (self plus GoatCounter) and the "no third parties" rule block that fetch, so the 1.5 s timeout returns `"2d"`. Every test forces `?film=3d`, so no test would catch it. *Also raised by Inventive Catalyst (IC-1).* | 239, 405, 506, 676 | Either drop `detect-gpu` (WebGL2 plus a fine pointer means start in 3D, and `PerformanceMonitor` plus the 3 s fallback handle weak GPUs), or self-host the benchmarks via `benchmarksURL`. Either way, add an e2e test with no `?film` that expects `tier-3d`. |
| ZO-M2 | **Navigation is a static-page feature built on film-only code.** `navigation.ts` lives in `src/film/` and calls `lenis.scrollTo(labelToScroll())`, yet it is "always mounted", including in the static tier, which has no Lenis or timeline. A static import would break the 170 KB budget. `manualChunks` also ships the 2D builders to 3D visitors. | 221, 229, 483, 724, 746 | Move navigation into Layer 1, built on the DOM: `pushState`/`popstate` plus `scrollIntoView` on `[data-label]`. Each film tier registers its own `scrollToLabel` override. Put `gsap`, `lenis` and `src/film/**` in a shared "motion" chunk, and keep `film2d` and `film3d` tier-only. |
| ZO-M3 | **The camera ignores per-act progress.** `CameraRig` reads the global `master.progress()` on one `CatmullRomCurve3`, so changing an act's weight makes the camera drift from the content. Camera poses also come from two sources: the manifest and `PipelineRail`. | 215, 220, 787–789 | Each act's timeline animates the camera from the previous handoff pose to its own, using the act's 0–1 progress. Alternatively, map global progress through the act ranges before reading the curve. Keep every pose in the manifest. |
| ZO-M4 | **Stage labels placed with CSS cannot stay on moving 3D parts.** Line 142 promises text "positioned over the matching 3D object". Line 806 positions non-gate labels with plain CSS while the camera moves in perspective. *Also raised by Inventive Catalyst (IC-3).* | 142, 806 | See IC-3 for the options. |
| ZO-M5 | **Video slabs are built for recordings that may never exist (YAGNI).** Whether recordings will exist is an open question. The design still adds video textures, the one-active-video rule, preload logic, video as a quality input, and a G1 spike that measures a video slab. | 71, 196, 270, 317, 814–815, 853 | v1.1 ships posters only. Remove `video?` from the schema and video from the quality levels. Run the G1 spike with a poster slab. Add video once at least one clip exists. |
| ZO-M6 | **Section heights change after hydration.** The weight-based `min-height` is applied after tier selection. That causes a layout shift (and the budget has no CLS line), sends deep-link jumps to the wrong place once the film mounts, and reverts the heights on a downgrade. | 170, 283, 708, 744 | Simplest: apply the weight-based heights on every tier from CSS custom properties written at build time, so the layout never changes. Otherwise, re-resolve the current label after every height change. Add CLS ≤ 0.1 to the budget table. |
| ZO-M7 | **Unlit text at 15% opacity fails contrast** on the 2D tier that phone recruiters get. axe and the contrast test check only the static tier and the fully lit pair. | 256, 305, 442, 869 | Set the unlit state to `--bone-400` (and confirm it passes AA), or mask only headings and pipelines and keep body copy fully lit. Run axe on `?film=2d`. |

### Nit

| ID | Finding | Anchor | Suggested fix |
| :-- | :-- | :-- | :-- |
| ZO-N1 | Speculative manifest entries: `warmup` (weight 0) and `macro` (v2), plus `enabledIn` and `release`, which only `macro` uses. | 212–217, 684 | Delete them. Add them back in v2. |
| ZO-N2 | The quality ladder is over-built: three levels with separate thresholds, sitting above the 2D fallback. | 245, 821–825 | Two levels (full, and lean) plus the fallback. |
| ZO-N3 | Lenis may be unnecessary, because ScrollTrigger `scrub: <seconds>` smooths the film. The doc also contradicts itself: "no Lenis on touch" against "Lenis with `syncTouch: false`". | 225–228, 278 | Drop Lenis, or keep it and fix the contradiction. |
| ZO-N4 | "Optional, not rejected" items have no consumer. Theatre.js has nothing to author, and Netlify Forms duplicates the `mailto:` link. | 395–398 | Drop them, or move them to Future Improvements. |
| ZO-N5 | Tuning values (mask stops, bevel, metalness, spacing, pin and hold fractions) will change in the G1 spike. | 665, 684, 757, 795–796, 805 | Label them "starting values, tuned in G1". |
| ZO-N6 | The doc contradicts itself on stills: line 221 still lists the "Playwright still-capture". | 221 vs 444 | Delete the mention at 221. |
| ZO-N7 | `quality_down` is used for both in-tier and tier drops, and `count(event, value?)` discards `value`. | 745, 824, 832 | Add a `tier_down` event with a reason, or drop `value`. |
| ZO-N8 | The force-static environment variable has two names: `FORCE_STATIC` and `VITE_FORCE_STATIC`. | 237, 408, 675 | Use one name. |
| ZO-N9 | With JavaScript off, `/work/<slug>` opens at the top of the page, because the HTML is identical across routes apart from the head tags. | 34, 283, 580 | Pre-render a top-of-page jump link to `#slug` on project routes, or state in G1 that landing on the project requires JavaScript. |

## Inventive Catalyst (false compromises)

The foundation resolves the main contradiction (recruiter speed against cinematic craft) without compromise. Already balanced: one scroll owner, weighted acts, real paths, one video at a time, procedural geometry. These six trade-offs are accepted as inevitable when they don't have to be:

| ID | Severity | False compromise | Anchor | Proposed resolution | Secondary liabilities |
| :-- | :-- | :-- | :-- | :-- | :-- |
| IC-1 | Major (blocks 3D in practice) | GPU detection is treated as slow and unreliable. The real cause is the CSP blocking unpkg. *Same defect as ZO-M1.* | 239, 405, 506, 676 | Self-host the benchmarks (`benchmarksURL: "/gpu-benchmarks"`), copied in at build time. Add an automatic-tier test. | 20–40 KB of files to host, refreshed when `detect-gpu` is upgraded |
| IC-2 | Major | Losing the WebGL context drops the visitor to static, losing the whole film, even though the 2D tier needs no WebGL. | 101–105, 247, 771 | `downgrade("2d","context_lost")` and `preventDefault()` on context loss. Optionally offer 3D again on `webglcontextrestored`. Fall back to static only if the 2D mount fails. Update CUJ 5 and `fallback.spec.ts`. | One more path to test. Needs a guard against loops. |
| IC-3 | Major | Labels on 3D parts are treated as too costly to track every frame, so CSS overlays drift. *Same defect as ZO-M4.* | 142, 787, 806 | (a) One batched projection per tick in the GSAP ticker: at most 7 `Vector3.project` calls, written as one `transform` per label. Or (b) hold the camera still during each project's pin and hide labels while it moves. | (a) Per-frame transform writes, to include in the G4 measurement. (b) Limits camera choreography. |
| IC-4 | Major | Frame-time budgets are "release blockers" but checked by hand on one laptop. `PerformanceMonitor` already measures every real visitor's device. | 302–303, 404, 464, 909 | Send one `frame_p95` bucket event per session (`<12`, `12–16.7`, `16.7–25`, `>25` ms, plus tier and quality level) as post-deploy regression data. Keep the Iris Xe run as the release gate. | More events. Field data is noisy and lags a release. |
| IC-5 | Nit | "Skip the film" reloads the page, although `downgrade()` can switch tiers in place. | 99, 249 | Skip calls `setSkipFilm(true)` then `downgrade("static","user_skip")`. Play remounts the film. | Static mode must clear the heights and tier classes without a reload. |
| IC-6 | Nit | The kill switch needs a rebuild. | 54, 237, 408 | Add a same-origin `/flags.json` read after hydration (`no-cache`, short timeout, default not forced). Or state that Netlify rollback is the fast kill switch and drop the env flag. | One extra request on the film path |
| IC-7 | Nit | A 3D → 2D drop lasts the whole session, even when it was caused by a brief stall. | 244–248, 824 | Ignore frames while `document.hidden` is true and just after `visibilitychange`. Optionally allow one promotion back to 3D at the next act boundary. | Harder-to-predict behaviour near the threshold |

## Reviewer caveats

* Neither reviewer checked live `detect-gpu` or drei documentation. ZO-M1 and IC-1 assume `detect-gpu` still fetches benchmarks from unpkg by default. Confirm this before acting.
* `concepts_brief.md` was not given to the reviewers, by owner choice. Some author decisions (for example, Lenis in ZO-N3) were made there on purpose.
