# Stage 8: Intermediate Zoom Out Review

* **Target:** `docs/designs/tolerance_portfolio.md` (full file, lines 1–914), unchanged since Stage 5
* **Date:** 2026-12-07
* **Reviewer:** egm-zoom-out (standard: zoom-out-standard), with `zoom_out_report.md`, `comprehension_report.md` and `critic_report.md` as prior context
* **Verdict:** Needs revision. There is one Blocker, and it is the root cause behind about ten earlier findings. Most of the revision should delete material, not add it. Fixing five structural causes closes about 30 of the accumulated findings without new machinery.

## 1. Root causes

| ID | Severity | Root cause | Anchors | Closes | Fix |
| :-- | :-- | :-- | :-- | :-- | :-- |
| RC-1 | 🔴 Blocker | **No defined place for a label in pixels; two competing sources of scroll geometry.** Layer 1 is natural-flow HTML. The manifest also owns scroll length through `weight`, written into `min-height` after hydration. The 2D film "pins" sections despite the one-ScrollTrigger rule. The camera reads global progress. Navigation relies on `labelToScroll` in the static tier, which has no timeline. | 142, 209–228, 276, 283–285, 708, 724, 744 | DC-1-B1, ZO-M2/C8, ZO-M3/C13, ZO-M6, DC-1-M7, DC-1-M8, C11, C29, part of DC-1-M5 | **The DOM is the only source of geometry.** (1) A label's position is `[data-label]` `offsetTop`, plus a fraction of the section height for sub-labels. `labelToScroll` reads the DOM in every tier. (2) Navigation is a Layer 1 DOM feature (`pushState` with `scrollIntoView`, or `lenis.scrollTo` when Lenis is present). (3) Act length is the section's CSS height. The film tiers add `--act-len`, written into CSS at build time from the manifest, and content inside uses `position: sticky` instead of GSAP pins. (4) The cold open is 100svh in every tier, so any height change happens below the fold. Add CLS ≤ 0.1. (5) `buildMaster` reads ranges from the DOM and rebuilds on resize and after fonts load. (6) The camera uses per-act 0–1 progress, and all poses live in the manifest. `weight` then only sets the default `--act-len`. |
| RC-2 | 🟡 Major | **The riskiest bet is tested last, yet it drives the architecture.** The 3D spike runs after M2. If it fails, M2's 3D plumbing is wasted. Files 31–37 specify prop values before anyone knows whether the look or the frame time holds. | 313–319, 333, 393 | ZO-M1, ZO-M4/IC-3/C12, ZO-M5, ZO-N2/C23, C10, C11, IC-7, DC-1-M6, DC-1-M8 | Run the 3D spike right after M1, or in parallel with M2, as a throwaway branch. Mark files 31–37 "provisional, finalised after the spike" and cut them down to their responsibilities. M2 keeps only what every outcome needs: geometry, the 2D film and navigation. |
| RC-3 | 🟡 Major | **In-place tier switching multiplies state for a rare event.** `downgrade()` must unmount, stop Lenis and ScrollTrigger, undo heights and masks, remount and restore. Each path (to 2D, to static, skip, play, restore) adds teardown cases. | 99, 244–249, 729–745, 771 | DC-1-M8, IC-2, IC-5, IC-7, C14(a), ZO-N7, C29, C30 | Every tier change after the first sets `sessionStorage.tierCap` (or `localStorage.skipFilm`), then calls `location.reload()` with the current label in `history.state`. Skip already works this way. Context loss sets the cap to `"2d"`. The teardown contract, the height reverting and the re-promotion question are all deleted. |
| RC-4 | 🟡 Major | **The organising concept rests on content nobody has verified.** Only 2 of the 5 film projects have a `gateStage`. AHAL AI, which opens Act 3, has no confidence check and may not be showable. The schema requires a number per project, but line 19 says there are no outcome numbers. | 15, 19, 46, 70, 192–195, 525 | C5, C7, DC-1-M4, SY-1-6, C33, ST-1-7, SY-N4 | Before M1, add a five-row table: project, gate (or none), number, source in the .docx, showable yes/no. If fewer than 3 projects have a gate, make the gate hold optional and soften line 15. Define "number" to match what the audit finds. A demoted AHAL AI goes to `alsoBuilt`. |
| RC-5 | 🟡 Major | **The Detailed Implementation Plan repeats the Technical Plan in code-level detail, so the two drift apart.** Each mechanism is described twice and the copies disagree. Literals such as mask strings, material props, JSON settings and ffmpeg flags clutter a design doc. | 427–899 vs 107–320 | C9/ZO-N3, C10, C17/ZO-N8, C18, C19, C20, C21/ZO-N6, C22, C23, C24, DC-1-N2, part of C14 | Each file entry in the Detailed Implementation Plan states its responsibility and interface and points back to the Technical Plan. Tuning literals go into one "starting values, tuned in spike" list or the README. The document shrinks by about a third. |

## 2. YAGNI audit: reviewer suggestions to decline

| Finding | Recommendation | Reason / simpler alternative |
| :-- | :-- | :-- |
| ST-1-1 / DC-1-M1 (Blocker) | **Downgrade to a Nit.** Decline the full Likelihood/Owner table. | The owner is a single person, so the Owner column is ceremony. Use 6–8 bullets in the form "risk → where it is mitigated". Also decline mailto obfuscation: the public email is the owner's choice, and obfuscation would break G3 with JavaScript off. |
| IC-4 | Decline | A frame-p95 sampler on every visit adds code and produces noisy data at portfolio traffic. The `tier_down` event covers real-world failures. |
| IC-6 | Decline `/flags.json`, **and delete `VITE_FORCE_STATIC`** | Netlify one-click rollback plus `?film=off` cover the need. This also closes ZO-N8, C17 and SY-1-3. Restate G12 as "rollback via Netlify deploy history". |
| IC-5 | Decline | Skip-by-reload is already designed and matches the RC-3 pattern. |
| IC-7 | Decline promotion back to 3D | It risks flip-flopping and is hard to test. At most, ignore the first frame after `visibilitychange`. |
| IC-2 (restore part) | Decline re-offering 3D after a context restore | Keep only "context loss → 2D cap + reload". |
| IC-3 option (a) | Decline the hand-written projection loop | It reinvents drei `<Html>`. Use `<Html>` for the 3–7 labels of the rail in view, or hold the camera still during each pin. Decide in the spike. |
| IC-1 / DC-1-M2 (self-hosting benchmarks) | Decline. **Drop `detect-gpu`** | Use the rule WebGL2 + fine pointer + width ≥ 900 → 3D, with `PerformanceMonitor` and the 3 s fallback. Keep one e2e test with no `?film` that expects `tier-3d`. |
| DC-1-M3 (lighting focused or find-in-page text, viewport-scoped masking) | Decline | No browser event reports find-in-page matches, and viewport-scoped masking is premature optimisation. Use ZO-M7 (b) instead: mask only headings and pipeline SVGs, and keep body copy fully lit. The "no latch" claim is partly wrong, because `.lit.done` exists. State that `.done` is never removed. |
| DC-1-M5 (partial) | Decline the INP, video-bytes and separate typeface-JSON rows, and the Lighthouse `?film=3d` run | Accept CLS ≤ 0.1 and one "motion + 2D chunk" row. Fold the typeface JSON into the "3D chunk + cold-open assets" row. |
| DC-1-M7 (partial) | Decline storing `{label, scrollY}` in history state with manual `scrollRestoration`, and decline per-route lead text | Native `scrollRestoration = "auto"` probably handles `pushState` entries; verify this in M2. Accept the one-line inline pre-paint scroll on project routes. |
| DC-1-M10 | Decline a numeric target | The baseline already exists (line 910). Portfolio traffic is too low to support a numeric target. |
| DC-1-N6 (archiving the old site) | Decline the archive | Netlify deploy history is the archive. Keep "redirects done" as an M1 entry criterion. |
| C31 | Decline the "every branch" coverage requirement | The table-driven tests already enumerate the branches. |
| C14 (fix scope) | Accept the event table, with fewer events | Keep `tier_served`, `act_reached` (IntersectionObserver), `contact_click`, `tier_down{reason}` and `js_error`. Drop `jump` and the in-tier `quality_down`. |

**Accept as written (cheap):**
- C1/ST-1-5
- C2/ST-1-3
- C3/ST-1-4
- C6
- C15
- C16
- DC-1-M6 (name the device)
- DC-1-M9
- ST-1-7 (commit an export of the .docx)
- C32
- SY-1-6

**Resolved by deleting material elsewhere:**
- ZO-N1 (`warmup`, `macro`, `enabledIn`, `release`)
- ZO-N2 (two quality levels)
- ZO-N4/ST-1-11
- ZO-M5 (no video in v1.1)

## 3. Missed by earlier stages

| ID | Severity | Finding | Anchors | Fix |
| :-- | :-- | :-- | :-- | :-- |
| M-1 | 🟡 Major | **Hydrating all of Layer 1 is probably unnecessary.** Layer 1's only interactive parts are the links, the copy button and the skip button. Full hydration adds about 60 KB of react and react-dom to every first screen. It is also the source of the "no window in first render" rule and the flicker risk. | 115, 162, 169, 571–573, 601 | Use React at build time only (`renderToString`) and do not hydrate Layer 1. Ship a few lines of plain TypeScript for the links, copy and skip. React loads only inside the `film3d` chunk, on its own `createRoot`. The 2D film manipulates existing DOM with GSAP. This keeps the React + Vite stack and is not Alternative F. **It challenges the "hydrate" half of D3, so it needs an author decision.** |
| M-2 | 🟡 Major | **M2 would ship a placeholder-styled 2D film to production phones**, a regression from M1's finished static page for the main audience. | 316, 407 | During M2, the tier selector defaults to `"static"` unless `?film=` is set. Automatic tier selection turns on at M3. |
| M-3 | 🟢 Nit | DC-1-N2 is only half true. Line 696 already uses `t*1000`; only line 226 needs fixing. This is an example of RC-5 drift. | 226 vs 696 | Fix line 226. |
| M-4 | 🟢 Nit | Every pipeline stage is in the DOM twice (two `<g>` layouts), so `[data-stage]` matches twice. | 641, 643, 757 | Use one layout switched by a transform or `viewBox`, or have the 2D builder target only the visible group. |

## Recommended order

1. Fix RC-1 (geometry) first.
2. Do the RC-4 content audit before M1.
3. Decide M-1 (hydration).
4. Apply the deletions: detect-gpu, `VITE_FORCE_STATIC`, video, `warmup` and `macro`, the third quality level, and in-place downgrade. These close more findings than any addition would.

## Not checked

- Whether native scroll restoration works with Lenis plus a scrubbed ScrollTrigger. Verify this in M2 before deleting the `popstate` handler.
- Whether `detect-gpu` fetches from unpkg by default. This is moot if the library is dropped.
