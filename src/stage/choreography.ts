// The scroll story as pure functions of where the page is. Nothing here accumulates state, so the studio plays the
// same forwards and backwards, after a fast fling and after a refresh halfway down the page. No three.js import:
// this module is shared with the stage wiring and its test.

/** Hero (the studio), gallery (behind Selected Work), finale (behind Contact). Each switch happens while an opaque
 *  section covers the whole screen (the middles of About and Journey), so the cut is never seen. */
export const CHAPTER = { hero: 0, gallery: 1, finale: 2 } as const;
export type Chapter = (typeof CHAPTER)[keyof typeof CHAPTER];

export type Pose = {
  /** Camera: an orbit (azimuth, polar angle, radius) around a look point, a view offset that slides the subject
   *  beside the copy, and the vertical field of view in degrees. */
  az: number;
  pol: number;
  radius: number;
  lx: number;
  ly: number;
  lz: number;
  vx: number;
  vy: number;
  fov: number;
  /** The instrument: prism tilt and turntable yaw. */
  prism: number;
  turn: number;
  /** Light. `key` is the shadow-casting sun; `warm` mixes its colour from neutral (0) to tungsten (1). */
  key: number;
  keyAz: number;
  keyEl: number;
  warm: number;
  rim: number;
  wash: number;
  spot: number;
  /** Air and surfaces: environment intensity and yaw, the back-wall light slot, floor reflection, the spectrum
   *  decal, fog density and the one haze shaft. */
  env: number;
  envRot: number;
  slot: number;
  reflect: number;
  caustic: number;
  fog: number;
  haze: number;
};

export const POSE_KEYS = [
  'az', 'pol', 'radius', 'lx', 'ly', 'lz', 'vx', 'vy', 'fov', 'prism', 'turn',
  'key', 'keyAz', 'keyEl', 'warm', 'rim', 'wash', 'spot', 'env', 'envRot', 'slot', 'reflect', 'caustic', 'fog', 'haze',
] as const satisfies readonly (keyof Pose)[];

/** Hero: tungsten key from high front-left, the slot behind the prism, the object right of the headline. As the
 *  About sheet arrives the camera closes in, the prism tips toward the light and the key drops low and to the side,
 *  so the same object reads harder and cooler. */
export const HERO_START: Pose = {
  az: -0.44, pol: 1.3, radius: 10.2, lx: 0, ly: 1.0, lz: 0, vx: 0.27, vy: -0.03, fov: 26, prism: 0.32, turn: 0.55,
  key: 2.3, keyAz: -0.7, keyEl: 0.78, warm: 1, rim: 70, wash: 300, spot: 0,
  env: 0.9, envRot: 0, slot: 1, reflect: 1.1, caustic: 1, fog: 0.03, haze: 0.05,
};
export const HERO_END: Pose = {
  az: -0.04, pol: 1.15, radius: 7.4, lx: 0, ly: 1.12, lz: 0, vx: 0.18, vy: -0.02, fov: 26, prism: 1.25, turn: 0.95,
  key: 1.5, keyAz: -1.45, keyEl: 0.42, warm: 0.55, rim: 150, wash: 150, spot: 0,
  env: 0.62, envRot: 0.5, slot: 1.7, reflect: 1.3, caustic: 0.55, fog: 0.034, haze: 0.08,
};

/** Finale: the same object at night. The camera comes down almost to the floor on the other side, the room light
 *  falls away and one spot from directly above takes over; the prism tips right over and throws its spectrum long
 *  across the polished floor. */
export const FINALE_START: Pose = {
  az: 1.1, pol: 1.22, radius: 14, lx: 0, ly: 1.1, lz: 0, vx: -0.27, vy: -0.02, fov: 24, prism: 2.2, turn: -0.1,
  key: 0.9, keyAz: 2.2, keyEl: 0.5, warm: 1, rim: 110, wash: 60, spot: 0,
  env: 0.55, envRot: 1.6, slot: 0.6, reflect: 1.4, caustic: 0.4, fog: 0.038, haze: 0,
};
export const FINALE_END: Pose = {
  az: 0.66, pol: 1.43, radius: 11.6, lx: 0, ly: 1.05, lz: 0, vx: -0.27, vy: 0.01, fov: 24, prism: 2.75, turn: -0.45,
  key: 0.55, keyAz: 2.5, keyEl: 0.28, warm: 1, rim: 90, wash: 0, spot: 520,
  env: 0.34, envRot: 1.9, slot: 0.25, reflect: 1.8, caustic: 1.25, fog: 0.042, haze: 0.11,
};

/** The gallery is a dark panelled wall built far from the studio. The camera faces it square on and travels down it
 *  at a fraction of the page's speed, so the wall reads as a surface behind the plates rather than a picture. */
export const GALLERY = { x: 200, distance: 6, rate: 0.34 } as const;
export const GALLERY_POSE: Pose = {
  az: 0, pol: Math.PI / 2, radius: GALLERY.distance, lx: GALLERY.x, ly: 0, lz: 0, vx: 0, vy: 0, fov: 32, prism: 0, turn: 0,
  key: 0, keyAz: 0, keyEl: 1, warm: 1, rim: 0, wash: 0, spot: 46,
  env: 0.5, envRot: 0, slot: 0, reflect: 0, caustic: 0, fog: 0.05, haze: 0,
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

export function resolvePose(out: Pose, s: Scroll, exhibits: readonly Exhibit[] = []): Pose {
  if (s.chapter === CHAPTER.hero) return mixPose(out, HERO_START, HERO_END, easeInOut(clamp01(s.hero)));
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
