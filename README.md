# Tharun B.L — THE MOTION LAB

Editorial portfolio: seven chapters on one page (Statement, Introduction, Selected work, Capabilities, Approach, Proof, Contact) and one case study per project. Astro renders React components to static HTML at build time; no React runs in the browser. The page is complete with JavaScript off and with reduced motion; motion only adds to it.

## Setup

```sh
npm install
npx playwright install chromium   # once, for e2e
npm run dev                       # http://localhost:4321
```

| Command | What it does |
| :-- | :-- |
| `npm run build` | unit tests → `astro build` → bundle budgets (Netlify runs this) |
| `npm run e2e` | Playwright on desktop and Pixel 7 (builds with a dummy analytics code, serves on :4322) |
| `npm run perf` | LCP / CLS / transfer on the mobile profile |
| `npm run lint`, `npm run typecheck` | ESLint, `astro check` |

Run `lint`, `typecheck` and `e2e` before each push; they don't block the deploy.

## Motion

- **The room** (`src/components/Room.tsx`, `src/styles/room.css`, `src/room.ts`): the statement is a CSS 3D box seen from its open end. Perspective is 0.95 × the shorter viewport side; the walls are deep enough that the back wall shows at 43% (53% / 44% on portrait screens). Every `[data-fit]` line is scaled to fill its box exactly. On scroll (106svh, sticky) the camera walks in until the back wall fills the screen, the bar rides docked in the back wall at its projected scale, and a mouse leans the view. The back wall holds the name ladder, one word per row in a 720-unit square; each word turns on a prism (`<b>` going out, `<i>` coming in) in a 2 s cascade down the rows. Behind it, `src/field.ts` draws the glyph field (a dithered 6 px grid of marks over slow noise, with an orange mouse trail). After the walk-in, `src/ring.ts` turns eight cards from `site.json` up a spiral around the ladder over a further max(190svh, 120vw) of scroll, in CSS 3D (far half under the ladder, near half over it). Reduced motion and no-JS keep the opening view. Layout and motion are modelled on tovmach.com's hero, with this site's own copy and imagery.
- **The poster chapters** (`src/components/App.tsx`, `Capabilities.tsx`, `Contact.tsx`, `src/styles/poster.css`, `src/sections.ts`), also after tovmach.com's layout, all with real content from `content/site.json`: a CSS-only 100/100 loader; a dashboard bar (chapter counter, percent, tick ruler); Introduction as a deck (click a project to cue it, liner notes from the about copy); Selected work as a pinned reel, one project per stop; Capabilities opens with a Frontend vs AI matchup built from the projects; Approach as a launch checklist that goes WAIT → GO with the scroll; Proof counts figures derived from the content (no testimonials or ratings); Contact has a brief form sent through Netlify Forms (`data-netlify`, honeypot field `company`; `src/sections.ts` posts it with fetch and shows Sent / Couldn’t send). After the first deploy: Netlify → Project → Forms → enable form detection, redeploy, then add an email notification for the `brief` form. It only works on Netlify, not in `astro preview`. Barlow Condensed (OFL, `LICENSES/`) is the display face. Three photos (`public/media/portrait-*.webp`, chosen per slot in `src/components/Portrait.tsx`): the maroon-shirt portrait on the room's right wall and the proof poster, the hills shot on the launch card, the palace shot (cropped to the subject) on the matchup and contact cards. Every photo but the proof poster's is dotted (`src/dots.ts`, `data-dots`): it starts as the glyph field's marks, paper on ink, which grow in from the top when it scrolls into view and then fade to the photo; a mouse then leaves an orange dot trail on it. Reduced motion and no-JS show the plain photo.
- `src/entry-client.ts` wires the nav, menu, copy-email, analytics and the bar/rail tone (`html[data-top]`, `html[data-bottom]`; dark by default, light over ivory/stone panels). It loads the form, the capability experiments and the project exhibits' controls (each at idle, also under reduced motion) and, without reduced motion, the motion code.
- `src/motion/`: GSAP 3 + ScrollTrigger + SplitText on native scroll (no smooth-scroll library, no hijacking). One `gsap.matchMedia` context builds everything and reverts it on breakpoint change; a `ResizeObserver` on `<main>` re-measures triggers when late layout changes the page height. Modules: `index` (kinetic headlines; fades; drift), `showcase` (per-project motion: Musify's real screens assemble in perspective with a detail crop of the same screenshot, the Financial Agent's window swings in; on hover Musify's screens tilt and each shifts by its depth (exhibits with controls never tilt, so a press stays on its button); contextual label), `exhibits` (the work's controls: Musify's Desktop / Phone / Detail views of its real screens, with no playback; Voice RAG's language choice and a walkthrough of its six-stage pipeline, where Weak match shows the pre-guard declining, without calling the service; the Financial Agent's Pipeline / Repository tabs, a stage stepper and a file picker over the README's module layout), `progress` (the bar's percent, ruler and chapter counter; live readouts), `demos` (the Capabilities lab: 01 layered interface over the real project list, 02 variable-weight typography (follow, wave, ripple), 03 SVG drawing, path morphing and a travelling signal, 04 layered geometry, 05 a contained scroller driving one timeline, with live frame timing).
- Phones get no clip reveals, parallax or label; there is no pin. Case-study links use cross-document view transitions, which are off under reduced motion.
- Budgets (gzip, checked by `npm run build`): first screen 4.4 / 30 KB, motion 49.5 / 75 KB, demos 31.0 / 40 KB, exhibits 29.2 / 35 KB (both chunk figures include gsap core, about 27 KB).
- Measured here (Playwright Chromium, Iris Xe laptop): desktop scroll p95 7.2 ms with the form running; phone profile at 4× CPU throttle p95 16.8 ms; mobile LCP 2.07 s, CLS 0. Still to check on a real phone and tablet.

## Editing content

All copy lives in `content/site.json`, validated by `src/content/schema.ts`; an invalid file fails the build. The source text is `content/source/About-Tharun-BL.md`. Copy reuses the source wording; long passages are cut, not reworded.

## Before launch (owner)

- [ ] Approve `content/site.json`; the three roles marked "(owner to confirm)" need real wording.
- [ ] Add `public/resume.pdf`; the Résumé link appears in Contact once the file exists.
- [ ] Create the GoatCounter site; put its code in Netlify's `PUBLIC_GOATCOUNTER` env var and add `https://gc.zgo.at` (script-src) and `https://CODE.goatcounter.com` (connect-src, img-src) to the CSP in `netlify.toml`.
- [ ] List old-site paths with inbound links in `public/_redirects`.
- [ ] HH Goa 2026 has no deployment or screenshots, so its exhibit is its five-step flow. Add real screens as `media: { still, small?, phone?, alt, source }` in `site.json` and it becomes a screens exhibit like Musify's.
- [ ] The screen recording mentioned in the brief was never supplied; nothing on the site depends on it.
- [ ] Re-render the Open Graph images: `design/og/og-template.html` still uses the previous design's fonts and layout.
- [ ] Check the site by hand on one phone.

## Assets

- Fonts in `public/fonts/`: Satoshi variable (Fontshare, ITF Free Font License), Instrument Serif 400 and italic (OFL), IBM Plex Mono 400/500 (OFL). OFL texts are in `LICENSES/`. Satoshi's licence text is not in the repo yet: save it from fontshare.com/licenses into `LICENSES/` before launch.
- Project material: Musify screens captured from musify-adv.vercel.app (December 2026); the Voice RAG languages and sample queries and the Financial Agent module tree come from each project's README. Portrait photos are the owner's own.
- Open Graph images in `public/og/` are rendered from `design/og/og-template.html` with `bash design/og/render-og.sh`, then copied here. Keep the template's copy in step with `site.json`.

## Operations

Rollback: Netlify → Deploys → publish an earlier deploy (including the old site).
