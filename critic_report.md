# Stage 7: Critic Review (round 2)

* **Target:** `docs/designs/tolerance_portfolio.md`, revision 2. FeatureRange is lines 1–492.
* **Date:** 2026-12-07
* **Reviewers:**
  * egm-design (feature-spec-standard): completed
  * egm-structural (feature-spec-standard): completed
  * egm-style: completed
* **GoldfishContext:** `concepts_brief.md`
* **Verdict:** Needs revision. There are no Blockers, down from 2 in round 1. After deduplication there are 14 Majors and about 20 Nits.
  * Most Majors are small, local defects in navigation, measurement and wording.
  * Two of them sit in the one shared geometry and navigation model (M1 and M2 below). Fix those before M1.

IDs: DC = design, ST = structural, SY = style. "Also" points to earlier reports from this review: ZO and IC are in `zoom_out_report.md`, C is in `comprehension_report.md`.

## 🟡 Major

| ID | Finding | Lines | Fix | Also |
| :-- | :-- | :-- | :-- | :-- |
| DC-1-6, SY-1-7 | **"Document `offsetTop`" is not a document position.** `offsetTop` is measured from `offsetParent`. Sticky `.stage` and any `position: relative` ancestor change it. The whole geometry model rests on this. | 244, 247 | Use one helper, `docTop(el) = getBoundingClientRect().top + scrollY`. Measure only non-sticky elements (the `data-label` holder and `.act-pin`). | C11 |
| DC-1-1 | **Back does not return to the previous position.** `popstate` jumps to `routeToLabel('/')` = `cold`, which is the top of the page. Native `scrollRestoration = "auto"` fights the handler. | 254, 257; G1 49 | `replaceState({ label, scrollY })` before each `pushState`. On `popstate`, restore `scrollY`, and fall back to the label only when no position was saved. Choose `auto` or `manual` on purpose. | — |
| DC-1-2 | **The focus jump moves the focused element off screen.** Tabbing to a link in body copy scrolls back to the top of the act (WCAG 2.4.7 and 2.4.11). The camera already follows scroll, so the jump adds nothing. | 258 | Delete it. At most, call `scrollIntoView({ block: "nearest" })` on the focused element. | — |
| DC-1-3 | **`boot.js` cannot open `<details>`.** It runs in `<head>`, before `<details>` exists. Opening it later shifts the layout. Resizing across 900 px is not handled. | 334, 169–170 | Render an always-visible `<ul>` at ≥ 900 px and the `<details>` below that, switching with media queries. Alternatively, pre-render `<details open>` and collapse it on phones with CSS. | — |
| DC-1-4 | **The contrast claim doesn't hold over the 3D canvas.** Bone-coloured text can pass over the bright strip and the metal reflections. The token test and axe don't cover this case. | 297, 337; G8 | Keep text over a guaranteed dark area (a scrim, or limits on where the strip travels behind the stage). Add a spike exit check that samples frames behind headings. | — |
| DC-1-5 | **`act_reached` never fires for tall acts.** An element taller than 2× the viewport can never reach a 0.5 intersection ratio. Per-act and per-label tracking are also mixed. | 361; G11 | Use `rootMargin: "-50% 0px -50% 0px"` or a sentinel per label. Track it per label. | C7 |
| DC-1-7 | **Weak and software GPUs download 350 KB, then reload unprompted and lose their place.** The WebGL2 probe passes SwiftShader. The reload comes seconds later and lands at the label, not the scroll position. | 174, 276, 288–291, 325, 453 | Probe with `failIfMajorPerformanceCaveat: true`. Reject software renderer strings. Restore `scrollY` when the target tier has the same layout. List the reload as a UX risk. | IC-1, IC-2, IC-4 |
| DC-1-8, ST-1-3 | **Risks & Mitigations is incomplete and has no limits.** Missing risks: 3D-tier contrast, mid-session reloads, the effort of three tiers for one developer (brief, Contradiction 5) and what gets cut if M2 or M3 slips, and sticky breaking under an `overflow: hidden` ancestor. Missing limits: 5 film projects, no reference phone, a single analytics provider, no re-promotion to 3D. Security appears only in the NFR section. | 380–389 | Add the risks with mitigations, a short "Limits" list, and one security bullet that points at the CSP. | — |
| ST-1-2, SY-1-4, DC-1-13 | **The spike-failure fallback is called "Alternative B", but B is a sectioned site with WebGL accents.** | 378, 401–405 | Call it "the 2D film on all devices" at line 378. Remove "kept as the fallback" from B. | C1 |
| ST-1-1 | **Alternative H's rejection is given to "the owner",** but line 393 says all rejections are the author's, and no source is linked. | 393, 441 | Link the brief's decision, or restate the reason as a trade-off. Say once whether "author" and "owner" are the same person. | — |
| ST-1-4, SY-1-16 | **Broken references.** The report files listed are now `*_round1.md`. "EGM", "review RC-1" and "review RC-3" are undefined. | 4, 127–132, 480 | Link each report by relative path. Spell out EGM. Name the report that RC-n comes from. | C4, ZO-N5 |
| SY-1-1 | **The tagline promises "when to ask", but no film project asks.** Only Bhoomi asked, and its gate was team work. | 13 | Change it to "when to act, and when to decline", or credit Bhoomi explicitly. | — |
| SY-1-2 | **"Unverified details are called out where used" is false.** Lines 323, 324 and 343 state these details as facts. | 384, 323, 324, 343 | Mark each one "(unverified; check at setup)", or list them at line 384. | — |
| SY-1-3 | **Absolute "nothing changes" claims overreach.** "Geometry never changes after paint" is untrue, because font swap, resize and the CLS budget all imply change. "Changes nothing on screen" is untrue if 3D-only hiding of the rail hangs off `tier-3d`. | 178, 276 | Write "the tier never changes during a visit". Apply 3D-only styling only after the 3D film mounts. | — |
| SY-1-5 | **Rejections cite "owner priorities" that the spec never states.** "Visual impact" and "looks like most other portfolios" can't be checked. | 404, 411 | State the ranked priorities once in the Problem Statement, and cite them in Alternatives B and C. | — |
| SY-1-6, DC-1-15 | **G11 has no pass/fail value and no denominator.** Pageviews are inflated by `pushState`. A personal site gets too few clicks to compare periods. | 68–69, 359 | Use unique visitors as the denominator. Call the measure directional, and set a review rule (for example, "if lower than the baseline, review tier data before v2"). Note that round 1 declined a numeric target. | — |

## 🟢 Nits

| ID | Finding | Lines |
| :-- | :-- | :-- |
| DC-1-9 | Hiding the `<h1>` with the sr-only clip pattern removes its box, which shifts the cold open. Use `opacity: 0` instead. | 327 |
| DC-1-10 | A CSS variable cannot drive a `<stop offset>` attribute. Tween the attribute, or translate the gradient `<rect>` with a transform. (Also flagged in Stage 5.) | 298 |
| DC-1-11 | Rotating the rail `<g>` also rotates its text labels. Say how the labels are laid out. | 312 |
| DC-1-12 | A deep-link jump before `document.fonts.ready` can land a few lines off. Repeat it after fonts load if the visitor hasn't scrolled. Subset the typeface JSON to the name's glyphs. | 247, 256 |
| DC-1-14 | All project URLs serve the full site, so they look like near-duplicates to search engines. Choose a canonical strategy and narrow G9 to match. | 163, 259 |
| DC-1-16 | Lenis and GoatCounter have no alternatives or rationale. Name native scroll plus ScrollTrigger, and Plausible. | 128, 355 |
| DC-1-17 | Mobile URL-bar resizes trigger rebuilds. Rebuild on width changes only, and state `--act-len` units that are stable as the URL bar shows and hides. | 247 |
| DC-1-18 | axe never runs on `?film=3d`, which changes the DOM. Add a run, and require `aria-hidden` on duplicated `<Html>` labels. | 351 |
| DC-1-19 | "Play the film" does nothing while `AUTO_TIER` is false. Hide it until M3. (Comprehension C2 rates this Major.) | 286, 336 |
| DC-1-20 | 4× CPU throttling doesn't slow the GPU or compositor. Make naming a reference phone an M2 exit criterion. | 56, 85 |
| ST-1-5 | The release plan sits under Architecture and repeats the release-names table. Promote it, or merge the two. | 15–25, 368 |
| ST-1-6 | The "Proposed solution" block in the Problem Statement duplicates the architecture. Cut it to one sentence. | 38–43 |
| ST-1-7 | Alternative I's "Reason for Deferral" needs its trade-off stated on that line. | 447 |
| ST-1-8 | Open Questions breaks the flow from goals to journeys to architecture. The GoatCounter item is a task, not a question. | 82–87 |
| ST-1-9 | The Lighthouse score of ≥ 0.9 is hidden in a "Measured by" cell. Give it its own row. | 343 |
| ST-1-10 | G and D IDs collide with the brief's IDs (the brief's G1 is different). Say that IDs restart in this document. | 480 |
| SY-1-8 | "Cinematic portfolios usually…" has no source. Cite the brief's estimate. | 36 |
| SY-1-9 | "Capable desktop" is used before the tier rule defines it. | 11, 41, 132 |
| SY-1-10 | The 0.8 ms margin rests on an undefined "clean run". Say the spike confirms or revises it. | 55 |
| SY-1-11 | Goal headings are slogans. "Readable before anything loads" is inaccurate, because `boot.js` loads first. | 50, 57, 62 |
| SY-1-12 | "Two have a gate, so the hold is optional" is not cause and effect. | 225 |
| SY-1-13 | The contrast ratios are hedged with "about". State them, or defer to the unit test. | 297 |
| SY-1-14, SY-1-15 | "No modelling" sits inside a provisional section. "Looks cheap" is subjective. | 318, 329, 383 |
| SY (minor) | `onDecline` is not named. "First idle period" is vague. "Every desktop would fall to 2D" is speculation. The consent-banner claim is a legal conclusion. | 325, 355, 452, 471 |

## Not checked

* Lines 493 onward.
* The source `.docx` and its `.md` export.
* Library API claims against the pinned versions.
* Real-browser reproduction of DC-1-1, DC-1-3 and DC-1-5. These rely on standard platform behaviour but were not tested.
