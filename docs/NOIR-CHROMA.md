# NOIR / CHROMA — Digital craft, engineered in motion

The design and engineering record for the redesign of Tharun B.L's portfolio (branch `feat/noir-chroma`).
It replaces the AETHER / Olympian concepts entirely: no shared art, layout, palette, type or scene code.

## 1. Creative direction

**The idea.** A prism takes plain white light and shows the spectrum that was inside it all along. That is the
portfolio's thesis about the work: take a complicated idea and make its structure visible, simple and usable
(Tharun's own words: *"Understand the problem. Then make it simple."*).

**Two environments, alternating.**

| Environment | Feels like | Used for |
|---|---|---|
| **Noir** — ink and graphite | A product-photography studio at night: one object, a seamless cyclorama, softbox light | Hero, Selected Work, Journey, Contact |
| **Chroma page** — warm ivory | A printed design annual: generous margins, serif accents, hairline rules | About, Expertise |

The light sections rise over the dark ones as paper sheets, so the change of environment reads as a deliberate cut,
not a colour swap.

**What it refuses.** No cyberpunk, no purple–blue gradients, no glow outlines, no ambient particle fields, no
glassmorphism cards, no repeated rounded cards, no skill bars or percentages, no portrait, no stock imagery.

## 2. Design system

### Colour

Contrast ratios were computed from the tokens with the WCAG 2.x relative-luminance formula. Every text pairing
passes AA (4.5 : 1), and most pass AAA.

| Token | Value | Role | Contrast (text use) |
|---|---|---|---|
| `--ink` | `#101114` | Noir base | Ivory on ink 16.29 : 1 |
| `--ink-2` | `#16171B` | Journey base | |
| `--graphite` | `#22252B` | Surfaces, plates | |
| `--ivory` | `#F1EEE7` | Page base, text on noir | Ink on ivory 16.29 : 1 |
| `--ivory-2` | `#E7E2D8` | Rules and recessed fields on the page | |
| `--coral` | `#FF684A` | The one warm accent (spectrum's red end) | On ink 6.59 : 1 · ink on coral (buttons) 6.59 : 1 |
| `--coral-ink` | `#B53A1E` | Coral for text on ivory | On ivory 5.05 : 1 |
| `--peri` | `#A8B8FF` | The cool accent (spectrum's violet end) | On ink 9.86 : 1 |
| `--peri-ink` | `#3B4BB8` | Periwinkle for text on ivory | On ivory 6.28 : 1 |
| `--fg-2` (noir) | `#CFCBC2` | Body text on ink | 11.66 : 1 |
| `--fg-2` (page) | `#34322E` | Body text on ivory | 11.04 : 1 |
| `--mute` (noir) | `#A19D94` | Secondary text on ink / ink-2 | 6.98 : 1 / 6.62 : 1 |
| `--mute` (page) | `#5F5A51` | Secondary text on ivory / ivory-2 | 5.91 : 1 / 5.30 : 1 |

Coral and periwinkle are the two ends of the prism's spectrum, so every accent on the site is literally a colour
the hero object produces. Accents are surfaces and marks, never glows.

### Type

- **Display — Space Grotesk** 400/500/600. Headlines with tight tracking (−0.045em at hero size, −0.03em at
  section size), line height 0.92–1.0.
- **Body — Inter** 400/500/600, 1rem–1.0625rem at 1.6 line height, measure capped at ~62ch.
- **Editorial accent — Instrument Serif**, mostly italic, for one emphasised word per headline and for kickers.
- **Labels** — Space Grotesk 500, uppercase, 0.72rem, +0.14em tracking, tabular numerals.

The fluid scale (`clamp`) runs from `--step--2` to `--step-5`. The hero line is
`clamp(2.6rem, 0.6rem + 6.8vw, 8.5rem)`, with 11.4vw on phones.

### Space and grid

12 columns, gutter `clamp(16px, 2vw, 32px)`, page margin `clamp(20px, 5vw, 80px)`, content max 1600px.
Vertical rhythm in section padding `clamp(96px, 15vh, 200px)`. Each section uses the grid differently on purpose.

### Motion

| Token | Value | Use |
|---|---|---|
| `--ease-out` | `cubic-bezier(.16, 1, .3, 1)` | Entrances (GSAP `expo.out`) |
| `--ease-io` | `cubic-bezier(.65, 0, .35, 1)` | State changes |
| `--dur-1/2/3` | 160 / 420 / 900 ms | Hover / UI / reveals |

## 3. Page structure

| # | Section | Env | Composition |
|---|---|---|---|
| 01 | Hero | Noir + 3D | Personal intro, three-line headline, prism instrument to the right; facts bar at the foot |
| 02 | About | Page | One oversized statement, a scrub-revealed lead, two bio columns, four principles, interests |
| 03 | Selected Work | Noir | Six projects, six different compositions (split, panorama, portrait, centred disc, offset, overlap) |
| 04 | Expertise | Page | Four-group editorial index; hovering a skill lights the projects that used it; tool shelf |
| 05 | Journey | Noir (ink-2) | Sticky year column + drawn timeline; "Beyond code" sentence reveal |
| 06 | Contact | Noir + 3D | Oversized invitation, email as the primary action, profiles, local time; same object, new angle |

## 4. 3D art direction

**The object — "the instrument".** A desk-scale optical instrument, modelled procedurally in Three.js:

- a **glazed stoneware plinth** (lathe profile with foot, round-over and a recessed top; speckled glaze texture),
- an **engraved scale ring** of 120 machined ticks,
- a **turned titanium bearing**, stem and **coral anodized collar**,
- a **brushed-titanium yoke** (extruded U-profile with bevelled edges and pivot holes, anisotropic reflections),
- **knurled coral pivot knobs** (lathe geometry with displaced knurling),
- open **spider-frame end plates** (a filleted triangle with three triangular windows) holding a **chamfered glass
  prism** (physical transmission, IOR 1.52, dispersion). Solid plates read as a dark slab through the glass; the
  open frames let it refract the studio instead.

**The studio.** A seamless cyclorama (floor curving into the wall) in matte graphite. A custom image-based
environment built from softbox geometry is pre-filtered once with PMREM. The softboxes are one large overhead key,
a low front fill, a back light, a warm vertical strip, a cool strip and a coral bounce card. Metal reflects those panels as crisp strips; the glass refracts
the lit cyclorama behind it with chromatic fringes. Direct lights: key (directional), rim (spot) and a pool spot
on the backdrop. Soft **contact shadows** are rendered from below and blurred. The **spectrum caustic** on the
floor — the light the prism splits — is the only additive element, and it moves with the prism's angle.

**Movement.** Slow prism drift, a shimmer in the caustic, pointer parallax of a degree or two (desktop), and
scroll choreography of the camera and prism. No emissive glow, no particles.

## 5. Interaction principles

1. Content first: every word is real HTML, readable with JS, WebGL or motion turned off.
2. Scrub only where scroll *is* the meaning (camera moves, timeline line, sheet rise, sentence reveal).
   Everything else plays once on entry.
3. Desktop with a fine pointer gets the cursor and magnetic targets; touch devices never do.
4. Keyboard parity: every hover state has a focus-visible twin.
5. `prefers-reduced-motion`: no smooth scroll, no reveals, no scrubs, no cursor; the 3D is a still render.

## 6. Architecture

- **React 19 + TypeScript + Vite**, prerendered to static HTML at build time and hydrated, so the page is
  complete before any script runs.
- **GSAP + ScrollTrigger + SplitText** own choreography; **Lenis** owns smooth scrolling on GSAP's ticker.
- **Vanilla Three.js** in one lazily imported module (`src/stage`), one persistent renderer behind the hero and
  contact sections. React never re-renders during animation; GSAP writes to a plain state object the render
  loop reads.
- Removed: `motion` (Framer Motion) — GSAP already covers every animation, two engines would compete.
  Not added: Tailwind (CSS custom properties give the same consistency with no build step), React Three Fiber
  (one imperative scene gains nothing from a reconciler).

## 7. Responsive and fallback strategy

| Layout | Query | 3D |
|---|---|---|
| **Stacked**: phones and portrait tablets | `(max-width: 767.98px), (max-aspect-ratio: 23/20)` | None. A square still render of the studio sits in the flow under the hero copy and the contact invitation. Three.js is never downloaded. |
| **Landscape tablet / small laptop** | `min-width: 768px` and wider than 23:20 | Live studio, `balanced` tier |
| **Desktop** | `min-width: 1024px` and more than 4 CPU cores | Live studio, `high` tier |

- The fixed stage always shows a wide still render (the poster) first, and the live canvas fades in over it once
  `createStudio` resolves. The studio is imported after `load`, at idle time. Its boot is split into several short
  tasks (`breathe()` yields between building the room, the instrument, the shadows and shader compilation).
- These fallbacks keep the poster: reduced motion, Save-Data, no WebGL, a failed chunk and a lost GPU context. A
  restored context rebuilds the studio.
- `<picture>` sources with a blank GIF stop each layout from downloading the stills it does not show. The contact
  still is fetched only when the reader is two screens away from the contact section.
- Rotating a tablet between stacked and wide switches layouts live: the studio boots on the first switch to wide and
  pauses whenever the layout is stacked.
- Rendering pauses whenever neither the hero nor the contact section is on screen, and the DPR adapts to frame time.
- Without JavaScript the page is the complete prerendered HTML, styled, with the stills.

## 8. Verification (measured, not estimated)

Measured on the production build (`npm run build && npm run preview`) on one Windows laptop (Intel Iris Xe,
Chromium-based browsers only).

**Build output**

| File | Size | Gzip |
|---|---|---|
| `index.js` (React, GSAP, Lenis, app) | 431.5 kB | 143.8 kB |
| `index.css` | 31.7 kB | 7.4 kB |
| `studio.js` (Three.js + scene; lazy, wide layouts only) | 538.5 kB | 138.1 kB |
| `index.html` (prerendered) | 94 KiB | ~26 kB |
| Still renders (4 × WebP) | 41–46 kB each | |

**Runtime**

These timings come from the built-in browser pane at 1440×900 and DPR 1.25, on a 144 Hz display:

- Average frame time: 9.9 ms with the hero idle (p50 7.1 ms, p95 20.7 ms), 10.7 ms while scrolling the hero
  (p95 14 ms), and 6.9 ms with no studio running.
- Long tasks: hydration takes 64–260 ms. The studio boot runs after `load` as separate tasks of about 107, 133 and
  214 ms.

**Behaviour checked**

- No-JS render, and hydration with no mismatch or console errors.
- Refresh mid-page: nav theme and `aria-current` are correct, and no content is left hidden.
- Rapid jumps forward and back.
- Resizing desktop → portrait → desktop, and rotating portrait → landscape.
- Reduced motion: no studio chunk, no Lenis, and the posters are shown.
- Mobile menu: focus moves in, the page behind is `inert`, Escape, focus return and link navigation.
- Full keyboard order: 25 stops, each with a focus-visible outline, and content revealed on focus.

**Not measured**

- FCP and LCP: the automation browser exposes no paint timing.
- Lighthouse.
- Real phones and tablets.
- Safari and Firefox.

## 9. Known limitations

- **Placement Preparation Platform:** no tech stack is listed, because none could be verified.
- **HH Goa 2026:** no live link, because the old demo URL returns 404.
- **Finance agent:** its case study is private.
- **Résumé:** there is no PDF. The résumé action is an email request.
- **Narrow desktop windows:** a desktop window narrower than 23:20 gets the stacked layout with no live 3D, by
  design.
- **Main bundle:** 148.7 kB gzip after Phase 2, most of it React and GSAP. The studio chunk is 140.7 kB gzip and
  is never downloaded on stacked layouts.

Phase 2 limitations are in section 14.

---

# Phase 2 — 3D art direction and scroll storytelling

## 10. What existed before Phase 2 (inspected 2026-12-03)

Read from the code on `main` (ec7dc63) and checked in the browser pane at 1440×900.

| Area | Before Phase 2 |
|---|---|
| Three.js architecture | One lazy module (`src/stage/studio.ts`), one persistent `WebGLRenderer` on a fixed full-screen canvas behind the page. React never re-renders it; `Stage.tsx` writes scroll and pointer values into a plain `input` object that the render loop reads. |
| Model | `instrument.ts`: procedural prism instrument (lathe plinth with speckle map, 120 instanced ticks, titanium bearing/stem/yoke, spider end plates, transmissive glass prism with dispersion, knurled coral knobs). ~25 draw calls. |
| Materials | `MeshPhysicalMaterial` throughout: clearcoat ceramic, anisotropic brushed titanium, polished titanium, coral anodized metal, glass (transmission 1, IOR 1.52, dispersion 4). No roughness variation on the ceramic and no ambient occlusion. |
| Renderer | sRGB output, Neutral tone mapping, no shadow maps, `antialias` on the high tier only, transmission at 0.6 scale on the balanced tier. Adaptive DPR (0.75–1.75) from a one-second frame-time average. |
| Lighting | Warm directional key, cool rim spot, one spot pooling light on the backdrop. Fill comes from the environment. Lighting never changed with scroll. |
| Environment map | Softbox studio (5 panels, coral bounce card, ceiling) rendered once into PMREM. It did not contain the visible room, so reflections did not match what is on screen. |
| Backdrop | A matte graphite cyclorama, `FogExp2` 0.032, one additive haze shaft (high tier), the spectrum caustic decal. No floor reflection, no cast shadows: grounding came only from a blurred depth-based contact shadow. |
| Scroll choreography | Two ScrollTriggers fed two pose pairs: hero start → end (camera closer, prism turns) and contact start → end (new angle). The studio rendered only while the hero or contact section was on screen; About, Work, Expertise and Journey were opaque and the stage was paused behind them. |
| GSAP / Lenis | Lenis on GSAP's ticker; masked line reveals (SplitText), fade-ups, sheet rise for light sections, scrubbed lead-in words, timeline progress. Everything behind `gsap.matchMedia(MOTION)`. |
| Project visuals | Six hand-built SVG plates (`plates.tsx`) with `data-depth` layers that part on hover. All six shared one entrance: clip-path wipe plus scale. Mostly flat 2D diagrams. |
| Loading / disposal | Still posters first; studio imported at idle after `load`; boot split with `breathe()`; `compileAsync` before the first frame; everything disposed on unmount and on context loss; restored contexts rebuild. |
| Responsive | Stacked layouts (phones, portrait tablets) never download Three.js and show square stills in the flow. Reduced motion and Save-Data keep the stills. |

## 11. What Phase 2 changed

| Area | Phase 2 |
|---|---|
| Scroll story | `src/stage/choreography.ts` (new, no three.js import) turns scroll position into one `Pose`: camera orbit, prism tilt, key light direction, colour and strength, rim, wall wash, overhead spot, environment strength and yaw, light slot, floor reflection, caustic, fog and haze. Pure functions only, so the scene is the same going forwards or backwards, after a fling, and after a refresh halfway down the page. The render loop eases toward the pose and snaps on a chapter change. |
| Chapters | Three sets, one on screen at a time: **hero** (the room), **gallery** (behind Selected Work) and **finale** (the room at night, behind Contact). Each cut happens at the middle of About or Journey, while an opaque section covers the whole canvas. |
| Hero → About | The camera closes from 10.2 to 7.4 units and swings round. The prism tips toward the light. The key drops from 45° to 24° and moves round to the side, turning from tungsten toward neutral, while the rim triples, so the object reads harder and cooler as the sheet arrives. |
| About → Work | The gallery: a dark panelled wall with slim fins. The camera faces it square on and travels down it at 0.34 of page speed. Each plate's position on screen is measured from the DOM on every ScrollTrigger refresh. The wall shader draws one arched downlight pool (a scallop) behind each plate, tinted to that plate, and the pool brightens as its plate reaches the middle of the screen. One real spot light follows the lit plates. Each plate casts a soft shadow on the wall (`--lift`) that deepens as the plate opens. |
| Work → Expertise | After the last plate the pools, spot and environment fade out (`resolvePose`), so the wall is empty and dark before the Expertise sheet rises. |
| Journey → Contact | The finale is a new composition, not a repeat of the hero: the camera is low on the opposite side, the room light falls away and a spot from directly above takes over. The prism tips right over and throws its spectrum long across a much more reflective floor, under a cool night environment. |
| Model and materials | The ceramic plinth has roughness variation (a seamless mottle map) and baked ambient occlusion in its vertex colours: darker toward the floor, under the yoke and in the groove. All metal and ceramic cast and receive shadows. The identity (prism, yoke, plinth, ticks, coral knobs) is unchanged. |
| Shadows and reflections | A directional key light casts PCF soft shadows (2048² on the high tier, 1024² on balanced). The shadow map is updated once per frame, only in room chapters. The floor is polished concrete: a mirrored camera renders the instrument and light slot into a half-float target. That image is blurred twice, then projected in the floor shader and weighted by Fresnel and the floor's own roughness. The blurred contact shadow stays underneath. |
| Environment | The environment map is now a proxy of the visible room (floor, back wall, the light slot in its real position) plus off-camera softboxes. Reflections on the titanium and glass are of surfaces that are actually there. Environment strength and yaw change with the story. |
| Room | Polished concrete floor, a graphite back wall, slim vertical fins on the right of the wall only (the copy side stays plain), a thin full-height light slot behind the prism, `FogExp2` depth falloff, and one haze shaft (high tier only). |
| Project plates | Each of the six now has its own form and entrance (`SIGNATURES` in `Work.tsx`), all from verified project facts. Finance: two rows of day columns in 3D (if you wait / if you buy today), with a translucent safety-margin volume. Voice RAG: mic propagation rings, waveform, vector and BM25 index slabs, RRF fusion, a cross-encoder rerank and a relevance gate, which is the real pipeline. HH Goa: the project's own green, yellow and pink identity, its six verified templates, fanned Builder ID cards and the PFP ring. Music: a record on a platter, with a spectrum crown and the personalisation loop in orbit. Placement: learn → practise → assess slabs, with the climb path re-routed between slab faces so it no longer crosses the labels. Agri: terraced terrain contours, field parcels, map pins and an advisory card with a north arrow and scale bar. Hover still parts the layers, but only after the entrance has finished. |
| Loading | The boot compiles the contact-shadow, mirror and shadow-map programs one task at a time after `compileAsync`, instead of in one long first frame (section 12). `performance.mark('studio:live')` records when the scene goes live. The four posters in `public/renders` were re-rendered from the new scene. |
| Tests | `npm test` runs `src/stage/choreography.test.ts` with Node's built-in runner (6 tests): key poses land exactly and clamp, same scroll gives the same pose, no jumps, the gallery camera only moves down, exhibit light is symmetric, and the gallery empties after the last plate. |

## 12. Phase 2 verification (measured 2026-12-03/04)

Machine: Windows 11, Intel Iris Xe (ANGLE / D3D11), 20 logical cores, `devicePixelRatio` 1.25. Browser: the desktop
app's Browser pane, **visible**. Runs taken while the pane was hidden were throttled to 30 Hz or worse and have been
thrown away. Build: `npm run build`, served by `vite preview`.

**Checks:** `npx tsc -b` passes, `oxlint` reports 0 problems, `npm test` passes 6/6 and `npm run build` succeeds
(including the prerender).

**Desktop, 1440×900 (production):**

| Measure | Result |
|---|---|
| LCP | 1.41 s, then 0.40 s and 0.25 s on warm reloads. CLS 0.001. |
| Studio live (`studio:live`) | 1.59–2.14 s after navigation, 1.1–1.25 s after the studio chunk arrived (2 runs). |
| Longest task during the studio boot | 218–237 ms (2 runs). Before splitting the warm-up it was 500 ms. |
| Hero at rest (5 s) | p50 16.7 ms, p95 16.8 ms, canvas 1781×1125 |
| Hero → About scroll (4 s) | p50 16.7 ms, p95 16.8 ms, max 16.9 ms |
| Gallery scroll, first pass (6 s) | p50 16.7 ms, p95 33.4 ms, max 99.9 ms. The plate entrances (clip-path, scale and SVG tweens) play during this pass, and the adaptive resolution stepped down to 1567×990. |
| Gallery scroll, second pass (6 s) | p50 16.7 ms, p95 16.9 ms, 2 frames over 20 ms, resolution back to 1781×1125 |
| Finale at rest (5 s) | p50 16.7 ms, p95 16.8 ms |

**Mobile, 375×812 emulated (production; no CPU throttling, so not a real phone):** LCP 2.27 s (the hero still),
CLS 0, the studio chunk is never requested, no horizontal overflow. At rest: p95 17.0 ms. Scripted scrolling through
the whole page: p50 16.7 ms, p95 33.3 ms, max 100 ms.

**Behaviour checked in the pane (development build, 1440×900 unless stated):**

- Hero, Hero → About midpoint, each of the six plates centred in the gallery, the Expertise hand-off and the finale were each captured from the WebGL canvas and inspected.
- Refresh halfway down Work: the page comes back on the gallery with the music plate's violet pool behind it.
- Nine rapid jumps across the page (60 ms apart) and back to the top: the hero pose is exact, with no console errors.
- Resize to 1280×800: the plates are re-measured and the Goa pool follows its plate.
- WebGL context loss (`WEBGL_lose_context`): the stage drops to the poster, then rebuilds and goes live again after `restoreContext()`.
- Mobile 375×812: the stage is `display:none`, no studio is created, all six plates render in the flow and there is no horizontal overflow.

**Not measured:** real phones, Safari, Firefox, Lighthouse, and GPU time. Reduced motion was checked in the code, not
in a browser. The studio never boots under `prefers-reduced-motion: reduce` (`Stage.tsx`), and every Phase 2
entrance and hover sits inside `gsap.matchMedia(MOTION)` (`Work.tsx`). The pane cannot emulate the media query, and
the Playwright browser was locked by another session.

## 13. Quality gate (answered from the browser output)

1. **Does the hero model look convincingly three-dimensional?** Yes. Soft key shadows on the plinth and yoke, AO in the plinth groove, rim highlights on the titanium, and dispersion in the glass.
2. **Does the environment affect the model's appearance?** Yes. The metal reflects the room's slot and walls, and the environment's strength, yaw and colour change between the hero and the finale.
3. **Are the shadows and reflections believable?** Yes. The reflection is subtle in the hero (weighted by Fresnel and roughness) and clear in the finale. The reflection was first checked at 8× strength to confirm it is correctly placed.
4. **Does the background have meaningful depth?** Yes. Floor, back wall, fins and the light slot sit at real depths, with fog falloff. The gallery's panel joints and fins show the wall's travel.
5. **Do the section transitions feel coordinated?** Yes. Cuts happen only while an opaque section covers the screen, and each chapter eases from where the scroll puts it.
6. **Does the camera move in a purposeful way?** Yes. It closes in on the object as About arrives, tracks down the gallery at a fixed parallax rate, and drops low for the finale.
7. **Do the project visuals communicate their actual products?** Yes, using only verified facts (section 11).
8. **Is the experience still professional and readable?** Yes. Pool sides are tight so copy stays on dark wall, the palette, type and layouts are unchanged, and the fins were thinned after the first look read as curtains.
9. **Does the contact section feel like a deliberate conclusion?** Yes. It is a night version of the hero from the other side, with the spectrum thrown across the floor.
10. **Does the website perform well on mobile?** Yes, in emulation: no Three.js, LCP 2.27 s, CLS 0. It has not been tested on a real phone.

## 14. Phase 2 known limitations

- **First pass through Selected Work:** the plate entrances drop frames (p95 33.4 ms; once they have played, p95 is 16.9 ms).
- **Adaptive resolution:** it steps down when the average frame exceeds 21 ms. A display or browser capped at 30 Hz, such as Chrome's battery saver, will therefore always run at the 0.75 resolution floor, even when the GPU has headroom.
- **Voice RAG plate on phones:** the plate is wide, so its labels are very small at 375 px. The same content is in the copy beside it.
- **Boot:** tasks of up to about 240 ms remain during the studio boot. The poster covers the stage until it goes live.

## 15. Phase 3 audit (2026-12-04)

Findings before any change, from the code, the rendered pages and the project repositories:

- **Projects showed a summary, not a case study.** None of the six said what problem it solved or how it worked under the hood, and only two had links.
- **Wrong or missing project facts.**
  - The AI Financial Agent was marked private, but its repository (`HackerRank-1`) is public.
  - The music project had no name and no link, although it is Musify, with a live app and a public repository. The `musify-eta` deploy is a different, broken build: don't link it.
  - "SIH Agri AI" is Bhoomi, Smart India Hackathon problem SIH26131.
- **Expertise listed several skills twice.**
  - JavaScript and Git appeared both in the skill groups and in the toolkit strip.
  - Interactive UI overlapped UI / UX; Responsive design overlapped CSS; Animation overlapped Motion for React; Vibe coding overlapped AI coding tools and Rapid prototyping; REST APIs overlapped Frontend ↔ backend.
  - The "used in" project names ran straight on from the descriptions on narrow screens.
- **About repeated the hero.** It opened by restating "frontend developer and AI&DS student". Its two interest lists shared three items.
- **Journey.**
  - The education text repeated the section intro word for word.
  - AHAL AI looked like any other entry.
  - The certification's issuer read only "Verified".
  - The projects entry listed four builds without saying where they came from.
- **Contact.** GitHub and LinkedIn were small buttons beside the email. There is no résumé PDF, so the résumé button stays an email request.
- **3D boot.**
  - On a first visit (cold shader cache), the floor-reflection pass compiled every shader variant synchronously: a 1.8 s main-thread task, with the studio live after 9 s.
  - Adaptive resolution was tied to 60 Hz (see section 14).

## 16. What Phase 3 changed

- **Case studies** (`content.ts` `Project`, `CaseStudy` in `Work.tsx`, `work.css`).
  - Each project with verified detail now has *The problem*, *The approach* and *Under the hood*.
  - An architecture rail draws its pipeline as numbered steps: horizontal from 900 px up, vertical below.
  - Musify shows two real screens, captured signed-in from musify-adv.vercel.app on a 390 px phone viewport (`public/shots/`).
  - Each case takes its plate's lead colour: coral, periwinkle, or HH Goa's yellow.
  - The rail is drawn by a GSAP tween of `--rail` inside `matchMedia(MOTION)`; under reduced motion it is simply complete.
  - Projects can carry several links: the first is the primary button and the plate's link, the others are text links.
- **Sources for the case studies.**
  - AI Financial Agent: the `HackerRank-1` README.
  - Voice RAG: its README, without the README's "sub-50ms" or "enterprise-grade" claims.
  - HH Goa 2026: both apps' manifests and routes.
  - Musify: `Backend/RECOMMENDATIONS.md` and `ai.service.ts`.
  - Bhoomi: its private repository, credited only to Tharun's verified part, the Flutter farmer app.
  - The Placement Platform has no verified detail, so it gets no case study.
- **Expertise.**
  - Four groups: Frontend Engineering, AI Engineering, Development and Systems, Tools and Workflow. Each skill appears once (25 in all).
  - The toolkit strip is gone. Its logos now sit beside the skill they name, in a slot every row keeps so the names align.
  - Projects a skill was used in are separate tags under its description.
  - Next.js, Python and Flutter were added because the project repositories show them in use. There are no percentages.
- **About.**
  - The lead now says where Tharun is: the second year of the degree, and his role at AHAL AI.
  - The body says which problems he enjoys, without repeating the principles.
  - Each interest is in one list only.
- **Journey.**
  - AHAL AI sits on its own panel, with a filled node and a "Current role" label. Dates, text and tags are unchanged.
  - The projects entry names where each build came from: SIH26131, HackerRank Orchestrate (September edition), HH Goa 2026, and Musify. It claims participation only, no results.
- **Contact.** GitHub and LinkedIn are full-width rows with large handles, under the email. The résumé request stays an email link.
- **Studio.**
  - `floorReflection().compile()` precompiles the render-target shader variants (no tone mapping, linear output) next to the main `compileAsync`. The transmission pass uses the same variants.
  - Adaptive resolution is judged against the display's own frame period: the lower quartile of 16 rAF intervals, measured while the chunk loads, and never stricter than 60 Hz.

## 17. Phase 3 verification (measured 2026-12-04)

The pane could not be used for timing in this session, because the Claude window was covered (rAF at 1–2 fps,
`document.hasFocus()` false). So the production build was measured with headless Chrome over CDP, using the scratch
script `measure.mjs`. WebGL ran on the real GPU: *ANGLE (Intel Iris Xe, Direct3D11)*. The viewport was 1440×900 at
DPR 1.25, and each run used a fresh profile, so the cold load also has a cold shader cache.

| Desktop | Before (Phase 3 content, old boot) | After |
|---|---|---|
| Cold load: LCP / CLS | 2.46 s / 0.0007 | 1.50 s / 0.001 |
| Cold load: longest task | 1,819 ms | 714 ms |
| Cold load: studio live | 8.99 s | 4.88 s |
| Warm load: LCP / longest task / studio live | 0.95 s / 389 ms / 3.04 s | 0.35 s / 257 ms / 1.78 s |
| Hero scroll, p95 | 33.4 ms | 20.2 ms |
| Gallery, first pass (18 s), p95 | 33.4 ms | 33.3 ms |
| Gallery, second pass, p95 | 17.0 ms | 17.1 ms |
| Finale scroll, p95 | 49.8 ms | 33.5 ms |

A cold run with boot marks found where the time went:

- The mirror pass took 2,516 ms before the fix and 98 ms after.
- The first full render took 1,388 ms before and 345 ms after.
- The remaining long task of about 550–700 ms also appears on the phone run, where no studio loads. It is the app's own start-up, not WebGL.

**Phone, 375×812 at DPR 3 with touch emulated (no CPU throttling):**

- Cold load: LCP 2.19 s, CLS 0, longest task 559 ms. Warm load: LCP 0.24 s.
- The studio is never created.
- Scroll p95 is 17.0–17.1 ms in every section.

**Checks (Playwright, production build unless stated):**

- Reduced motion (emulated): every case study, tag and rail is visible, with no reveals pending.
- Keyboard: focus goes from the Musify primary button to its GitHub link, then to each screenshot. Each shows the coral focus ring, and focusing finishes any entrance still waiting.
- Tablet, 768×1024: the case study is two columns, and the screens sit side by side under the text.
- Phone, 390×844: the pipeline runs vertically, and nothing in any case study overflows.
- Forty random jumps, then a reverse sweep: no errors.
- Resize 1440 → 820 → 1440: the stage goes to the poster and back to live, and the canvas follows the viewport.
- Refresh halfway down the Journey section: scroll is restored and the visible entries are revealed.
- External links: GitHub (profile and four repositories) and the Musify app return 200. LinkedIn sends logged-out visitors to its sign-in wall, so the profile could not be confirmed.
- `npx tsc -b`, `npx oxlint` and `npm test` (6 of 6) pass, and `npm run build` completes.

**Not measured:** frame times in the pane, real phones, Safari and Firefox.

## 18. Phase 3 known limitations

- **First pass through Selected Work:** the plate entrances still drop frames (p95 33.3 ms). The first scroll into the finale is similar (p95 33.5 ms). Both settle to about 17 ms once played.
- **Musify screens:** they are phone captures at 420×910, because the pane was too narrow for a sharp desktop capture.
- **Bhoomi:** its repository is private, so the case study is the only public source, with no link.
- **Placement Preparation Platform:** it has no verified stack or detail, so it has no case study.
- **HH Goa 2026:** the repository's commits are by other accounts, so Tharun's part is not stated.
- **AHAL AI:** there is no link. A public `AHAL-V2` repository exists, but its connection to AHAL AI is unverified.
- **Certification:** the issuer is unknown. It reads "Verified certificate".
