// The camera of "One Take": the whole portfolio is one uncut move over the name, and scroll is the only clock.
// Pure, so the move can be tested without a browser.

/** Where the camera looks (x, y in world units), how much of the world its frame spans across (w), and its roll. */
export type Cam = { x: number; y: number; w: number; roll: number };
/** The camera at scroll position `at` (px). `move` is how it arrives from the previous key: a 'crane' is an eased move
 *  that pulls back on the way when the distance is long against the frame; a 'pan' is a straight reading pan at
 *  constant speed, so scrolling still reads like scrolling. */
export type Key = { at: number; cam: Cam; move?: 'crane' | 'pan' };

/** How far a crane banks at its fastest, in radians, leaning into the direction of travel. */
const BANK = 0.011;

/** Zero velocity and acceleration at both ends: a motion-control rig, not a tween. */
export const smoother = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** van Wijk and Nuij's smooth pan-and-zoom path (the same as d3.interpolateZoom). The apparent speed stays constant,
 *  and a move that is long against the frame pulls back on the way; rho sets how far. */
export function zoomPath(a: Cam, b: Cam, rho = 1.2) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d2 = dx * dx + dy * dy;
  const rho2 = rho * rho;
  if (d2 < 1e-9) {
    const S = Math.log(b.w / a.w) / rho;
    return (t: number) => ({ x: a.x + t * dx, y: a.y + t * dy, w: a.w * Math.exp(rho * t * S) });
  }
  const d1 = Math.sqrt(d2);
  const b0 = (b.w * b.w - a.w * a.w + rho2 * rho2 * d2) / (2 * a.w * rho2 * d1);
  const b1 = (b.w * b.w - a.w * a.w - rho2 * rho2 * d2) / (2 * b.w * rho2 * d1);
  const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0);
  const r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1);
  const S = (r1 - r0) / rho;
  const c0 = Math.cosh(r0);
  const s0 = Math.sinh(r0);
  return (t: number) => {
    const r = rho * t * S + r0;
    const u = (a.w / (rho2 * d1)) * (c0 * Math.tanh(r) - s0);
    return { x: a.x + u * dx, y: a.y + u * dy, w: (a.w * c0) / Math.cosh(r) };
  };
}

/** The camera at scroll position `at`. Keys must be in scroll order. */
export function sample(keys: Key[], at: number): Cam {
  const i = keys.findIndex((k) => k.at > at);
  if (i === 0) return keys[0].cam;
  if (i < 0) return keys[keys.length - 1].cam;
  const a = keys[i - 1].cam;
  const { cam: b, move } = keys[i];
  const t = (at - keys[i - 1].at) / (keys[i].at - keys[i - 1].at);
  if (move === 'pan') return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), w: a.w * (b.w / a.w) ** t, roll: mix(a.roll, b.roll, t) };
  const e = smoother(t);
  const bank = Math.abs(b.x - a.x) > 1e-6 ? BANK * Math.sin(Math.PI * e) * Math.sign(b.x - a.x) : 0;
  return { ...zoomPath(a, b)(e), roll: mix(a.roll, b.roll, e) + bank };
}

type Frame = { x: number; y: number; w: number };
type Box = { left: number; right: number; top: number };

/** A chapter's stop at another viewport. Frames are composed at `ref` px wide, where type is 16 px per em; elsewhere
 *  the frame zooms only as far as keeps it 15–19 px, slides across until its copy (`box`) clears the sides, and rises
 *  until the copy's top clears the viewfinder. World units in and out; margins in screen px. */
export function fit(f: Frame, box: Box, vw: number, vh: number, ref = 1440, side = 48, top = 96): Frame {
  const k = vw / ref;
  const w = Math.min(Math.max(f.w, (f.w * k * 16) / 19), (f.w * k * 16) / 15);
  const z = vw / w;
  const lo = box.right + side / z - w / 2;
  const hi = box.left - side / z + w / 2;
  const x = lo > hi ? (lo + hi) / 2 : Math.min(Math.max(f.x, lo), hi);
  return { x, y: Math.min(f.y, box.top - top / z + (w * vh) / vw / 2), w };
}
