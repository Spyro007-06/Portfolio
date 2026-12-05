// The scroll story as pure functions of where the page is. Nothing here accumulates state, so the studio plays the
// same forwards and backwards, after a fast fling and after a refresh halfway down the page. No three.js import:
// this module is shared with the stage wiring and its test.
//
// Two things are resolved from scroll. The set (room, gallery wall, room at night) and its camera: `resolvePose`.
// And the Living Core, the one sculpture that travels the whole page: where it sits on screen (`placeCore`, from the
// negative-space slots measured off the page) and what shape it is in (`coreAt`, six stages of one keyframe track).

/** Hero (the studio), gallery (behind Selected Work), finale (behind Contact). Each switch happens while paper (About,
 *  or the Journey backdrop) covers the whole screen and the set is cut out from under it, so the cut is never seen. */
export const CHAPTER = { hero: 0, gallery: 1, finale: 2 } as const;
export type Chapter = (typeof CHAPTER)[keyof typeof CHAPTER];

export type Pose = {
  /** Camera: an orbit (azimuth, polar angle, radius) around a look point, a view offset that slides the set's focus
   *  beside the copy, and the vertical field of view in degrees (the same in every set, so the sculpture's perspective
   *  never jumps at a cut). `depth` is how far in front of the camera the sculpture hangs. */
  az: number;
  pol: number;
  radius: number;
  lx: number;
  ly: number;
  lz: number;
  vx: number;
  vy: number;
  fov: number;
  depth: number;
  /** Light. `key` is the shadow-casting sun; `warm` mixes its colour from neutral (0) to tungsten (1). */
  key: number;
  keyAz: number;
  keyEl: number;
  warm: number;
  rim: number;
  /** Rim colour, from cool daylight (0) to the controlled amber of the hero (1). */
  amber: number;
  wash: number;
  spot: number;
  /** Air and surfaces: environment intensity and yaw, the back-wall light slot, floor reflection, fog density and the
   *  one haze shaft. */
  env: number;
  envRot: number;
  slot: number;
  reflect: number;
  fog: number;
  haze: number;
};

export const POSE_KEYS = [
  'az', 'pol', 'radius', 'lx', 'ly', 'lz', 'vx', 'vy', 'fov', 'depth',
  'key', 'keyAz', 'keyEl', 'warm', 'rim', 'amber', 'wash', 'spot', 'env', 'envRot', 'slot', 'reflect', 'fog', 'haze',
] as const satisfies readonly (keyof Pose)[];

/** Hero: a low three-quarter view from the front left, tungsten key high on that side, an amber rim from behind
 *  right; the sculpture hangs where the camera looks, right of the headline. As the About sheet arrives the camera
 *  orbits round toward the rim and closes in, the key drops low and to the side and the rim takes over; then, under
 *  the rising sheet, the camera travels on toward the back wall. HERO_MID is the control point the path bends
 *  toward, not a pose it stops at. */
export const HERO_START: Pose = {
  az: -0.62, pol: 1.35, radius: 10.6, lx: 0, ly: 1.05, lz: 0, vx: 0.26, vy: -0.02, fov: 25, depth: 10.6,
  key: 2.3, keyAz: -0.75, keyEl: 0.8, warm: 1, rim: 380, amber: 1, wash: 300, spot: 0,
  env: 0.9, envRot: 0, slot: 1, reflect: 1.15, fog: 0.03, haze: 0.05,
};
export const HERO_MID: Pose = {
  az: -0.1, pol: 1.27, radius: 7.8, lx: 0, ly: 1.2, lz: 0, vx: 0.2, vy: -0.02, fov: 25, depth: 7.8,
  key: 1.7, keyAz: -1.25, keyEl: 0.5, warm: 0.7, rim: 520, amber: 1, wash: 190, spot: 0,
  env: 0.72, envRot: 0.35, slot: 0.7, reflect: 1.3, fog: 0.032, haze: 0.08,
};
export const HERO_END: Pose = {
  az: 0.6, pol: 1.2, radius: 4.8, lx: 0.5, ly: 1.5, lz: -2.4, vx: 0.04, vy: 0, fov: 25, depth: 4.8,
  key: 1.3, keyAz: -1.6, keyEl: 0.38, warm: 0.45, rim: 600, amber: 1, wash: 120, spot: 0,
  env: 0.6, envRot: 0.6, slot: 0.5, reflect: 1.35, fog: 0.036, haze: 0.09,
};

/** Finale: the same room at night. The camera comes down almost to the floor on the other side, the room light
 *  falls away and one spot from directly above takes over, over the place where the sculpture comes to rest. */
export const FINALE_START: Pose = {
  az: 1.1, pol: 1.22, radius: 14, lx: 0, ly: 1.1, lz: 0, vx: -0.27, vy: -0.02, fov: 25, depth: 14,
  key: 0.9, keyAz: 2.2, keyEl: 0.5, warm: 1, rim: 110, amber: 0, wash: 60, spot: 0,
  env: 0.55, envRot: 1.6, slot: 0.6, reflect: 1.4, fog: 0.038, haze: 0,
};
export const FINALE_END: Pose = {
  az: 0.66, pol: 1.43, radius: 11.6, lx: 0, ly: 1.05, lz: 0, vx: -0.27, vy: 0.01, fov: 25, depth: 11.6,
  key: 0.55, keyAz: 2.5, keyEl: 0.28, warm: 1, rim: 90, amber: 0, wash: 0, spot: 520,
  env: 0.34, envRot: 1.9, slot: 0.25, reflect: 1.8, fog: 0.042, haze: 0.11,
};

/** The gallery is a dark panelled wall built far from the studio. The camera faces it square on and travels down it
 *  at a fraction of the page's speed, so the wall reads as a surface behind the plates rather than a picture. At the
 *  common 25° lens, 7.75 units away it shows the same span of wall the old 32° lens did from 6. */
export const GALLERY = { x: 200, distance: 7.75, rate: 0.34 } as const;
export const GALLERY_POSE: Pose = {
  az: 0, pol: Math.PI / 2, radius: GALLERY.distance, lx: GALLERY.x, ly: 0, lz: 0, vx: 0, vy: 0, fov: 25, depth: 4.6,
  key: 0, keyAz: 0, keyEl: 1, warm: 1, rim: 90, amber: 0, wash: 0, spot: 46,
  env: 0.5, envRot: 0, slot: 0, reflect: 0, fog: 0.05, haze: 0,
};

/** Where the reader is, as the stage measures it. `work` counts viewport heights since Selected Work's top reached
 *  the top of the screen (negative while it is still arriving). */
export type Scroll = { chapter: Chapter; hero: number; work: number; contact: number };

/** One project plate, measured from the page: `at` is the `work` value at which the plate is centred on screen,
 *  `x` its centre in normalised device coordinates, `w`/`h` its half-size as a fraction of the half-viewport. */
export type Exhibit = { id: string; at: number; x: number; w: number; h: number };

/** Each exhibit is washed in a light keyed to its own plate — warm paper, periwinkle, coral, violet, paper, field green. */
export const EXHIBIT_LIGHT: Record<string, string> = {
  finance: '#ffe2c4',
  voice: '#a9b9ff',
  goa: '#ff7a58',
  music: '#c3b4ff',
  placement: '#ffe9cf',
  agri: '#b7d9a0',
};

export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
export const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function mixPose(out: Pose, a: Pose, b: Pose, t: number) {
  for (const k of POSE_KEYS) out[k] = a[k] * (1 - t) + b[k] * t; // exact at both ends
  return out;
}

/** Height of wall that one screen shows at the gallery distance. */
export const wallSpan = (fov = GALLERY_POSE.fov) => 2 * GALLERY.distance * Math.tan((fov * Math.PI) / 360);

/** The gallery camera's height for a scroll position: straight-line, so the wall never accelerates on its own. */
export const galleryY = (work: number) => -work * GALLERY.rate * wallSpan();

/** How brightly an exhibit's light burns: full while its plate is centred, gone a screen and a half away. */
export const exhibitLight = (work: number, at: number) => 1 - smoothstep(0.3, 1.5, Math.abs(work - at));

// Scratch poses for the hero curve, so resolving a pose allocates nothing per frame.
const toMid = {} as Pose;
const fromMid = {} as Pose;

export function resolvePose(out: Pose, s: Scroll, exhibits: readonly Exhibit[] = []): Pose {
  if (s.chapter === CHAPTER.hero) {
    // A quadratic Bézier through the three hero poses (de Casteljau): one smooth sweep that never pauses at the middle.
    const t = smoothstep(0, 1, s.hero);
    mixPose(toMid, HERO_START, HERO_MID, t);
    mixPose(fromMid, HERO_MID, HERO_END, t);
    return mixPose(out, toMid, fromMid, t);
  }
  if (s.chapter === CHAPTER.finale) return mixPose(out, FINALE_START, FINALE_END, easeInOut(clamp01(s.contact)));
  Object.assign(out, GALLERY_POSE);
  out.ly = galleryY(s.work);
  // Past the last plate the room empties: light and reflections fall away before the Expertise page rises.
  const last = exhibits.length ? exhibits[exhibits.length - 1].at : Infinity;
  const fade = 1 - smoothstep(last + 0.4, last + 1.6, s.work);
  out.env *= 0.25 + 0.75 * fade;
  out.spot *= fade;
  return out;
}

/* ---------- the Living Core ---------- */

/** What shape the sculpture is in. Angles in radians; the rest are amounts. Orientation is relative to the camera, so
 *  the sculpture reads the same in every set and never jumps at a cut. */
export type CoreState = {
  yaw: number;
  pitch: number;
  roll: number;
  /** Turn of the engraved outer scale about its own axis. */
  dial: number;
  /** The chrome ring about X, the graphite ring about Y (inside it), the prism about its own axis. */
  tiltA: number;
  tiltB: number;
  prism: number;
  /** How far the six segments of the scale part, and how far the rings step apart along the axis. */
  spread: number;
  layer: number;
  /** The blades: lifted onto their orbits, or aligned as index marks (otherwise they sit on the rim). */
  orbit: number;
  align: number;
  /** The orbit lines, the coil's light, the inlay's light, the environment in the metal. */
  trail: number;
  glow: number;
  inlay: number;
  env: number;
  /** The field of motes around it: how many are lit and how far they range. */
  motes: number;
};

export const CORE_KEYS = [
  'yaw', 'pitch', 'roll', 'dial', 'tiltA', 'tiltB', 'prism', 'spread', 'layer', 'orbit', 'align', 'trail', 'glow', 'inlay', 'env', 'motes',
] as const satisfies readonly (keyof CoreState)[];

/** The six stages, in page order. Formation (hero): closed, compact, the light low. Awakening (About): the scale parts,
 *  the rings open to show the layers inside, the inlay lights. Precision (Selected Work): the rings square up into a true
 *  armillary and the blades align as index marks. Complexity (Expertise): fully articulated, the blades lifted onto
 *  their orbits and the trails lit. Evolution (Journey): converging again, with more light inside. Completion
 *  (Contact): the resolved silhouette, quiet. The motes follow the same arc: a few gathering, a cloud as it wakes, drawn
 *  into rings for Precision, a full swarm for Complexity, settling again at the end. */
export const STAGES: readonly CoreState[] = [
  { yaw: -0.6, pitch: 0.32, roll: 0.12, dial: 0, tiltA: 0.35, tiltB: 0.7, prism: 0.5, spread: 0, layer: 0, orbit: 0, align: 0, trail: 0, glow: 0.55, inlay: 0.45, env: 1, motes: 0.3 },
  { yaw: -0.25, pitch: 0.42, roll: -0.08, dial: 0.5, tiltA: 1.0, tiltB: 1.45, prism: 1.2, spread: 0.17, layer: 0.14, orbit: 0.12, align: 0, trail: 0.3, glow: 0.95, inlay: 1.1, env: 1, motes: 0.75 },
  { yaw: 0.15, pitch: 0.18, roll: 0, dial: 1.05, tiltA: Math.PI / 2, tiltB: Math.PI / 2, prism: Math.PI / 2, spread: 0.02, layer: 0, orbit: 0, align: 1, trail: 0, glow: 0.7, inlay: 0.8, env: 1.05, motes: 0.45 },
  { yaw: 0.55, pitch: 0.5, roll: -0.25, dial: 1.7, tiltA: 1.25, tiltB: 2.4, prism: 2.6, spread: 0.26, layer: 0.22, orbit: 1, align: 0, trail: 1, glow: 1.1, inlay: 1.2, env: 1, motes: 1 },
  { yaw: 0.95, pitch: 0.3, roll: 0.1, dial: 2.3, tiltA: 0.7, tiltB: 1.1, prism: 3.2, spread: 0.07, layer: 0.06, orbit: 0.4, align: 0, trail: 0.55, glow: 1.6, inlay: 1.5, env: 0.9, motes: 0.85 },
  { yaw: 0.85, pitch: 0.26, roll: 0.06, dial: 2.6, tiltA: 0.42, tiltB: 0.62, prism: 3.5, spread: 0, layer: 0, orbit: 0, align: 0.4, trail: 0, glow: 0.85, inlay: 0.75, env: 0.95, motes: 0.3 },
];
export const STAGE = { formation: 0, awakening: 1, precision: 2, complexity: 3, evolution: 4, completion: 5 } as const;

export function mixCore(out: CoreState, a: CoreState, b: CoreState, t: number) {
  for (const k of CORE_KEYS) out[k] = a[k] * (1 - t) + b[k] * t;
  return out;
}

/** The state at a (fractional) stage, turned by a variant: each project gets its own composition of the same stage. */
export function coreAt(out: CoreState, stage: number, variant = 0) {
  const s = Math.min(STAGES.length - 1, Math.max(0, stage));
  const k = Math.min(STAGES.length - 2, Math.floor(s));
  mixCore(out, STAGES[k], STAGES[k + 1], smoothstep(0, 1, s - k));
  if (variant) {
    out.yaw += 0.42 * Math.sin(variant * 2.1);
    out.pitch += 0.12 * Math.cos(variant * 1.3);
    out.tiltA += 0.35 * Math.sin(variant * 1.7 + 1);
    out.tiltB += 0.5 * Math.cos(variant * 2.3);
    out.dial += variant * 0.5;
    out.prism += variant * 0.7;
  }
  return out;
}

/** A piece of negative space the sculpture may occupy, measured from the page on every refresh. `top`/`bottom` bound
 *  it in document pixels; `x` and `rest` are its centre and resting height on screen (viewport pixels): while the band
 *  passes, the sculpture holds at `rest` like a sticky element, and is carried by the band's edges beyond it. Beside a
 *  sticky column, `ceiling` is the screen height of that column's foot, which it stays below (else -Infinity). */
export type Slot = { top: number; bottom: number; x: number; rest: number; size: number; ceiling: number; stage: number; variant: number };

/** Where the sculpture is: centre and diameter in viewport pixels, the two slots (and the mix) its shape comes from, and
 *  its `presence`: 1 in negative space, 0 when it has receded behind the copy (see `GHOST`). */
export type Placement = { x: number; y: number; size: number; a: number; b: number; t: number; presence: number; visible: boolean };

/** The sculpture receded: how much of its strength it keeps behind the copy, and of its size. The studio fades it toward
 *  what is behind it (paper, or the dark of the set) by the first; the second is applied here. */
export const GHOST = { strength: 0.22, size: 0.72 } as const;

const MIN_TRAVEL = 0.3; // viewport heights: two slots that nearly touch still hand over smoothly, never in one frame
const NEAR = 0.4; // viewport heights of page between two slots below which the sculpture glides across the gap
const REACH = 0.75; // the sculpture's reach from its centre, in diameters: its orbits and trails pass its outer ring
const OUT = 0.3; // fraction of its diameter outside its space at which it has fully receded
const SETTLE = 0.4; // diameters of scroll it spends receding before it moves, and arrived before it comes forward
const BEYOND = 0.2; // fraction of its diameter a slot may carry it past the top of the screen, or bring it in from below
const TRANSIT = 0.8; // viewport heights of scroll that a crossing takes at the least

/** The sculpture's diameter in a slot: its own, unless a sticky column above and the end of the slot close in on it,
 *  when it draws in to the room left (to nothing as they meet) rather than slide under either. */
function sizeIn(slot: Slot, scroll: number) {
  return Math.min(slot.size, Math.max(0, slot.bottom - Math.max(slot.top, scroll + slot.ceiling)));
}

/** The top of a slot's space on screen: its own top, or the foot of the sticky column above it. */
const topOf = (slot: Slot, scroll: number) => Math.max(slot.top - scroll, slot.ceiling);

/** How much of a disk (top to bottom, on screen) lies in a slot's space. */
const within = (slot: Slot, scroll: number, top: number, bottom: number) =>
  Math.max(0, Math.min(bottom, slot.bottom - scroll) - Math.max(top, topOf(slot, scroll)));

/** The sculpture's centre height on screen while slot `k` holds it. */
function heldY(slot: Slot, scroll: number) {
  const r = sizeIn(slot, scroll) / 2;
  const lo = topOf(slot, scroll) + r;
  const hi = slot.bottom - scroll - r;
  return lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, slot.rest));
}

/** Progress across [from, to], widened to at least `min` about its middle so it never completes in one frame. Eased
 *  gently (its peak speed is 1.5× its mean), so a long crossing never sweeps across the screen. */
function across(scroll: number, from: number, to: number, min: number) {
  if (to - from < min) {
    const mid = (from + to) / 2;
    from = mid - min / 2;
    to = mid + min / 2;
  }
  return smoothstep(from, to, scroll);
}

function seen(out: Placement, vh: number) {
  out.visible = out.size > 1 && out.y + out.size * REACH > 0 && out.y - out.size * REACH < vh;
  return out;
}

/**
 * Where the sculpture is on screen for a scroll position: a pure function of the scroll, so any speed or direction lands
 * on the same frame, and it never leaves the screen. A slot holds it at its resting height while it passes, then carries
 * it up with its lower edge like a sticky element. Two slots that nearly touch (hero and About) share a glide: position,
 * size and shape blend across the scroll between them. Between two slots further apart there is copy (a case study, a
 * screen of text), and the sculpture goes behind it: carried near the top of the screen, it recedes into the background
 * (smaller, and faded by the studio), drifts across to where the next slot will rise, and comes forward into it as that
 * slot comes up round it. It has receded before it moves and stays receded until it has arrived, so at full strength it
 * is only ever in negative space.
 */
export function placeCore(out: Placement, slots: readonly Slot[], scroll: number, vh: number): Placement {
  out.visible = false;
  if (!slots.length) return out;
  out.presence = 1;
  let k = 0;
  for (; k < slots.length - 1; k += 1) {
    const a = slots[k];
    const b = slots[k + 1];
    if (b.top - a.bottom >= NEAR * vh) {
      // Carried until a little of it passes the top of the screen (or its top meets a sticky column's foot); taken up
      // once the next slot holds nearly all of it above the bottom; never in less than TRANSIT between.
      let leave = a.bottom - a.size - Math.max(-BEYOND * a.size, a.ceiling);
      let arrive = b.top + (1 - BEYOND) * b.size - vh;
      if (arrive - leave < TRANSIT * vh) {
        const mid = (leave + arrive) / 2;
        leave = mid - (TRANSIT * vh) / 2;
        arrive = mid + (TRANSIT * vh) / 2;
      }
      if (scroll < leave) break;
      if (scroll >= arrive) continue;
      const y0 = heldY(a, leave);
      const y1 = heldY(b, arrive);
      const s0 = sizeIn(a, leave);
      const s1 = sizeIn(b, arrive);
      const m = across(scroll, leave + SETTLE * s0, arrive - SETTLE * s1, MIN_TRAVEL * vh);
      const full = s0 + (s1 - s0) * m;
      out.x = a.x + (b.x - a.x) * m;
      out.y = y0 + (y1 - y0) * m;
      // It recedes as it sets off and comes forward as it arrives, and in between never more than the space it is
      // leaving or the one it is entering can hold: whichever holds more of it.
      const outA = (out.y + full / 2 - (a.bottom - scroll)) / full;
      const outB = (topOf(b, scroll) - (out.y - full / 2)) / full;
      const setOff = clamp01((scroll - leave) / (SETTLE * s0));
      const arrived = clamp01((arrive - scroll) / (SETTLE * s1));
      out.presence = Math.min((1 - clamp01(Math.min(outA, outB) / OUT)) ** 2, Math.max((1 - setOff) ** 2, (1 - arrived) ** 2));
      out.size = full * (GHOST.size + (1 - GHOST.size) * out.presence);
      out.a = k;
      out.b = k + 1;
      out.t = easeInOut((scroll - leave) / (arrive - leave));
      return seen(out, vh);
    }
    const leave = a.bottom - a.size / 2 - a.rest;
    const arrive = b.top + b.size / 2 - b.rest;
    const mid = (leave + arrive) / 2;
    const from = Math.min(leave, mid - (MIN_TRAVEL * vh) / 2);
    const to = Math.max(arrive, mid + (MIN_TRAVEL * vh) / 2);
    if (scroll < from) break;
    if (scroll >= to) continue;
    const t = easeInOut((scroll - from) / (to - from));
    const ya = heldY(a, scroll);
    const full = sizeIn(a, scroll) + (sizeIn(b, scroll) - sizeIn(a, scroll)) * t;
    out.x = a.x + (b.x - a.x) * t;
    out.y = ya + (heldY(b, scroll) - ya) * t;
    // The seam between them may still carry a line of copy (a section's labels): there, it passes behind.
    const inside = within(a, scroll, out.y - full / 2, out.y + full / 2) + within(b, scroll, out.y - full / 2, out.y + full / 2);
    out.presence = full > 0 ? (1 - clamp01((1 - inside / full) / OUT)) ** 2 : 1;
    out.size = full * (GHOST.size + (1 - GHOST.size) * out.presence);
    out.a = k;
    out.b = k + 1;
    out.t = t;
    return seen(out, vh);
  }
  const slot = slots[k];
  out.x = slot.x;
  out.size = sizeIn(slot, scroll);
  out.y = heldY(slot, scroll);
  out.a = out.b = k;
  out.t = 0;
  return seen(out, vh);
}
