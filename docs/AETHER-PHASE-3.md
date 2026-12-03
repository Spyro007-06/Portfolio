# AETHER Phase 3 — Persistent World Renderer

## Scope

Phase 3 introduces the first runtime layer for AETHER without replacing the current portfolio:

- One persistent Three.js WebGL canvas, mounted once and fixed behind the existing semantic HTML.
- The existing GSAP ScrollTrigger clock (already synchronized with Lenis) drives a normalized scroll progress value.
- The first environment, **Awakening**, is a procedural floating citadel above layered mountain ridges and volumetric-style cloud banks.
- Camera position, target and field of view are interpolated from the typed scene configuration.
- The existing text, navigation, project content, and image-based artwork remain intact and readable above the canvas.
- A URL feature flag keeps the new renderer opt-in: append \`?aether=1\` on desktop to preview it. Remove the query parameter to return to the unchanged legacy experience.

## Renderer choice

This slice uses Three.js directly rather than React Three Fiber. The portfolio already has a small React surface and a mature GSAP/Lenis animation clock; a single imperative renderer avoids adding a second scene-reconciliation layer and keeps the first canvas lightweight. React owns mount/unmount only; Three.js owns the WebGL scene.

## Runtime behavior

- The renderer caps device pixel ratio using the Phase 2 quality profile.
- Canvas creation is guarded so unsupported WebGL does not break the original site.
- The current phone Story experience remains unchanged.
- Reduced-motion users retain the original experience and do not start the render loop.
- Geometry/material resources, resize listeners, animation frame and ScrollTrigger instance are disposed on unmount.
- Scroll progress is eased in the render loop to avoid a harsh camera response.
- The canvas fades out after the last built environment, so a chapter without one keeps its original artwork. All six are now built (see below), so the whole page is one continuous world.

## First-scene art direction

Awakening uses an atmospheric blue/obsidian environment, antique-gold accents, a floating stone island, a compact monumental keep, four corner towers, an orbital bronze ring, layered ridgelines, distant cloud banks and a restrained star field. No text is rendered into the WebGL scene; all portfolio copy remains normal HTML.

## Preview and validation

1. Install dependencies with \`npm ci\`.
2. Start the app with \`npm run dev\`.
3. Open the desktop site with \`?aether=1\`.
4. Compare against the normal URL without the query parameter.
5. Check resize, reverse scroll, fast scroll, WebGL-disabled behavior and reduced-motion behavior.
6. Run \`npm run build\` and \`npm run lint\`.

This repository edit was made through GitHub's file API. A local browser session, GPU profile, and build/lint run were not available during authoring; do not treat this slice as device-validated until those checks pass.

## Phase 4 — the six environments

`src/experience/AetherCanvas.tsx` is a scene director over environment modules in `src/experience/world/`:

| Chapter | Environment | Character | Copy side |
|---|---|---|---|
| Home | Awakening | Floating citadel above a cloud sea at first light | Left |
| About | Identity | Colonnaded hall, oculus light shaft on a monolith | Right |
| Skills | Arsenal | Hex-pillar field, reactor core, conduits of travelling light | Left |
| Projects | Expeditions | Sunlit terracotta canyon, arched bridges (the one bright world: the chapter is ivory) | Centre cards |
| Journey | Chronicles | Library rotunda, ~5,000 books, astrolabe under an open oculus | Left |
| Contact | Ascension | Island stair to a gilded portal, ringed planet, aurora | Left |

- **One world, one renderer.** Each environment is built around its own `origin` (`sceneConfig.ts`); the camera flies
  between them on a Bézier through each scene's `transition.through` point. Mid-flight the fog thickens into that
  transition's own haze (cloud, shadow, a white-gold burst, dusk, silver), hiding the void between worlds.
- **Scroll.** Scene ranges are measured from the real chapter sections after every ScrollTrigger refresh; a flight
  lasts the one viewport of scroll between two chapters. Progress is eased frame-rate-independently on top of Lenis,
  so forward, reverse and fast scrolling land on the same frames.
- **Light.** One fixed rig (hemisphere, key, rim) re-tuned per environment and blended during flights; lights are
  never added or removed, so no material recompiles at a transition. A shader sky dome's horizon matches the fog.
  Volumetric-looking shafts, energy flow and portals are small additive shaders.
- **Performance.** Repeated geometry is instanced (15–29 draw calls per environment, up to ~40 mid-flight); only the
  environments on screen draw or animate; every shader compiles up front; nothing allocates per frame. Adaptive
  resolution steps the pixel ratio down under sustained load (floor 0.8) and back up with headroom.
- **Readability.** All copy stays HTML. A soft scrim behind the copy follows each environment's colour and the side
  its chapter's copy sits on; compositions keep their focal point away from it.
- **Unchanged.** Opt-in via `?aether=1`; phones keep the Story experience; reduced motion never starts the
  renderer; WebGL failure or a lost context hides the layer and shows the original artwork.
