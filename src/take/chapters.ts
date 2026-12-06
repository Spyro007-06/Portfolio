// One Take's compositions. Each chapter is set beside one letter of the name: the camera's frame on that letter, and
// where each block of copy (data-block in App.tsx) is printed. Lengths are ems of the name's type, relative to the
// letter's origin on the baseline, y down. Frames were set at 1440×900; engine.ts adapts them to other viewports.

/** Where the camera runs: wide, landscape screens that allow motion. Mirrored by the inline script in index.html. */
export const LIVE = '(prefers-reduced-motion: no-preference) and (min-width: 900px) and (min-height: 560px) and (min-aspect-ratio: 23/20)';

/** A block's place: its left edge, its top (or its bottom, `from: 'bottom'`) and its width. */
export type Place = { x: number; y: number; w: number; from?: 'bottom' };
export type Frame = { x: number; y: number; w: number };
/** `reach`: how low the camera reads even when the copy ends sooner. `crop`: the static layout's crop, if not the frame. */
export type Chapter = Frame & { id: string; label: string; ch: string; reach?: number; crop?: Frame; blocks: Record<string, Place> };

export const chapters: Chapter[] = [
  // Between the T's stem and the H's first stem; the crossbar and its bracket frame the hero from above.
  { id: 'intro', label: 'Intro', ch: 'T', x: 0.5645, y: -0.525, w: 0.9, crop: { x: 0.32, y: -0.52, w: 0.9 },
    blocks: { intro: { x: 0.406, y: -0.586, w: 0.3175 } } },
  // Inside the H: its crossbar is the hairline between the statement and its answer.
  { id: 'about', label: 'About', ch: 'H', x: 0.376, y: -0.3215, w: 0.646, crop: { x: 0.375, y: -0.38, w: 1.05 },
    blocks: { 'about-q': { x: 0.237, y: -0.3826, w: 0.278, from: 'bottom' }, 'about-a': { x: 0.237, y: -0.3574, w: 0.278 } } },
  // Under the A's crossbar, between its legs, set like an inscription.
  { id: 'principles', label: 'Principles', ch: 'A', x: 0.336, y: -0.135, w: 0.72, crop: { x: 0.37, y: -0.3, w: 0.9 },
    blocks: { 'principles-label': { x: 0.226, y: -0.2525, w: 0.2, from: 'bottom' }, principles: { x: 0.181, y: -0.226, w: 0.29 } } },
  // Inside the U, between its stem and its hairline: the work, read top to bottom.
  { id: 'work', label: 'Work', ch: 'U', x: 0.4025, y: -0.5866, w: 0.6917, crop: { x: 0.35, y: -0.2, w: 0.8 },
    blocks: { work: { x: 0.245, y: -0.735, w: 0.315 } } },
  // The B's two bowls; its middle hairline passes between them.
  { id: 'expertise', label: 'Expertise', ch: 'B', x: 0.34, y: -0.528, w: 0.72, crop: { x: 0.32, y: -0.38, w: 0.9 },
    blocks: { 'expertise-1': { x: 0.25, y: -0.69, w: 0.165 }, 'expertise-2': { x: 0.25, y: -0.32, w: 0.175 } } },
  // Between the B's bowl and the L's stem, falling to the coral full stop.
  { id: 'journey', label: 'Journey', ch: '.', x: 0.14, y: -0.435, w: 0.72, reach: 0.02, crop: { x: 0.11, y: -0.07, w: 0.42 },
    blocks: { journey: { x: -0.035, y: -0.6, w: 0.32 } } },
  // Right of the L's stem: the email rests on the L's foot, which underlines it.
  { id: 'contact', label: 'Contact', ch: 'L', x: 0.3, y: -0.054, w: 0.72, crop: { x: 0.3, y: -0.2, w: 0.75 },
    blocks: { contact: { x: 0.25, y: -0.02, w: 0.27, from: 'bottom' }, 'contact-links': { x: 0.25, y: 0.03, w: 0.27 } } },
];
