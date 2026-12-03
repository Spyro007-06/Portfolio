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
- **Placement plate:** the dotted path slightly overlaps two slab labels.
- **Main bundle:** 144 kB gzip, most of it React and GSAP.
