# Stage 8: Intermediate Zoom Out Review (round 2)

* **Target:** `docs/designs/tolerance_portfolio.md` (lines 1–654), unchanged since Stage 5
* **Date:** 2026-12-07
* **Reviewer:** egm-zoom-out (zoom-out-standard). The first attempt stalled with no output. The single retry completed.
* **Context:** `concepts_brief.md`, `zoom_out_report.md`, `comprehension_report.md`, `critic_report.md`
* **Verdict:** Pass with changes. There are no Blockers. About 35 findings trace back to 5 root causes, and most of the fixes delete material. A glob search confirmed the folder has no code yet.

## 1. Root causes

| ID | Severity | Root cause | Anchors | Closes | Fix |
| :-- | :-- | :-- | :-- | :-- | :-- |
| RC-A | 🟡 Major | **There is no single "place" model.** Labels, document offsets, history and reload-restore were each designed separately. | 236, 244–247, 254–258, 291, 295, 361, 597 | DC-1-6/SY-1-7/C11, DC-1-1, IC-4, DC-1-7 (losing place), C7, C12, DC-1-5, DC-1-12, C15, part of DC-1-17 | Write one contract (details below). |
| RC-B | 🟡 Major | **Tier machinery is specified for every visitor, but M1 and M2 only ever serve the static tier.** | 69, 266–277, 285–291, 334, 360, 372, 591, 601, 641 | C2, DC-1-19, C10, C3, DC-1-3, G12's skip promise before M3 | Shrink M1 (details below). Mostly deletions. |
| RC-C | 🟡 Major | **Fallback machinery is designed before the spike measures anything.** | 287–291, 325, 382, 449–453, 517, 623 | ZO-M3, IC-1, IC-2, IC-3, IC-5, DC-1-7 (probe), C13 | Trim to what the spike can justify (details below). |
| RC-D | 🟡 Major as a cluster | **References drift and provenance is missing.** | 4, 127–132, 378, 393, 401–405, 441, 480, 495 | C1/ST-1-2/SY-1-4/DC-1-13, C4/ST-1-4/SY-1-16/ZO-N5, C14, ST-1-1, SY-1-5, ST-1-10 | One editorial pass (details below). |
| RC-E | 🟡 Major | **The root problem (no visible frontend evidence) is addressed only by the most expensive part, the film.** | 13, 29, 43, 78, 84, 213–225 | ZO-M2, C5, C6, SY-1-1 | Owner decisions and content tasks (details below). |
| ZO-M1 | 🟡 Major (standalone) | **The design builds its own static-site generator.** | 129, 155–166, 425–429, 526, 531, 583–586 | ZO-M1 | Decide on Astro before M1 (details below). |

### What each fix involves

**RC-A: the place contract.** Write it once, in "Scroll geometry".

* Each project `<article>`, and each act that has no articles, holds exactly one label. Each one is also a sweep target with its own `--light-x`.
* Position is `docTop(el) = getBoundingClientRect().top + scrollY`, measured on the non-sticky label holder. `scroll-margin-top` is applied in one place only.
* Before each `pushState` and before each tier reload, save `{ label, scrollY }` with `replaceState`. On return, restore `scrollY` first and use the label only as a fallback.
* `act_reached` fires per label, using a `rootMargin` that triggers on the viewport's centre line.
* Rebuild only when the viewport width changes.

**RC-B: what M1 ships.**

* M1 ships no `boot.js`, no skip or play button, and no `?film` handling.
* The phone list (DC-1-3) is solved in CSS: an always-visible `<ul>` at 900 px and wider, and the `<details>` below that.
* `boot.js`, `?film` and the hidden button arrive in M2. The button is shown only when `AUTO_TIER` is true.
* `tier_served` fires on every page load, including static ones.
* The "play restores" test moves to M3.

**RC-C: trimming the fallback.**

* Ship one quality level. Any decline means a reload to 2D. Add a lean level only if spike data shows a gap.
* Keep the reload. Do not add an in-place swap.
* Add `failIfMajorPerformanceCaveat: true` to the WebGL2 probe.
* Put the `load_error` cap in the entry's `catch` (C13).
* Run the spike first, before M2 (ZO-N4).

**RC-D: the editorial pass.**

* Call the spike-failure fallback "2D film on all devices", and remove "kept as fallback" from Alternative B.
* Link each review report by path, spell out EGM, and say which report each RC-n comes from.
* State the owner's ranked priorities once.
* Say that "author" and "owner" are the same person, and that goal and decision IDs restart in this document.

**RC-E: owner decisions and content.**

* Record the owner's decision on recordings and on an AHAL AI write-up, or add both as M1 content tasks. An hour of clips does more for recruiters than M3 does.
* Give each project a one-line description, and give the reason the Placement Preparation Platform is excluded.
* Change "when to ask" in the tagline, because no film project asks.

**ZO-M1: the build.** The reviewer leans towards Astro.

* Astro renders the existing React components to static HTML with no client JavaScript, which is exactly what D3 asks for.
* It would delete the dev SSR plugin, `entry-server.tsx`, most of `prerender.ts`, the second build and the route plumbing.
* The films stay plain dynamic imports, and the 3D film keeps its own `createRoot`. No Astro islands are used, so Alternative F's objection does not apply.
* Decide before M1. A later switch rewrites the build.

## 2. YAGNI audit

| Suggestion | Call | Why |
| :-- | :-- | :-- |
| IC-1: in-place 3D→2D swap | Decline | A second exit path and leak testing, for a rare event. Restoring `scrollY` (RC-A) removes most of the visitor-facing cost. |
| IC-2: warm-up render plus a 7-day renderer-keyed cap | Decline | `failIfMajorPerformanceCaveat` is cheaper. A per-session cap is enough at portfolio traffic levels. |
| IC-3: conditional environment re-render | Decline | Revisit only if the spike shows the environment is what breaks the frame budget. |
| IC-4: `{label, frac}` | Decline | Superseded by restoring `scrollY`. |
| IC-5: renderer proxy budgets in e2e | Downgrade to v2 | Software WebGL in CI gives noisy numbers, and there is one developer. |
| DC-1-4: automated frame sampling behind headings | Downgrade | Keep the design rule (a scrim, or limits on where the strip travels). The owner checks it visually at the spike. |
| DC-1-8/ST-1-3: expand Risks | Downgrade | Add only three risks: mid-session reload, one-developer scope with a stated cut order, and 3D contrast. The sticky-under-`overflow: hidden` problem is a CSS note, not a risk. |
| DC-1-16: alternatives for Lenis and GoatCounter | Decline | A one-clause reason in D2 is enough. |
| DC-1-20: reference phone as an M2 exit criterion | Downgrade to M3 | M2 has no visitors. |
| ZO-N3: delete `contrast.test.ts` | Decline | About 10 lines, and the only check of G8's palette claim. |
| ZO-N2: drop the event queue | Accept | Send events after GoatCounter loads. Keep `act_reached` once it is fixed (RC-A): it is the only evidence of whether the film loses visitors. |
| DC-1-2: delete the focus jump | Accept | A deletion. |
| ST-1-6: cut "Proposed solution" to one sentence | Accept | A deletion. |
| ST-1-5, ST-1-8, ST-1-9, SY-1-11, SY-1-13 and other style nits | Optional | Fold them into the RC-D pass if they cost nothing. |

## 3. Missed by every earlier stage

| ID | Severity | Finding | Anchors | Fix |
| :-- | :-- | :-- | :-- | :-- |
| M-1 | 🟡 Major | **The 2D film may work against the phone recruiter it was built for.** At 200svh per project plus 160svh for skills, a phone visitor scrolls about 9–10 screens of pinned stage to read four projects. CUJ 1 does not test this. | 510, 91–95 | Use shorter act lengths on phones (for example 100svh). Add a check that each project's body copy is reachable within a stated number of screens on the Pixel 7 project. |
| M-2 | 🟢 Nit | `prerender.ts` does not check that `/og/<slug>.png` exists, so a new project could ship with a broken preview (G9). | 585, 628 | Add a one-line existence check. |
| M-3 | 🟢 Nit | No owner sign-off on the shortened copy, although G7's accuracy depends on it. | 576 | Make owner approval of `site.json` an M1 exit criterion. |
| M-4 | 🟢 Nit | Once RC-B is applied, M1 has no tier or act data, only pageviews and contact clicks. | 68, 372 | Say so, so the M1 baseline is not mistaken for a film baseline. |

## Recommended fix order

1. Owner decisions before M1: RC-E (recordings, AHAL AI, tagline) and ZO-M1 (Astro or the custom build).
2. RC-B: shrink M1's scope, including the CSS fix for the phone list.
3. RC-A: the place contract.
4. M-1: phone act lengths.
5. RC-C: trim the fallback machinery, add the probe flag, run the spike first.
6. RC-D: the editorial pass, including ST-1-6.
7. The other accepted Nits and M-2 to M-4.

## Not checked

* Library API claims against current releases: R3F `advance` units, `Environment` frames, Lenis options, the Lighthouse plugin's inputs, and whether Astro renders React components without client directives.
* The CSP string and bundle-size estimates.
* The source `.docx`.
* Whether GSAP fires `tl.call()` callbacks when a timeline is built mid-scroll after a reload. If it doesn't, earlier acts could stay unlit after a tier reload.
* Earlier findings were spot-checked against the text, not each one re-verified.
