# AETHER — Persistent World Renderer (Phases 3–4)

AETHER is an opt-in layer over the existing portfolio: one persistent Three.js world behind the unchanged semantic
HTML. Every chapter has its own procedural environment, and the camera flies between them as the page scrolls. This
document describes only what is implemented on this branch.

## Feature flag

- Opt in with `?aether=1` on a tablet or desktop. Without the parameter the site is the unchanged Codex experience.
- The flag is ignored on phones (`max-width: 767.98px`), which keep the Story experience, and when the visitor
  prefers reduced motion. Both conditions are checked in `src/App.tsx` before anything AETHER-related is loaded.
- While the flag is on, `<html data-aether>` is set. All AETHER-only CSS is scoped to it.

## Conditional loading

| Piece | How it loads | Build output |
|---|---|---|
| Renderer, scene director, six environments, three.js | `React.lazy` → `src/experience/AetherCanvas.tsx` | `AetherCanvas-*.js` ≈ 605 kB min / 158 kB gzip |
| AETHER CSS (scrim, typography, text and interaction polish) | imported by `AetherCanvas.tsx` | `AetherCanvas-*.css` ≈ 4.7 kB |
| Word-by-word intro paragraphs | dynamic `import()` in `App.tsx` | `copyMotion-*.js` ≈ 1 kB |
| Plus Jakarta Sans and Inter | a `<link>` injected by `App.tsx`; ScrollTrigger refreshes once they load | Google Fonts |

The main bundle (`index-*.js`, ≈ 542 kB min) contains no three.js. Checked on this branch: the built main chunk has
no `WebGLRenderer`, and with the flag off the dev server serves no AETHER, world or three.js modules and no AETHER
font.

## The six environments

Each environment is a module in `src/experience/world/` and is built once, at its own world origin
(`sceneConfig.ts`). Geometry is procedural. Repeated parts are instanced or merged.

| Chapter | Environment | What is in it | Copy |
|---|---|---|---|
| Home | **Awakening** | Floating citadel on a stratified rock island: tiers, an 18-column colonnade, gilded dome and spire, four towers with lit windows. Merged mountain ranges, two fbm cloud decks, an archipelago with ruins and a sister citadel, tumbling shards, light shafts | Left |
| About | **Identity** | Colonnaded hall: fluted columns with entasis and mouldings, an entablature with a gold frieze, a coffered ceiling with rosettes, a veined marble floor with brass inlay, a monolith with gold bands under an oculus shaft, a stair beyond the apse | Right |
| Skills | **Arsenal** | Field of stepped hexagonal pillars with collars, catwalks and masts. A reactor in a containment cradle on a gunmetal pedestal, with fins, struts and floor rings. Conduits of travelling light | Left |
| Projects | **Expeditions** | Sunlit canyon with terraced, rain-cut, overhanging strata. Three masonry bridges with voussoir rings and an aqueduct tier, a temple facade in the west wall, rock spires and boulders, obelisks, stratified buttes, sun shafts, drifting dust, haze veils and a flock. The one bright world (the chapter is ivory) | Centre cards |
| Journey | **Chronicles** | Seven-tier library rotunda (thousands of books in one instanced draw) behind corbelled balconies. Flagstone floor, reading desks and torchères with warm pools of light, a spiral stair, an armillary astrolabe with a graduated meridian, and a skylight with dust falling through an open dome | Left |
| Contact | **Ascension** | Island stair crowned with columns over an fbm cloud sea. A gilded gate around a shader portal, a ringed planet, a moon, stars and an aurora | Left |

Each environment's focal point is composed away from its chapter's copy. Compositions were checked with the copy
visible at 1280 × 720 and 1024 × 768.

## Scene director (`AetherCanvas.tsx`)

- **One renderer, one scene.** Mounted once and fixed behind the HTML. React owns mount and unmount only.
- **Scroll mapping.** After every ScrollTrigger refresh, each environment's scroll range is measured from its
  chapter's real `<section>`. A flight takes the scroll between two chapters. Progress comes from the GSAP
  ScrollTrigger clock, which Lenis already drives.
- **Only what is on screen runs.** Per frame, only the current environment and the one being flown to are visible
  and updated. Everything else is hidden.
- **Readability.** No text is rendered in WebGL. A scrim behind the copy takes each environment's colour and the side
  its copy sits on.
- The canvas fades out after the last built environment. All six are built, so the page is one continuous world.

## Camera

- Each scene defines `enter` and `exit` poses (position, target, field of view). The camera interpolates between
  them across the chapter.
- Scroll progress is eased frame-rate-independently, so forward, reverse and fast scrolling settle on the same frames.
- **Flights** follow a quadratic Bézier through the transition's `through` point with smootherstep timing. Mid-flight
  the camera turns towards its direction of travel (up to 40 %) and banks by the transition's `bank` angle. Fog
  thickens into the transition's own haze colour.
- An idle drift (small deterministic sine offsets) keeps a still page alive.
- **Initial camera restoration.** For the first 1.5 s after mount the camera jumps to the scroll position instead of
  easing. A reload or a restored scroll position half-way down opens on the right world, not a flight to it.

## Lighting

- One fixed rig, never added to or removed (so nothing recompiles at a transition): a hemisphere light, a
  directional key and a point rim.
- Each environment's `Look` sets the rig, sky colours, fog colour and density (`FogExp2`), exposure (ACES filmic tone
  mapping) and reflection strength. Looks are blended during flights.
- **Reflections:** a PMREM-filtered `RoomEnvironment` is the scene environment, with `environmentIntensity` per look.
- A shader sky dome matches the fog at the horizon.
- Light shafts, conduits, the portal, the aurora and cloud seas are small additive or fog-aware shaders.
- There is no bloom or other post-processing, and shadow maps are off.

## Text motion and micro-interactions (AETHER only)

- **Headings** keep the existing masked line reveals; **labels, intros, skills and contact channels** keep their
  scrubbed timelines.
- **Intro paragraphs** (and the contact closing line) arrive word by word. `copyMotion.ts` reads each paragraph's own
  scrubbed opacity every frame and hands it to CSS as `--p`, which staggers the words with a small rise. It owns no
  timeline, so it follows forward and reverse scrolling, fast scrubbing and mid-page refreshes. A paragraph is whole
  whenever its scene has finished revealing it. The full sentence stays in the DOM (`.sr-only`); the split copy is
  `aria-hidden`.
- **Projects:** each card's lines arrive as it nears centre stage. The title rises from a mask, and the other lines
  rise slightly as they land. The curve is early enough that a reader pausing between two projects sees both cards'
  titles and summaries.
- **Micro-interactions:**
  - Nav: a hover hairline, and a bronze marker beside the chapter in view.
  - Buttons: a light sheen.
  - Contact actions: a lift with a halo.
  - Project cards: a deeper edge and shadow, with a slow image ease.
  - Progress rail: a halo on the current chapter's node.

  Hover applies only on `(hover: hover) and (pointer: fine)` devices, so a tablet tap never sticks. Every hover has a
  `:focus-visible` equivalent. There is no magnetism, cursor follower or bounce.

## Quality profiles (`quality.ts`)

| Profile | Used for | Max pixel ratio | Antialias | Detail counts* |
|---|---|---|---|---|
| high | Desktop | 1.75 | on | 100 % |
| balanced | Tablets (`≤ 1199.98px` with a coarse pointer) and ≤ 4 logical cores | 1.35 | off | 85 % |
| mobile | Defined, but phones never load AETHER | 1 | off | 67 % |

\* Instance and segment counts pass through `scaled()`, which applies the profile's `geometryScale` and never drops
below 40 %. The profile's `particleScale`, `shadows`, `postProcessing` and `targetFrameRate` fields are not used by the
renderer.

**Adaptive resolution.** Frame time is sampled once a second; frames over 250 ms, such as a background tab, are
ignored. Above 22 ms average, the pixel ratio steps down by 0.15, to a floor of 0.8. After four consecutive samples
under 17.5 ms it steps back up, to the profile's cap.

## WebGL fallback and recovery

- If the renderer cannot be created, the layer is marked `data-failed` and hidden. The page shows the original
  chapter artwork underneath.
- On `webglcontextlost` the loop stops and the layer hides the same way.
- On `webglcontextrestored` the PMREM reflection map is rebuilt, the layer reappears and the loop resumes. three.js
  re-uploads geometry and textures itself.
- Unmount disposes geometries, materials and their textures, the reflection map, listeners, the animation frame and
  ScrollTriggers.

## Performance (measured in Chrome at 1280 × 720, high profile)

| Moment | Draw calls | Triangles |
|---|---|---|
| Awakening (Home) | 28 | ≈ 42 k |
| Identity (About) | 29 | ≈ 111 k |
| Arsenal (Skills) | 29 | ≈ 68 k |
| Expeditions (Projects) | 27 | ≈ 71 k |
| Chronicles (Journey) | 23–31 | ≈ 136 k |
| Ascension (Contact) | 17 | ≈ 27 k |
| Mid-flight (two worlds drawn) | up to 58 | up to ≈ 177 k |

- GPU memory after a full sweep: about 130 geometries and 5 textures (glow sprite, reflection map, marble floor,
  masonry, flagstones).
- Every shader compiles up front, and the render loop reuses preallocated vectors and colours.
- Awakening went from 40 draw calls to 28 by merging its marble, gold and cloud-bank meshes and instancing its towers'
  beams.

## Validation

Run on this branch:

- `tsc -b`, `vite build` and `oxlint src`: all pass.
- **Chrome** (Claude desktop app's built-in browser, Chromium), flag on, at 1280 × 720 and 1024 × 768:
  - every chapter, forward and in reverse (full sweeps in 180 px steps);
  - 30 rapid random jumps;
  - a mid-page refresh, which opens directly on the right world;
  - resizing, where the canvas follows;
  - a forced context loss (`WEBGL_lose_context`): the layer hides, then restores and renders;
  - flag off: no layer, no AETHER modules or fonts, the original typography.

  The tested loads raised no console errors. The only errors logged came from earlier dev-server hot reloads made
  while files were being edited.

## Known testing limitations

- **Not tested:** Firefox, Safari, physical tablets or phones, other GPUs, and the reduced-motion path in a browser
  (it is covered by the code paths described above).
- **Frame rate was not measurable.** The test pane runs as a throttled background page, so adaptive resolution
  stayed at its 0.8 floor there. Real-device frame times, and whether the pixel ratio climbs back to its cap, still
  need checking on actual hardware.
- Draw-call and triangle counts are from `renderer.info` in that one browser. GPU memory use in bytes was not
  measured.
