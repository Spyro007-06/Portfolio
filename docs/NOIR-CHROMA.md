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

# Phase 4 — the hero

## 19. Phase 4 audit (2026-12-04)

Hero only. Findings before any change, from the code and from real-GPU captures at 1440×900, 1920×1080, 1280×720,
768×1024 and 375×812:

- **The sculpture was strong, so it was kept.** It is a specific object (a stoneware dial with an engraved scale, a titanium yoke, a glass prism, coral knobs), not a generic primitive. Its weaknesses were in its finish and its base:
  - The plinth sat straight on the floor. With no shadow line under it, the base read as a bowl.
  - The two titanium finishes (roughness 0.32 and 0.14, the same warm tint) looked alike and turned bronze under the tungsten key. Nothing chrome, satin or dark stood beside them.
  - Glass dispersion 4 spread a rainbow across the prism's faces.
- **Light and environment.**
  - The rim was cool and weak (70–150), so there was no orange rim and the object's back edge merged with the wall.
  - The back-wall light slot ran the full height of the room, up behind the navigation.
  - The front fill was a narrow strip behind the camera, so the yoke's shadow side went flat.
  - Latent: since three r163, a material lit through `scene.environment` takes `scene.environmentIntensity` and ignores its own `envMapIntensity`. The floor's 0.4 and the glass's 1.35 have never applied.
- **Camera.** Two key poses, eased in and out. The camera dollied in from 10.2 to 7.4 with 23° of orbit, slow at both ends, and stopped short of the object. It never showed the yoke end-on or moved past the object.
- **Choreography.** One scrubbed tween moved and dimmed the whole hero block. There was no scroll cue, and the facts row stayed in place while the camera brought the dial under it.
- **Layout.** The headline was sized by width only. At 1280×720 that left the facts row below the fold.
- **Kept as they were, with no demonstrated reason to change:** asset loading (posters preloaded, the studio chunk lazy and wide-only), the still render on phones and portrait tablets, reduced motion, context-loss handling, disposal, adaptive resolution and the renderer settings. The line-mask headline reveal followed by the lead and the buttons was already in place and is unchanged.

## 20. What Phase 4 changed

- **Sculpture** (`instrument.ts`): the same object, refined.
  - A turned graphite foot with a chamfered top edge and a recessed neck. The stoneware dial now floats over a dark shadow reveal.
  - Five metals, told apart by roughness and tint rather than colour:
    - mirror chrome (roughness 0.05) for the stem and the pins;
    - satin (0.24) for the bearing and the end plates;
    - brushed titanium (0.38, anisotropic, a cooler tint) for the yoke;
    - coral anodizing for the knobs (unchanged);
    - graphite (0.36, with lathe-mark roughness and a clear coat) for the foot.
  - Glass roughness 0.035 → 0.02, and dispersion 4 → 1.3: a trace of spectrum at the edges.
  - The baked occlusion moved up to the dial's new underside.
- **Light and environment** (`studio.ts`, `choreography.ts`).
  - The rim is amber (#ff8a52) in the hero and the cool daylight colour at night, through a new `amber` pose key. In the hero it sits 45° up behind the object with an 8-unit cutoff: it edges the yoke and the glass, and is spent before it reaches the floor in front of the copy.
  - The soft fill is the front softbox in the environment, now wider (18) and brighter (2), on the camera's side.
  - The light slot is lit from a floor recess and fades out by head height, both in the room and in the environment, so nothing bright runs up behind the navigation.
  - No new lights, bloom or particles. The floor stays dark and neutral: an amber strip in the environment was tried and removed, because it tinted the floor brown.
- **Camera** (`choreography.ts`).
  - Opening: a lower three-quarter view (azimuth −0.62, polar 1.35), with the object right of the headline.
  - Scroll: a quadratic Bézier through three poses (de Casteljau on `smoothstep` progress), so the camera never pauses at the middle. It orbits about 70° toward the rim and closes from 10.6 to 4.8. Under the rising About sheet it rises and travels on past the object toward the back wall. Meanwhile the turntable and the prism turn to show the yoke and the glass end-on, the key drops low, and the rim takes over.
  - Two scratch poses, so resolving a pose still allocates nothing per frame.
  - Pointer, fine pointer only: the existing camera lean, plus a few degrees of turntable yaw and a small shift of the key light. Nothing on touch or under reduced motion.
- **Copy and choreography** (`Hero.tsx`, `hero.css`).
  - One scrubbed timeline on the camera's own progress (`top top` → `bottom top`):
    - the scroll cue fills and clears in the first 8 %;
    - the facts fade out by 18 %, before the orbit brings the dial under them;
    - the headline drifts up slightly while the block drifts down;
    - the copy dims to 0.2.
    - Everything reverses exactly.
  - A desktop scroll cue in the right margin: a vertical label, and a hairline that fills with scroll progress. It is hidden on stacked layouts.
  - The entrance animations of the facts and the cue moved to their children, so CSS and GSAP never animate the same element.
  - The headline is sized by width and capped at 12 svh, and short landscape screens get a tighter rhythm, so the facts stay above the fold at 1280×720.
  - The lead is 28.5 em wide (it was 38 ch). An em width does not change when the web font swaps in, so the line breaks do not either.
  - Each headline line box is exactly one line high (`height: 1lh`, content-box so the mask's padding stays outside it). The fallback fonts made each line about 2 px taller, and the vertically centred copy moved when the web fonts arrived. Fallback and web fonts now give the same hero layout, to the pixel, at all 21 viewports checked (320×640 to 2560×1440). No headline line wraps at any of them.
  - The buttons are the global `.btn` components and are unchanged.
- **Posters.** `hero-wide`, `hero-square`, `contact-wide` and `contact-square.webp` were re-rendered from the new scene. Each is 4–9 % smaller.
- **Tests.** Hero continuity now spans three poses, and a new test checks that the camera never stalls.

## 21. Phase 4 verification (measured 2026-12-04)

**Method.** The baseline is a production build of `c13128e` served from a separate worktree. Both builds were measured the same way as in section 17:

- headless Chrome over CDP, with WebGL on the real GPU (*ANGLE, Intel Iris Xe, Direct3D11*);
- desktop at 1440×900 and DPR 1.25; phone at 375×812, DPR 3, touch emulated;
- a fresh profile for every cold load;
- runs interleaved, before then after (phone runs in both orders).

**Desktop: 3 interleaved pairs, ranges (median).**

| Desktop | Before | After |
|---|---|---|
| Cold load: LCP | 1.35–1.44 s (1.41) | 1.30–1.66 s (1.38) |
| Cold load: CLS | 0.0007–0.0011, nav text only | 0.0007–0.0009, nav text only |
| Cold load: longest task | 554–755 ms | 573–709 ms |
| Cold load: studio live | 4.60–4.69 s | 4.59–4.92 s |
| Warm load: LCP / studio live | 284–300 ms / 1.79–1.85 s | 304–320 ms / 1.80–1.85 s |
| Hero scroll, p95 | 16.9–17.0 ms | 16.9–17.2 ms |
| Gallery, first / second pass, p95 | 33.3–33.4 / 16.9–17.0 ms | 33.3 / 16.9 ms |
| Finale scroll, p95 | 16.8–33.4 ms | 17.1–33.2 ms |

- **Frame cost.** Uncapped hero frames (vsync and the frame-rate limit off), median per frame:
  - at rest: 4.2–4.8 ms after, against 5.1–5.7 ms before;
  - scrolling: 6.6–7.4 ms after, against 6.8–9.4 ms before.
  - The p95 of this bench swings by tens of ms between runs, so it is not compared.
- **Bundles.** Raw and gzip -9:

  | Bundle | Before | After |
  |---|---|---|
  | Studio chunk | 545.6 kB / 138.5 kB | 546.4 kB / 138.7 kB |
  | Main script | 454.2 kB / 150.5 kB | 455.0 kB / 150.7 kB |
  | CSS | 35.8 kB / 8.0 kB | 36.8 kB / 8.2 kB |

- **Draw calls.** One mesh was added (the foot). Like the rest of the object, it is drawn in the main, contact-shadow and floor-reflection passes. There are no new lights, render passes or textures.
- **First drafts were not shipped.** A first version measured a desktop CLS of 0.006–0.011, from the hero re-wrapping and re-centring when the web fonts swapped in. The em-width lead and the one-line headline boxes removed it; that is the build measured above.

**Phone: 10 interleaved pairs (5 in each order).**

- Cold-load LCP is the still render. Medians are 1.42 s before and 1.54 s after. The ranges overlap (1.27–1.57 s before, 1.32–1.80 s after), and the difference is not significant at this sample size.
- Longest task: equal once the order is reversed (552–598 ms after against 570–579 ms before).
- CLS:
  - 0 in all 10 runs before; 0 in 7 runs after, and about 0.010 in 3.
  - The cause predates this phase. The phone lead fills the column and wraps to 5 lines in the fallback font and 6 in Inter, so the still render drops about 25–28 px when Inter arrives. It does so in both builds.
  - A run records it only if the render painted before the font arrived.
- Warm load: LCP 0.16–0.24 s in both.
- The studio is never requested.

**Checks.**

- Fallback and web fonts give the same hero geometry, to the pixel, at 21 viewports from 320×640 to 2560×1440. No headline line wraps at any of them.
- The facts end above the fold at 1280×720 (691 px), 1366×768 (738), 1024×768 (737), 1440×900 (864) and 1920×1080 (1040).
- Reverse scroll from 100 % to 0 % restores every opacity and transform exactly.
- The pointer is read only under `(hover: hover) and (pointer: fine)`, so it changes nothing on touch screens.
- Reduced motion: no studio chunk, the poster is shown, and the cue is static.
- Phone and portrait tablet: stacked layout with the square poster, and the cue is hidden.
- `npx tsc -b`, `npx oxlint` and `npm test` (7 of 7) pass, and `npm run build` completes.

**Not measured:** real phones, Safari, Firefox, and high-refresh displays.

## 22. Phase 4 known limitations

- **Stacked branch.** It is built on Phase 3 (PR #14), which is not merged yet.
- **The finale shares the object.** The finale behind Contact uses the same instrument, so it also gets the new materials, the foot and the shorter light slot. Its rim stays the cool daylight colour, and its poster (`contact-*.webp`) was re-rendered.
- **`envMapIntensity` is still not applied.** The floor's and the glass's values are ignored by three r163+ (see section 19). The look was tuned with that behaviour, so it was left as it is.
- **Bearing disc.** It reads a little dark at the opening angle.
- **Phone font swap.** On phones the lead re-wraps when Inter arrives (section 21). This predates Phase 4. The clean fix is a metric-matched fallback font for the whole site, which is a global typography change and outside this phase.
- **`1lh` support.** It needs Chrome 109, Safari 16.4 or Firefox 120. Older browsers ignore it and keep the old behaviour.

## 23. The Living Core: audit (2026-12-05)

Starting point: Phase 4 (`03d9f93`). Findings before any change:

- **Two objects, three scenes.** The hero and the finale each showed the instrument; Selected Work had its own gallery of plates. Between them the 3D switched off. Nothing travelled.
- **Stage toggles.** `Stage.tsx` switched the studio by section (hero, work, contact) with separate ScrollTriggers.
- **Opaque sheets.** About and Expertise are paper sheets with `isolation: isolate`, painted over the fixed canvas. Nothing in 3D could appear on them.
- **Kept:** the palette, type, copy, section order and every project fact; the room, the gallery and its plates; Lenis on the GSAP ticker; posters first, the lazy studio chunk, stacked layouts with stills, reduced motion and context-loss handling.

## 24. What the Living Core changed

- **One sculpture** (`src/stage/core.ts`, which replaces `instrument.ts`). A kinetic object, not primitives:
  - an outer ring of six engraved ceramic sectors with index ticks;
  - a crowned chrome band on pins;
  - an inner graphite gimbal with an emissive coral inlay line;
  - a glass prism core between spider plates, wound with a glowing helix;
  - 24 titanium blades and three orbit trails.

  Every layer turns on its own axis. One `apply(state)` drives it from 15 numbers (`CoreState`).
- **Six stages, one object** (`STAGES` in `choreography.ts`):

  | Stage | Section | What changes |
  |---|---|---|
  | Formation | Hero | Assembles: rings close, glow low |
  | Awakening | About | Gimbals open, the inlay lights |
  | Precision | Selected Work | Rings square up; the blades align as index marks |
  | Complexity | Expertise | Sectors part, blades lift onto orbits, trails run |
  | Evolution | Journey | Turned further, glow at its strongest |
  | Completion | Contact | Closed again, restrained |

  Projects get variants of Precision (`data-core-variant`), so each composition differs.
- **Slots, not scenes.**
  - Each section marks the negative space the sculpture may use with an empty `div.core-slot[data-core]`.
  - `Stage.tsx` measures slots on every ScrollTrigger refresh.
    - `data-core-after` starts a slot below a sibling. Beside a sticky column, the sculpture also stays below that column's foot.
    - `data-core-beside` starts a slot to the right of a sibling's actual glyphs. The About statement wraps differently at every width.
  - `placeCore` maps the scroll position to centre, size and the two stages being mixed. It is a pure function of `scrollY`, so fast, reverse and repeated scrolling land on the same frame. Rules:
    - slots that nearly touch (hero → About) share a glide;
    - with copy between two slots, the sculpture rides off with its slot and is handed on only when it is fully off screen (orbits included);
    - if the next slot is already in view, it climbs in from the bottom edge, 1.6× the page speed;
    - beside a sticky column (Journey) it draws in to nothing as the slot closes, instead of sliding under the column.
- **Selected Work.**
  - It appears under the section title, left of the Musify record and beside the Bhoomi panel.
  - The other four projects fill their width or leave too little room (the Finance plate leaves 185 px). It waits for them to pass, which keeps it off their copy and images.
- **One canvas, see-through paper.**
  - The canvas is transparent and sits above the paper backgrounds (`[data-paper]`), below the section content.
  - Each frame, after the scene, a fullscreen pass erases the room wherever paper is on screen, with rounded top corners and the sheets' entrance scale. The sculpture writes stencil 1 and survives the pass.
  - When paper fills the screen, the room isn't drawn at all.
- **Camera-relative sculpture.**
  - The sculpture hangs on a ray through its slot's screen point, at the pose's depth, sized to the slot. Its environment and the orange rim spot turn with the camera, so nothing jumps when a set cuts.
  - In the rooms it is pulled nearer when that depth would sink it into the floor. On screen nothing changes; only its reflection does.
- **Formation on load.** The live sculpture first matches the poster it fades in over. After 0.7 s it opens and locks back together over 2.4 s.
- **Fallbacks.**
  - The four posters were re-rendered from the new scene.
  - Two transparent stills (`core-precision.webp`, `core-complexity.webp`, 38–39 kB, lazy) fill the Work-title and Expertise bands. They show until the live sculpture takes over, and for good when it never does: reduced motion, Save-Data, no WebGL. `.stage.is-live ~ main` hides them.
  - Stacked layouts hide every slot.
- **Two boot fixes found by profiling.**
  - The glass's transmission pass needs render-target variants of every opaque material. Left to the first frame, they linked one after another in a single 2.2–2.5 s task. They are now compiled with `compileAsync` against a render target at boot.
  - The glow light is no longer inside `root`. Hiding the sculpture changed the scene's light count and recompiled every material on the first scroll (four tasks of up to 477 ms). The light stays in the scene and goes dark instead.

## 25. Living Core verification (measured 2026-12-05)

Production builds of `03d9f93` and of this change were served side by side (`vite preview`). Each was driven by the same CDP script in headless Chrome at 1440×900, on the machine's GPU (ANGLE, Intel Iris Xe, D3D11). Runs alternated, two of each. Headless Chrome paced frames at about 6.9 ms here, so a frame interval of 13.8–14 ms means one missed interval at that pace, not at 60 Hz.

| | Baseline `03d9f93` | Living Core |
|---|---|---|
| Studio live after navigation | 2.28–2.61 s | 2.87–3.25 s |
| Longest task during boot | 274–293 ms | 277–290 ms |
| LCP (headless) | 728–868 ms | 816–1016 ms |
| CLS | 0.0006–0.0007 | 0.0006–0.0007 |
| First slow scroll down (1200 px/s): frames > 50 ms, worst | 3, 111–118 ms | 4, 125 ms |
| Slow scroll up, fast down/up (6000 px/s): frames > 25 ms | 0–2 | 0–1 |
| Same passes: p95 frame interval | 7.1–13.7 ms | 13.8–13.9 ms |
| Entry into Selected Work (2400 px/s), and 5× repeated at 9000 px/s | p99 ≤ 7.3 ms | p99 ≤ 14 ms, no frame > 14 ms |
| Contact (finale) pass, worst frame | 14–27.9 ms | 14.1–21.1 ms |
| Heap after GC, before → after the passes | 9.0–10.1 → 9.7–10.4 MB | 9.6–9.7 → 10.7–11.4 MB |
| Console errors and warnings | none | none |

- **Leak check.** Four rounds of six full-page passes and twelve jumps into Selected Work, with GC before each reading. Heap 9.8 → 10.3 → 12.0 → 10.5 → 10.7 MB, so it does not climb (baseline 8.6 → 10.4). DOM nodes 2848 (baseline 2832, +16 for the slots and stills); listeners 242 (238).
- **Bundles (gzip):** main 154.3 kB (baseline 152.7); studio chunk 145.0 kB (141.0); CSS 8.6 kB (8.3); prerendered HTML 142.1 KiB (140.6).
- **Tests:** 12 pass. Five are new: no crossing copy between slots, continuity at every pixel of scroll, held sculpture inside its slot, stage keyframes and clamping, and the sticky-column ceiling. `tsc -b` and oxlint are clean.
- **Captured and inspected:**
  - every half-viewport of the page at 1440×900, and every three quarters at 1024×768 and 900×700;
  - reduced motion at 1440×900; `--disable-3d-apis` at 1440×900; a 390×844 phone;
  - the Journey ending in seven steps;
  - resize between 1440×900, 1180×820 and 1280×720 at About, Expertise and Musify, with slots re-measured;
  - a reload mid-page (scroll restored, live again);
  - `WEBGL_lose_context` (falls back to the poster, live again after restore, still one canvas);
  - the poster-to-live handover frame by frame.

## 26. Living Core known limitations

- **Selected Work.** The sculpture is in two of six project compositions, by design: the others leave no room that doesn't cover copy or plates. Giving all six a place would mean changing their layouts. *(Done in §27: all six now have a place.)*
- **Steady frame pacing.** At headless Chrome's ~6.9 ms pace, more frames take two intervals than in the baseline (p95 13.8 vs 7.1 ms in the same passes). No steady pass had a frame over 25 ms. This was not measured on a 60 Hz display or real phone/tablet hardware.
- **Time to live is about 0.6 s later.** More programs compile, in parallel and without a long task; the poster covers the stage meanwhile.
- **Medium gaps.** If a slot is already fully on screen when the sculpture is handed to it, the sculpture climbs in across the bottom edge and briefly sits below the slot. No current layout does this at the widths tested. *(Superseded in §27: there is no hand-off any more; the sculpture crosses receded.)*
- **No WebGL.** Three.js logs its own "could not create a WebGL context" errors before the page falls back. As in the baseline, the studio chunk is still downloaded first.
- **Glass over paper.** three r180's transmission pass clears to white at half alpha, so over the paper sections (no room behind) the prism reads lighter than over the sets.
- **Fallback stills** don't show the trails, and the Formation intro has a hairline of misregistration in its first frame (ambient motion against the static poster).

# The Living Core, always present

Asked for: a centrepiece that keeps transforming in the background as the page scrolls, with effects around it and motion, and spacing that leaves the transformation visible.

## 27. What changed (2026-12-05)

- **It never leaves.** Between slots the sculpture used to ride off screen and be handed on. Now it stays on screen and *recedes* instead:
  - `placeCore` returns `presence` (0–1) as well as centre and size. In a slot it is 1. Crossing copy, the sculpture shrinks to 72% (`GHOST.size`) and fades to 22% strength (`GHOST.strength`).
  - Presence is driven by geometry: the share of the disc outside every slot's band, squared, so it is already back to 0 while any real part of the disc is over copy. In a crossing it is also limited by time near each end (`SETTLE`), so it fades before it moves and settles before it brightens.
  - A slot carries the sculpture up with its bottom edge until it is a fifth of its size past the top of the screen (`BEYOND`). The next slot brings it in from the same distance below. A crossing takes at least 0.8 viewport heights of scroll (`TRANSIT`), on a smoothstep, so the speed stays under 4 px per px of scroll.
  - It is still a pure function of `scrollY`: fast, reversed and repeated scrolling land on the same frame.
- **How it recedes.** After the main pass, a full-screen pass inside the sculpture's stencil blends it towards what is behind it:
  - over paper, alpha falls so the HTML paper shows through;
  - over the room, it blends towards the fog colour (#101114).
  
  The glow, rim light, trails and motes fade with it. Their fade is applied after the colour-space conversion, so 22% means 22% on screen.
- **Effects around it.** A field of motes (900 on the high tier, 480 on balanced) on the trails layer. Half sit on the orbit planes and half on tilted shells; each lights at its own threshold of a new `motes` channel in `CoreState`. Per stage: Formation 0.3, Awakening 0.75, Precision 0.45, Complexity 1, Evolution 0.85, Completion 0.3. In Precision they line up into rings with the blades; in Complexity they become a loose cloud. They are warm (coral) at the head and cool (#9fb2ff) at the tail.
- **Motion.** Scrolling kicks a damped spring (ω 11.4 rad/s, ζ 0.6) driven by scroll speed. It adds to yaw, pitch and the dial, and swirls the motes, then settles. The sculpture also floats by 1.1% of its size. Both are transient: the pose at rest is still a function of scroll alone. Reduced motion never loads the studio, so it sees neither.
- **Slots.**
  - **Selected Work: all six projects now have a place**, each in its own spot:
    - Finance: under the plate, left of the story;
    - Voice: beside the name, above the pipeline (the story moves below it);
    - Goa: above the title, left of the card;
    - Placement: in the drop above its plate;
    - Musify and Bhoomi: as before.
    
    Desktop only (≥1024 px). The page grows by about 800 px at 1440×900; phones are unchanged.
  - **Expertise:** a second slot follows the sticky intro down the left column (`.expertise__follow`, ≥1024 px).
  - **Hero:** the slot stops at the content column's edge, and starts right of the copy's glyphs (`data-core-beside`).
  - A sticky column's own height now counts when it is measured (`Stage.tsx`). A slot under it starts below the column's foot, and a sculpture arriving there comes forward only below it.

## 28. Verification (measured 2026-12-05)

**Placement**, from the live page with the debug hooks (dev build, headless Chrome):

| Viewport | On screen (≥ ⅓ of the disc) | At full strength (presence > 0.9) |
|---|---|---|
| 1440×900, before | 59.1% of the scroll | — |
| 1440×900 | 100% | 40.1% |
| 1920×1080 | 100% | 47% |
| 1280×720 | 100% | 35.2% |
| 1024×768 | 100% | 42.9% |

The 1920, 1280 and 1024 rows were taken before the last glide and hero adjustments.

- **Overlap.** Every visible text, image and control was tested, respecting overflow clipping, against the sculpture's disc wherever presence > 0.5. There were 0 hits at 1024×768, 1280×720, 1440×900, 1920×1080 and 2560×1440.
- **Contrast** of the secondary text colour against the worst 0.1% of pixels inside the receded sculpture's disc (1440×900):
  - light sections: 6.6:1 (11.0:1 with nothing behind);
  - dark sections: 5.6–6.2:1 (8.3–12.1:1).

**Performance.** Production builds of `f9d8ab3` and of this change were served side by side, under the same conditions as §25. Runs alternated, three of each.

| | `f9d8ab3` | This change |
|---|---|---|
| Studio live after navigation | 2.90–2.94 s | 2.92–3.44 s |
| Longest task during boot | 279–297 ms | 282–288 ms |
| LCP (headless) | 796–848 ms | 816–1288 ms |
| CLS | 0.0006 | 0.0008–0.0013 |
| First slow scroll down: frames > 50 ms, worst | 4–5, 125–132 ms | 4–5, 125–139 ms |
| Slow up, fast down/up: frames > 25 ms | 0 | 0–2 |
| Same passes: p50 / p95 frame interval | 7.0 / 13.8–13.9 ms | 7.0 / 13.9–14.0 ms |
| Same passes: frames delivered | — | 5–7% fewer |
| Selected Work entry and 5× repeated: p99 | ≤ 14 ms | ≤ 14.1 ms |
| Heap after the passes | 10.3–11.0 MB | 10.6–11.3 MB |
| Console errors and warnings | none | none |

- **Bundles (gzip):** main 154.7 kB (154.3); studio chunk 147.0 kB (145.0); CSS 8.75 kB (8.6); prerendered HTML 142.3 KiB (142.1).
- **Tests:** 14 pass. Changed and new:
  - at full strength it is only in negative space, and it moves only while receded;
  - it never leaves the screen and reaches full strength in every slot;
  - presence changes by less than 0.05 per px of scroll;
  - it arrives under a sticky column only below the column.
  
  `tsc -b` and oxlint are clean.
- **Fallbacks**, against `f9d8ab3`:
  - 390×844 phone: 13 frames down the page, pixel-identical apart from reveal timing;
  - reduced motion and `--disable-3d-apis` at 1440×900: stills and posters as before, the studio never goes live, and no new console messages.

## 29. Known limitations

- **Short viewports.** At about 900 px tall and below, the sticky intros of Expertise and Journey leave less than the 140 px minimum beside them, so those sections show only the receded sculpture. At 1280×720 that leaves 35% of the scroll at full strength.
- **Receding over the set** blends towards one fog colour, an approximation of the room behind it. The floor reflection in the rooms does not recede with the sculpture.
- **The hero handover** shifts slightly between poster and live frame at 1024, 1280 and 1440 wide and above 1760 px, since the slot now stops at the content column.
- **Frame pacing.** The extra passes cost 5–7% of delivered frames in headless Chrome at its ~6.9 ms pace, with p50 and p95 unchanged. This was not measured on a 60 Hz display or on real tablet hardware.
- **The motion is desktop-only.** Phones and tablets in stacked layouts keep the stills, as before.

# The Thread

Asked for: a complete redesign of the layouts, scroll animation, effects and 3D model, with one continuous flow through the whole site, like a spine or a timeline. Chosen with the user: **The Thread**, on **one continuous dark** page. This supersedes the Living Core, the studio sets and the light sheets (§4, §10–§29 describe the old version).

## 30. What changed (2026-12-05)

- **One filament, the length of the page.** A single 3D thread runs from the hero to the footer and is drawn by scroll. It is the only WebGL object; the studio, the sculpture, the rooms and the render stills are deleted (`studio.ts`, `core.ts`, `choreography.ts`, `Render.tsx`, `public/renders/`).
- **It takes a form at each chapter**, read from `[data-thread]` nodes in the DOM, in reading order:
  - **Hero:** a conical coil (5.5 turns) that spins slowly about its axis and narrows into the line. A 3.4 s intro draws it on load.
  - **About:** one loop round each principle's number.
  - **Work:** one loop at each project's head.
  - **Expertise:** the line splits into a three-strand braid beside the skills and closes again below them.
  - **Journey:** a bead at each year. The bead lights, and the year fills in, as the thread reaches it.
  - **Contact:** a trefoil knot beside the email, finished when the reading line reaches its middle.
  - **Between chapters** it leaves the lane and swings out across the page in a lifted arc (`Swing`), then returns to the next chapter's dot.
- **How it is drawn.** World units are CSS px and the camera is locked to the page, so a node on the page plane stays exactly on its DOM box at any scroll position. A reading line at 60% of the viewport sets how much is drawn. Each form maps its own height to its own length, so a coil or knot draws steadily instead of all at once. The drawn end has a hot coral tip with a glow and a point light. Periwinkle pulses run back along the drawn line.
- **Geometry** (`src/stage/path.ts`, no three.js) is pure: centripetal Catmull–Rom through the node control points, sampled at most 6 px apart, with vertical leads round lane nodes so the line runs straight down the lane between them. The renderer (`src/stage/thread.ts`) builds a tube with parallel-transport frames and per-sample radius. It cuts the tube at the head in the shader.
- **Layouts.** Every section is dark. Each chapter is set off a left lane (`--lane`) with a numbered chapter head (`01`–`05`) whose dot the thread passes through. About, Work and Journey are rebuilt as rows hung on that lane: principles as rows, projects as alternating station heads with plate and story, Journey as a year column.
- **Fallback.** Phones and portrait tablets (stacked), reduced motion, Save-Data, no WebGL and a lost context all get the same 2D version: a CSS rail down the lane, filled by scroll, with chapter dots, and SVG drawings of the coil and the knot that draw in with `animation-timeline: view()`. An inline script in `index.html` decides before first paint, so the page does not swap layouts after boot.

## 31. Verification (measured 2026-12-05)

- **Tests:** 7 pass (`src/stage/path.test.ts`):
  - every bead lies on the thread;
  - the drawn length never shrinks and covers the whole thread at the end;
  - the knot draws steadily and is finished a little past its middle;
  - the intro ends at the narrow end of the hero coil;
  - between beads the line stays within 2 px of the lane;
  - the braid strands part from and rejoin the main line.
  
  `tsc -b` and oxlint are clean.
- **Bundles (gzip):** main 150.1 kB (was 154.7); thread chunk, with three.js, 126.3 kB (studio chunk was 147.0); CSS 8.4 kB (8.75). Prerendered HTML: 152.8 KiB. The six render stills are no longer downloaded.
- **In the browser** (dev build, in-app browser):
  - **1440×900 and 1246×728:** coil and intro, the swings into Work and into Contact, the loops, braid, beads and knot were all checked by eye. The knot is complete and fully on screen above the end of the page, and the email sits on one line.
  - **382×728:** the 2D rail, chapter dots and the SVG coil and knot.
  - No console errors from the current code.

## 32. Known limitations

- **Performance was not measured.** No frame timing, LCP or heap comparison was run against the Living Core build, and nothing was tried on real phones or tablets.
- **Reduced motion and `--disable-3d-apis`** were not checked in a browser this round. They take the same code path as phones (the inline script never adds `thread-3d`).
- **Tablet landscape** (stacked off, 1024–1180 px wide) was not checked by eye.
- **The thread material** is one bright metal. On a long straight run it can read as a plain white line.

# The cover

Asked for: an opening where the name fills the screen, and scrolling flies the camera closer to the name and through it into the rest of the page. Then, on review: nothing of the page may show until the camera is fully through the name, and inside the name the camera should fly down a tunnel of threads that weaves into the page's single thread. Built as: the name cut out of an ivory sheet, the camera flying through the full stop in "B.L" and down a woven tunnel whose threads meet at the free end of the hero coil.

## 33. What changed (2026-12-05)

- **The sheet.** `src/components/Cover.tsx` draws one ivory sheet over the first screen, on a 2D canvas: filled ivory, with the name and its full stop punched out. Each letter sits where a hidden SVG text puts it, so kerning and tracking are the browser's own. A coral ring rims the full stop. The canvas is redrawn only when the scroll changes or while the letters fade in. It replaced an SVG mask, which had the GPU re-rasterise the whole screen every frame (§34). Three labels sit in the corners (role, place, "Scroll to enter"; the prompt is `hero.enter` in `content.ts`).
- **Type.** Space Grotesk 600 with −0.07 em tracking. It is set as large as the screen allows: one centred line on desktop, two lines flush left ("Tharun" / "B.L") in stacked layouts. It is measured in the sheet's own width, which excludes the scrollbar. The sheet stays plain ivory until the font has loaded (or 1.5 s have passed), so the screen never jumps on a font swap. Then the letters fade in over 0.9 s.
- **The tunnel** (`src/stage/tunnel.ts`, pure, no three.js). A woven tube of 40 threads: 20 wound each way, 2 turns along its length.
  - **The weave.** Each thread passes alternately over and under the threads of the other family, a plain weave like a braided sleeve.
  - **The shape.** The tube runs straight down the middle of the screen from behind the camera's first position to where the camera comes to rest. There it narrows onto the free end of the hero coil, the first point of the page's thread.
  - **Drawing.** `thread.ts` draws it as one merged mesh with the thread's own material: satin metal, periwinkle pulses running toward the point, and a coral glow where the threads meet.
  - **Depth.** Fog in the page's own dark (`--ink`) drops the far end into darkness. It starts well behind the page at rest, so nothing on the page is touched by it.
- **The flight** (`src/lib/cover.ts`, pure, no DOM). With the live thread, the hold is 200vh of scroll:
  - **The name (first 40%).** The camera flies at the full stop at a steady speed, so the sheet grows as 1 / (1 − q). The letters look into the tunnel. The camera stays on the tube's axis but shifts its view so the tunnel vanishes behind the full stop, which drifts to the centre as if the camera turned to aim at it. The full stop opens to fill the screen and the sheet is hidden.
  - **The tunnel.** The camera comes down the tube from 6× its resting distance, slowing all the way to rest (its distance falls as (1 − p)²).
  - **The weave (from 62%).** The threads are drawn into the point where they meet. Their tails fade into the dark rather than ending in a hard cut. The hero coil comes out of that point (66% to 100%). The coil stays still until the reader lands, so the meeting point holds still through the flight; on the way back up, the tunnel follows wherever the coil has turned it.
  - **The page (from 86%).** The hero copy fades in round the coil. Before that, nothing of the page is drawn: neither the copy nor the thread's reading line.

  The same function drives every layer: the sheet, the hero copy (a 2D scale from the same point), the 3D camera, the tunnel's cut and the coil's draw.
- **Without the live thread** (phones, stacked tablets, no WebGL): the hold is 110vh. The full stop opens onto plain dark at about 70% of it, and the hero fades in over the last fifth.
- **The hold.** The hero sticks (`.threshold` in `App.tsx`, a spacer after it in `cover.css`) for the length of the hold. The Stage measures the page as if the hold were not there. If the 3D path is dropped at runtime, the hold's length changes, so the layout is refreshed. The hero's own exit animation starts once the hold ends, and its entrance plays as the copy fades in (`html.hero-in`). The nav comes down once the reader has landed (`html.cover-landed`), or as soon as keyboard focus reaches it. Focus that lands in the hero while it is still behind the sheet scrolls straight through.
- **Who sees it.** The inline script in `index.html` adds `html.cover-on` only when motion is allowed. Reduced motion, and visitors with no JavaScript, start at the hero as before.

## 34. Verification (measured 2026-12-05)

- **Tests:** 14 pass. `src/lib/cover.test.ts` (5):
  - nothing has moved at the top;
  - at the end of the hold the camera is at rest, the threads have met and the page is in;
  - the flight only moves forward, and nothing of the page shows before the reader is through;
  - without the tunnel the reader comes through later;
  - with no cover the page is at rest.

  `src/stage/tunnel.test.ts` (2):
  - every thread starts on the tube wall and ends exactly at the coil's free end;
  - the two families cross with one thread outside and one inside.

  `tsc -b` and oxlint are clean.
- **Bundles (gzip):**

  | Asset | Now | §31 |
  | --- | --- | --- |
  | main | 153.8 kB | 150.1 kB |
  | thread chunk | 129.4 kB | 126.3 kB |
  | CSS | 8.8 kB | 8.4 kB |
  | prerendered HTML | 153.4 KiB | 152.8 KiB |
- **In the browser** (dev build, in-app browser):
  - **1440×900:** checked at 0, 0.2, 0.36, 0.45, 0.6, 0.72, 0.82, 0.84, 0.93 and 1 of the hold. The lattice shows through the letters. The full stop opens onto the tube. The threads are drawn into the coil's free end as the coil comes out, and the hero is at rest at the end.
  - **Scrolling back up** to 0.6 after the coil had turned: the tunnel still meets at the coil's free end.
  - **After the hold:** the Journey bead still sits on its DOM box.
  - **382×728:** the full stop opens onto plain dark, and the hero fades in after the reader is through.
  - No console errors.
- **Frame timing.**
  - **Setup:** production build in headless Chrome over CDP at 1440×900, WebGL on the Iris Xe through ANGLE/D3D11. Each run starts in a fresh Chrome with the live thread running. The display runs at 144 Hz, so one frame is 6.9 ms. Each run drives the scroll one step per frame for 120 frames; each figure is the median of 5 alternating runs.
  - **The runs.** The name is the first 40% of the hold; the tunnel is the rest. "Page below" is 1800 px of ordinary page further down.

    | ms, CPU 1× | name (sheet + tunnel) | tunnel | page below |
    | --- | --- | --- | --- |
    | SVG mask: median / p95 / max | 7.1 / 20.0 / 21.8 | 6.9 / 7.6 / 14.9 | 7.0 / 7.1 / 14.0 |
    | SVG mask: frames over 20 ms | 32 of 600 | 3 of 600 | 1 of 600 |
    | Canvas: median / p95 / max | 6.9 / 7.5 / 13.9 | 6.9 / 7.1 / 15.0 | 6.9 / 7.1 / 14.0 |
    | Canvas: frames over 20 ms | 0 of 600 | 3 of 600 | 0 of 600 |

    | ms, CPU 4× | name (sheet + tunnel) | tunnel | page below |
    | --- | --- | --- | --- |
    | SVG mask: median / p95 / max | 13.8 / 27.8 / 41.6 | 7.0 / 20.8 / 20.9 | 13.8 / 27.9 / 41.6 |
    | SVG mask: frames over 20 ms | 247 of 600 | 36 of 600 | 240 of 600 |
    | Canvas: median / p95 / max | 7.1 / 27.7 / 41.7 | 7.1 / 27.7 / 34.7 | 13.6 / 41.5 / 62.5 |
    | Canvas: frames over 20 ms | 135 of 600 | 202 of 600 | 173 of 600 |
  - **Where the time went.** A trace of the name phase with the 3D canvas hidden: under the SVG mask, the GPU's main thread spent 9.9 ms per frame, 7.1 ms of it rasterising the sheet. With the canvas it spends 5.6 ms, and the sheet's raster work no longer shows.
  - **So:** the tunnel costs no more than scrolling the page, and with the canvas neither does the name. At 4× CPU the runs vary widely from one to the next. They show the name phase no slower than the page below, not a precise ratio.
  - **A pitfall, for next time.** Some runs in between were taken with earlier test tabs still open in the same headless Chrome, which skews them. Only their direction was used: the tunnel was cheap, and the sheet was the cost. The scripts now close their tab, wait for the live thread, and each set of numbers above comes from a fresh Chrome.

## 35. Known limitations

- **Higher pixel densities were not measured.** The runs use a 1× screen. The canvas is drawn at up to 2× (retina, phones), which fills four times the pixels: cheap for a GPU, but not measured.
- **The tunnel needs the 3D chunk.** It is imported after load. A reader who scrolls in before it is ready sees plain dark through the letters until it arrives. How often that happens was not measured.
- **Not measured on a phone or a 60 Hz laptop.** The CPU throttle stands in for a slower machine only on the main thread, not for a weaker GPU.
- **Reduced motion** was checked only before the tunnel was added, and only by removing the class, not by emulating the real preference.
- **Tablet landscape** and very wide screens (over 1600 px) were not checked by eye.
- **Not built yet:** the other two ideas proposed with the cover: a warm-to-cool material for the thread, and a pull-out ending at Contact.

## 36. The Name Is the Machine: the brief and the plan (2026-12-06)

The user's master brief recasts "Exploded View": the name is a machined object; on scroll the camera pushes in, the B comes apart, and the camera passes between its face plate and core into the page. Tokens: obsidian #090A0D, graphite #20232B, ceramic ivory #E9E5DC, electric periwinkle #8994FF, coral signal #FF735F (rare), steel grey #858B98. Type: Space Grotesk (the 3D name, headings), Manrope (body, nav), IBM Plex Mono (IDs, callouts, coordinates, metadata). Copy stays in `content.ts`.

The plan, mapped to this repository:

- **01 Look-dev** (this section and the next): `lookdev.html` and `src/lookdev/`, dev only, never built. Signed off by the user before 02.
- **02 Signature transition:** the look-dev's object moves into the page as a lazy chunk, as `src/stage/` is today (vanilla three, no R3F). GSAP + ScrollTrigger drive one master camera over a pinned landing. Phase D ends with the B's inner graphite plate becoming the live HTML hero, by matching the plate's projected rectangle to a DOM element in the same frame. This replaces the Thread (`thread.ts`, `path.ts`) and the uncommitted Projector cover (`Cover.tsx`, `lib/cover.ts`).
- **03 Portfolio stack:** the six chapters as HTML/CSS 3D plates (text stays selectable), each with its own motion, plus the layers-panel nav (`Nav.tsx` rebuilt).
- **04 Interactions and case studies:** project modules, and case-study pages prerendered by `scripts/prerender.mjs`, which today writes a single page.
- **05 Refinement:** mobile composition (no WebGL when `STACKED`), reduced motion (static assembled), adaptive quality, measured performance.

## 37. Milestone 01: what changed (2026-12-06)

- **Geometry.** Each letter is traced from the loaded web font (`src/lookdev/outline.ts`: marching squares, then simplification, then nesting into solids and holes) and built as five layers, front to back:
  1. Ceramic face plate, with a rounded bevel.
  2. Graphite core, front half.
  3. Steel support plate, inset 0.022 em, which leaves a channel round the core's sides.
  4. Graphite core, rear half.
  5. Rear plate.
- **Machining details.**
  - **Dowels.** Two per letter, placed by `spots()` on a clearance map so they sit on the strokes' centre lines. They key the core to the face plate and to the rear plate, which takes them in through-holes.
  - **Serial.** The B carries a laser-marked serial up its stem. It appears only in the close-up.
  - **The full stop.** A coral stone in a turned graphite seat, counterbored, with a polished cone under the stone. The stone has 12 sides, with two rings of facets on the crown and two on the pavilion.
- **The inset is traced, not offset.** ExtrudeGeometry's own inset (a negative `bevelOffset`) mis-triangulates the caps in three r180: the L's face filled in as a wedge, with cap area 0.1965 against the outline's 0.1205. So the support's outline is the glyph eroded in the bitmap (`clearance()`) and traced again.
- **Materials.**
  - Anodised graphite cores; darker rear plates; bead-blasted steel supports; polished steel dowels and cone.
  - Glazed ivory ceramic faces.
  - The stone is translucent with dispersion and a faint inner glow. Its reflections are boosted past physical: at ior 1.77 a facet returns about 8% of the studio, too little to sparkle.
- **Studio.**
  - **Strip lights.** The brief's two long strips are RectAreaLights, so their highlights are local and move with the camera. The key strip is re-aimed every frame so its mirror reflection lands where the shot wants it.
  - **Environment.** The PMREM environment adds the strips' glow and a faint top light. The periwinkle rim is a long low strip behind and above, so it draws top edges rather than tinting walls. A dim backdrop makes walls facing away read as metal.
  - **Shadows and floor.** A directional key casts the shadows between parts. There is no floor; an earlier one only added a blue haze.
- **Motion** (one scrub standing in for the scroll):
  - **Landing.** Dark, then the strip's reflection crosses the name and settles a little right of centre. The studio fills in and the stone lights last. The object settles from a slight turn, then breathes on its turntable.
  - **Pointer.** It leans the object, orbits the camera a degree or two, and slides the strip's highlight.
  - **Close-up.** The rest of the name parts sideways. The B's layers separate along the depth axis, and the stone rises out of its seat and turns. The camera pushes in to a three-quarter view, and the strip leans so the plates carry a diagonal band.
  - **Callouts.** They attach like a spec sheet: part name in mono, a real fact from `content.ts` under it, labels in the frame's four empty bands.
- **Copy.** New in `content.ts`: `machine` holds the corner line "Independent Digital Portfolio / 2026" and the part names.

## 38. Milestone 01: verification (measured 2026-12-06)

- **Tests:** `src/lookdev/outline.test.ts`, 4 pass: a ring traces as one solid with one hole; separate shapes stay separate; pins sit on a stroke's centre line, far apart, and only where there is room; an empty bitmap has no outlines. `tsc -p tsconfig.app.json` and oxlint are clean.
- **By eye:** full-resolution stills (headless Chrome, 1440×900) at:
  - the landing, at 1.4 s and 2.4 s into the reveal and at rest;
  - halfway through the scrub;
  - fully exploded.

  In the in-app browser, Play runs the scrub to the end. No console errors.
- **Frame timing** (dev server, headless Chrome over CDP, 1440×900 at 1×, Iris Xe through ANGLE/D3D11; 5 runs of 240 frames per state, medians of runs):

  | ms | landing (still) | scrub 0 → 1 | exploded (still) |
  | --- | --- | --- | --- |
  | Capped at the display's 60 Hz: median / p95 / max | 16.7 / 16.8 / 18.5 | 16.7 / 16.8 / 17.5 | 16.7 / 16.8 / 17.3 |
  | Capped: frames over 20 ms | 0 of 1200 | 1 of 1200 | 1 of 1200 |
  | Uncapped (no vsync): median | 4.9 | 4.7 | 7.4 |

  The display ran at 60 Hz this time (§34's runs were at 144 Hz). Uncapped, the p95 was 25–33 ms. That kind of jitter is common when rendering without vsync, so it is not counted either way. The frame cost includes the shadow pass and the stone's transmission pass. Draw calls were not reduced: the B's neighbours are still five meshes and four dowels each.

## 39. Milestone 01: known limitations

- **Not measured:** 2× pixel density, phones, the RTX 4050, a production build. Startup (font load, tracing, compiling) took about 1.6 s with a warm cache.
- **Unbatched letters.** Each letter is its own five meshes plus its dowels. Batching the letters that never come apart is 05 work.
- **The stone** reads as a cut stone in the close-up. At landing size it reads as a lit coral bead. True refraction of the studio would need brighter sources than this black studio has.
- **The transition is look-dev only.** The scrub is not a scroll, the name parting sideways is a placeholder for 02's choreography, and Phase D (through the gap into the HTML hero) is not built.

## 40. One Take: the idea (2026-12-06)

The user asked again for a completely new landing-and-scroll concept: their name as the landing, the camera moving closer and merging into the portfolio, art-directed and seamless like a high-budget film. "One Take" is the answer. It reuses nothing from the Thread, the tunnel, the Projector or the Machine: there is no flight through a hole and no 3D object.

- **The idea.** The whole portfolio is one uncut camera move (a "oner") over a single, enormous setting of the name. Every chapter is printed on the same plane, in a field the letters already make. Scroll is the only clock. The final shot pulls back to the whole name, so the visitor finds they were inside it all along.
- **The type is the set.** The name is set in Bodoni Moda caps (opsz 96). Its stems become the page's bands and its hairlines become the page's rules. Content rules are drawn at the font's own hairline weight (0.002 em).
- **The merge.** The camera pushes into the gap between the T's stem and the H's first stem. The T's crossbar and bracket frame the hero from above. The hero copy was printed there all along: it resolves as the frame closes in, by apparent scale. There is no cut and no fade to black.
- **Chapters, one per letter.**
  - T: Intro.
  - H: About, inside the counter. The crossbar is the divider between "Understand the problem." and "Then make it simple."
  - A: Principles, under the crossbar, between the legs.
  - U: Work, held inside the cup.
  - B: Expertise, in the two bowls.
  - The full stop: Journey, which ends on the coral full stop.
  - L: Contact. The email rests on the L's foot, which underlines it.
  - R and N are passed through. The HUD index is the name itself: chapter letters link, the rest are set but inert.
- **Camera language.**
  - Moves between letters are van Wijk–Nuij pan-and-zoom paths (as in d3.interpolateZoom), so long moves crane back and land again. They are eased with smootherstep and bank up to 0.6° into the move.
  - Reading inside a chapter is a straight pan, 1:1 with scroll.
  - On load the lens racks focus onto the name; at the landing the camera drifts slightly, like a handheld camera.
  - The name gets motion blur from a 180° shutter.
- **Finish.** Moving film grain and lens falloff. A viewfinder HUD carries the role, the place, and a scroll-driven timecode with a coral REC dot. The dot matches the full stop and stops blinking at "End of take".
- **Palette.** Kept from the user's brief: obsidian, ivory, coral (the full stop only), steel.

## 41. One Take look-dev: what was built (2026-12-06)

Dev only, never built: `onetake.html` and `src/onetake/` (`camera.ts` with `camera.test.ts`, `main.ts`, `onetake.css`). Nothing in the live site changed.

- **`camera.ts`** (pure):
  - `zoomPath`: the van Wijk–Nuij path.
  - `sample(keys, scrollY)`: 'crane' keys follow the eased zoom path with bank; 'pan' keys are linear in position and logarithmic in zoom.
- **`main.ts`.** The name is drawn on one 2D canvas, per glyph, at kerned origins. The motion blur draws n sub-frames with `lighter` at 1/n, in (colour − ground), which averages them exactly. All copy is real DOM text from `content.ts`, inside one world element that gets the camera's matrix every frame. Each block's type is sized so that it reads 16 px per em at its own stop. A chapter's reading pan is measured from its laid-out copy.
- **Copy visibility.** Copy opacity follows apparent scale, so it resolves as the camera arrives. It is also faded by scroll distance from its chapter, so a neighbour's copy at the frame edge stays dark. Lines stagger in.
- **Accessibility.** Tabbing into a chapter's link brings the camera there.
- **Look-dev page.** Scroll restoration is manual, so the page always starts on the landing.

## 42. One Take look-dev: verification and known limitations (measured 2026-12-06)

- **Tests.** `src/onetake/camera.test.ts`, 5 pass:
  - paths land exactly on their keys;
  - the opening push only ever closes in;
  - a crane between close-ups pulls back and banks;
  - a reading pan is constant-speed.

  `tsc -p tsconfig.app.json` and oxlint are clean.
- **By eye.** Full-resolution stills from headless Chrome over CDP at 1440×900: the landing; 40, 70, 85 and 95% through the push; every chapter stop; the journey's last frame; the closing pull-out. `docs/onetake/contact-sheet.png` holds nine of them.
- **Frame timing.** Dev server; headless Chrome over CDP; 1440×900 at 1×; a scripted scroll through the whole take at 0.6% of a viewport per frame; 3 runs of 2,617 frames. The display ran at 60 Hz.

  | Median | p95 | Frames over 20 ms | Long tasks |
  | --- | --- | --- | --- |
  | 16.7 ms | 16.8 ms | 11, 19 and 11 | 0 |

  One run had a single 233 ms frame. It is not traced; it was not a main-thread long task.
- **Not done.**
  - Phones and portrait: compositions are set for landscape only.
  - Reduced motion: it needs a static editorial layout, with crops of each letter as section heads.
  - Case-study pages.
  - Moving into the real site (`index.html`, prerender).
  - 2× density and the RTX 4050 were not measured.
  - Chrome only.

## 43. One Take: the site (2026-12-06)

The user approved One Take ("Yes, build it"), with permission to restructure the whole portfolio. It replaces the previous site: the page is now the take.

- **One markup, two layouts.**
  - `src/App.tsx` renders every chapter once, as plain semantic HTML: an h1 with the name, then sections `intro`, `about`, `principles`, `work`, `expertise`, `journey`, `contact`, and a sign-off. All copy comes from `content.ts`.
  - **Live** (`html.take-live`): on wide, landscape screens that allow motion (`LIVE` in `src/take/chapters.ts`, mirrored by the inline script in `index.html`). `src/take/engine.ts` lifts every `[data-block]` onto the plane of the name and flies the camera over it, as in the look-dev.
  - **Static**: everywhere else (phones, portrait, narrow windows, reduced motion, no JavaScript). The same markup is an editorial page: the name set huge, then each chapter opening on a crop of its letter (an SVG glyph, `Crop`). On wide screens without the take, the crop holds sticky beside the copy. Where motion is allowed and the browser has scroll timelines, each letter settles into its crop as it scrolls in.
- **`src/take/chapters.ts`.** The compositions, shared by the engine and the markup: each chapter's letter, frame, block placements, and the crop for the static page.
- **`src/take/camera.ts`.** Gains `fit()`: a chapter's stop at any viewport. Compositions are set at 1440 wide (16 px per em). Elsewhere the frame zooms only as far as keeps type between 15 and 19 px per em, slides until its copy clears the sides, and rises until its top clears the viewfinder.
- **Engine changes from the look-dev.**
  - Starts after Bodoni Moda loads (3.5 s cap). If the face is missing it falls back to the static page; so does the inline script, if the engine is not ready in 5 s.
  - Redraws only when the scroll or the handheld drift moves, and always finishes a move on a sharp (unblurred) frame.
  - In-page links (the viewfinder's letters, the skip link) fly the camera to their chapter.
  - Tab moves the camera to whatever has keyboard focus, centred in the reading pan. Faded copy stays focusable but never catches the pointer.
  - Crossing the `LIVE` breakpoint tears the take down to the static page and back.
- **Case studies.** One `<dialog>` per project, opened from its title in the U. Each is an ivory sheet drawn in from the right, with the summary, the architecture as numbered steps, problem, approach, under the hood (with Bhoomi's role line), interface notes, stack, Musify's screenshots, and links or notes. Lenis stops while a sheet is open (`data-lenis-prevent` lets the sheet scroll). Esc, the Close button, and (where supported) a click on the backdrop close it.
- **About** now also carries "What I like building" and "Currently exploring". **Journey** carries each entry's text. **Contact** carries the availability status and "Request résumé" (a mailto request).
- **Type and tokens.** Bodoni Moda (name and display), Manrope (text), IBM Plex Mono (labels). Obsidian, ivory, coral for the full stop and accents, steel.
- **Removed.** `src/sections`, `src/stage`, `src/components`, `src/lib`, `src/styles/base.css`, `src/onetake`, `onetake.html`, and the `gsap` and `@gsap/react` packages. The look-dev (`lookdev.html`, `src/lookdev`) still works; it no longer imports base.css. The uncommitted Projector edits these files carried are in `stash@{0}`.

## 44. One Take: verification (measured 2026-12-06)

- **Checks.**
  - `npm test`: 11 pass. These are the camera's 7, including 2 for `fit()`, and the look-dev's 4.
  - `tsc -b` and oxlint are clean.
  - `npm run build` prerenders 26.4 KiB of HTML.
  - Bundles: JS 282 kB (91 kB gzip), CSS 14 kB (4.3 kB gzip).
- **By eye.** Headless Chrome over CDP, full-resolution stills.
  - **Live** at 1440×900, 1024×768 and 1920×1080: every stop, the reading pans' last frames, and the pull-out.
  - **Static**: at 390×844, and at 1440×900 with reduced motion.
  - **Case studies**: open on desktop and phone.

  `docs/onetake/site-live-1.png`, `site-live-2.png`, `site-phone.png` and `site-case-study.png` hold them.
- **Keyboard.** A scripted Tab walk through the live take:
  - Skip link, then the seven letters, then every link and button in the copy. Each focused item lands on screen with its copy fully resolved.
  - A viewfinder letter flies to its chapter and focuses it.
  - A case study opens with focus on Close and the take paused; Esc closes it and returns focus to the title.
- **Breakpoint.** 1440 → 800 → 1440 wide: the take stops, every inline style and the body height are removed, the static page scrolls, and the take comes back.
- **Frame timing.** Production build (`vite preview`, `?debug` exposes the camera); headless Chrome; 1440×900 at 1×; a scripted scroll through the whole take at 0.6% of a viewport per frame; 3 runs of 2,654 frames; 60 Hz display.

  | Median | p95 | Frames over 20 ms | Max | Long tasks |
  | --- | --- | --- | --- | --- |
  | 16.7 ms | 17.0–17.1 ms | 23, 30 and 30 | 34–50 ms | 0 |

  Before opacity writes were skipped when unchanged, the over-20 ms counts were 46, 42 and 26.

## 45. One Take: known limitations

- **Hardware and browsers.** Measured in Chrome only, at 1× density, on the Iris Xe. 2× density, the RTX 4050, Safari and Firefox were not measured.
- **Backdrop click.** Closing a case study by clicking the backdrop relies on `closedby="any"`, which not every browser supports; Esc and Close work everywhere.
- **1024 wide.** At the intro's arrival, the facts row briefly sits under the viewfinder's place line until the reading pan moves on.
- **Static page.** The viewfinder letters do not mark the current chapter.
- **Fonts.** Google Fonts with `display=swap`, so the static page can shift when Bodoni Moda arrives.
