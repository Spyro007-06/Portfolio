# Stage 5: Initial Zoom Out Review (round 2)

* **Target:** `docs/designs/tolerance_portfolio.md`, revision 2 (lines 1–654)
* **Date:** 2026-12-07
* **Reviewers:** egm-zoom-out (standard: zoom-out-standard) and egm-inventive-catalyst (Mode: REVIEW)
* **GoldfishContext:** `concepts_brief.md`. The old site's URL was left out by owner choice.
* **Round 1 reports:** kept as `*_round1.md`. The reviewers did not read them.
* **Verdict:** Pass with changes. There are no Blockers, 5 Majors and 8 Nits. Both reviewers confirm the core architecture is sound:
  * a static base layer
  * React at build time only
  * the DOM as the only source of geometry
  * one clock
  * per-act CSS lengths
  * the spike before any 3D code reaches `main`

## Zoom Out (scope, root problem, reuse)

The project has no code yet, so the reuse findings are about libraries.

### Major

| ID | Finding | Lines | Suggested fix |
| :-- | :-- | :-- | :-- |
| ZO-M1 | **The design builds its own static-site generator, and the reason for rejecting Astro no longer holds after D3.** The build runs two Vite builds, plus a custom `prerender.ts`, a `check-bundle.ts` and a dev-only SSR plugin. React serves only as a build-time template engine. Under D3, the films already act as islands: the 2D film drives the DOM, and the 3D film has its own root. Alternative F's stated reason ("the clock cuts across islands") is therefore stale. | 129, 155–166, 425–429, 526, 531, 583–586 | Re-test Alternative F against D3. Compare the cost of "a second framework" against files 3 and 12–15 plus the dev plugin. Alternatively, use an existing React SSG plugin. Settle this before M1. |
| ZO-M2 | **The cheapest fix for the root problem is dropped without a stated reason.** The brief called short recordings "the cheapest fix… a G0 task". The design makes them a Non-Goal ("None exist"), and moves AHAL AI, his only real frontend work, to "Also built". The film, the riskiest and most expensive part, is left as the only frontend evidence. | 29, 43, 78, 84, 222; brief 181, 199–200 | Either record the owner's decision not to make recordings, or add one M1 content task: clips or stills of Musify and HH Goa, shown on the static page, plus the AHAL AI write-up and permission. |
| ZO-M3 | **The weak-GPU fallback is designed before the spike measures anything.** There are two quality levels, a flip-flop rule and a reload. The reference device is already the weak case (Iris Xe). If full quality passes there, the lean level only serves GPUs weaker than the reference, and the reload to 2D covers those anyway. | 287, 325, 382, 623 | Let the spike decide. Ship one level plus "decline → 2D". Add a lean level only if spike data shows a gap. |

### Nit

| ID | Finding | Lines | Suggested fix |
| :-- | :-- | :-- | :-- |
| ZO-N1 | Architecture sections drop into code-level calls (`buildMaster`, `tl.call()`, `preventScroll`, `lenis.raf(time * 1000)`), which the Implementation Plan repeats. | 244–259, 291, 301, 323, 610 | Keep only the contracts in the architecture sections. |
| ZO-N2 | The analytics event queue and the `act_reached` observer go beyond the success measure (contact clicks per visit). | 355, 361, 604 | Send `tier_served` after GoatCounter loads and drop the queue. Keep `act_reached` only if someone will act on it. |
| ZO-N3 | `contrast.test.ts` re-checks five fixed colours on every run. | 337, 637 | Record the ratios once. Test only if the palette becomes editable. |
| ZO-N4 | "3D spike in parallel with M2" with a single developer. | 23, 373–374 | Put the spike first. |
| ZO-N5 | File references don't match the folder: the reports are now `*_round1.md`, and `design_draft.md` is missing from the inventory. | 480, 495 | Fix the names and the inventory. |

**Flag for the critic:** line 298 says an SVG `<linearGradient>` offset "follows `--light-x`". The `offset` of a gradient stop is an attribute and does not read CSS custom properties, so script must set it.

## Inventive Catalyst (false compromises)

| ID | Severity | False compromise | Lines | Proposed resolution | Secondary liabilities |
| :-- | :-- | :-- | :-- | :-- | :-- |
| IC-1 | Major | **A 3D→2D downgrade is a full reload in the middle of the film, guarding against a geometry change that cannot happen.** Line 276 says both film tiers share one layout, and the WebGL2-probe path already swaps `tier-3d` → `tier-2d` in place. The reload shows a hiring manager a blank page mid-scroll and returns them to the start of the act. | 132, 178, 276, 283–291, 325, 382 | For `perf` and `context_lost`: unmount the R3F root, dispose the renderer, remove the ticker callback, swap the class, import `film2d` and rebuild the timeline. Keep the reload for → static and as the fallback if teardown throws. | A second exit path to write and test, and GPU-memory leaks to check. This partly reverses round 1's RC-3 decision, for this one transition only. |
| IC-2 | Major | **Weak GPUs are found only by failing, and again in every session.** Every capable-looking desktop downloads up to 350 KB, drops frames, then falls back. The cap lives in `sessionStorage`, so a returning visitor pays the cost again. | 268–272, 287, 291, 325, 382, 449–453 | (1) Warm-up: render 30–60 frames with the canvas hidden, and take over only if p95 passes. (2) Keep the cap in `localStorage` with a 7-day TTL, keyed by the WebGL renderer string where the browser exposes it. | Warm-up delays takeover by about 0.5–1 s. An idle render can pass while real scroll load fails. The renderer string must never leave local storage. A stale cap hides 3D after a hardware upgrade. |
| IC-3 | Nit | **Live reflections are either every frame or none.** | 324–325, 517 | Re-render the environment only when `light.x` changes and reflective geometry is in view. Have the spike try 128 against 256. | Needs custom update control beyond `frames={Infinity}`. |
| IC-4 | Nit | **A tier change returns the visitor to the start of the act,** although CUJ 4 promises "the same position". | 113, 291 | Save `{ label, frac }` and restore the position proportionally. | The restored position is approximate when act heights differ. |
| IC-5 | Nit | **Frame-time gates are manual only, so nothing catches scene growth between milestones.** | 55–56, 349–350, 376, 653 | Add proxy budgets in e2e: `renderer.info` draw calls, triangles and programs per act, checked against ceilings recorded in the spike. | Proxies only. Software WebGL in CI is slow. |

## Tensions between reviewers

* **ZO-M3 against IC-2:** Zoom Out wants less fallback machinery until the spike measures it. Inventive Catalyst wants more (warm-up plus a persistent cap). Both say the spike should decide.
* **IC-1 against round 1's RC-3:** the in-place 3D→2D swap brings back a teardown path that round 1 removed. The case for it is that this one transition doesn't change geometry.

## Not checked

* API behaviour: R3F `advance` units, drei `Environment` frames, the Lighthouse plugin's input names.
* The CSP string, library versions and bundle-size estimates.
* The frame-time gate on high-refresh panels.
* The source `.docx`.
