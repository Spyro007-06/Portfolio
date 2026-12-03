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
- Because this phase implements only Awakening, the canvas fades away just after that scene's configured progress range; the existing section artwork remains visible for the later chapters until their 3D scenes are implemented.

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
