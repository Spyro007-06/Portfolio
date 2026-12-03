# AETHER — Experience Foundation

AETHER is a complete redesign of Tharun B.L's portfolio as a continuous, engineering-led 3D experience.

## Current implementation principles

- Preserve the existing React 19, TypeScript, Vite, GSAP, ScrollTrigger and Lenis foundation.
- Keep the existing site and its content intact while the redesign is developed on `feat/aether-foundation`.
- Introduce Three.js / React Three Fiber only when the first renderer slice is ready; do not add speculative dependencies.
- Use one persistent WebGL canvas and one coordinated camera/scene director.
- Keep content and navigation in semantic HTML. The 3D canvas is decorative/experiential, not the only way to access information.
- GSAP owns high-level choreography. Three.js owns rendering. Avoid multiple systems writing to the same animated property.
- Do not update React state every frame; use refs and imperative render-system updates for frame-sensitive values.
- Respect reduced motion and provide a non-WebGL fallback.

## Narrative scenes

| Order | Scene ID | Section | Environment direction |
|---:|---|---|---|
| 1 | awakening | home | Monumental floating citadel above a cloud sea |
| 2 | identity | about | Grand stone chamber with spatial editorial typography |
| 3 | arsenal | skills | Procedural geometric architecture with controlled cyan/amber energy |
| 4 | expeditions | projects | Terracotta canyon, bridges and project-specific environments |
| 5 | chronicles | journey | Monumental library in bronze and twilight |
| 6 | ascension | contact | Celestial architecture and a final upward camera movement |

Scene progress ranges are normalized across the full experience. They are configuration, not a commitment to pin every section. Native document flow remains the accessibility and fallback baseline.

## Rendering and loading

1. Render the semantic page and a stable hero fallback immediately.
2. Load the hero scene and its minimum required assets.
3. Stream the next scene's assets before its transition window.
4. Defer high-cost textures, secondary geometry and optional post-processing.
5. Adapt DPR, shadows, particles and geometry detail using measured frame performance, not viewport width alone.
6. Pause or reduce rendering when the document is hidden or the canvas is outside the active experience.

## Visual quality

The world uses a changing but related palette: obsidian, antique gold, atmospheric blue, terracotta, marble, verdant green and twilight. Each scene must have foreground, midground and background depth, a distinct lighting identity and a readable HTML content plane.

Text must remain sharp, selectable and high-contrast. Avoid embedding interface copy in textures or placing bright effects behind critical text.

## Content governance

The existing `src/content.ts` and `CONTENT.md` disagree about the project list. The redesign must reconcile both sources into one reviewed canonical project collection before replacing the current content. Do not invent project outcomes, metrics, links or technologies. Preserve all confirmed projects until the owner approves the final ordering and descriptions.

## Initial implementation sequence

1. Establish typed scene IDs, scene configuration and pure normalized-progress helpers.
2. Build the persistent canvas shell and scene director without replacing the live portfolio.
3. Implement the Awakening scene as the visual and performance benchmark.
4. Validate camera choreography, scroll reversal, reduced motion and fallback behavior.
5. Only then expand to the other five environments.

## Non-goals for this foundation commit

- No redesign of the live `App.tsx`.
- No deletion or migration of existing scenes or mobile Story experience.
- No dependency installation.
- No claim of successful local build or browser performance validation; these require a local checkout and runtime test.
