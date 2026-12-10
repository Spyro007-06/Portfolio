/**
 * The card ring (after tovmach.com's hero): once the walk-in ends, eight cards travel up a spiral around the name
 * ladder as the page scrolls on. CSS 3D, no WebGL: each card is placed on a cylinder whose axis runs through the
 * ladder; cards on the far half live in .ring--back (under the ladder), the near half in .ring--front (over it).
 * A card swaps layers at ±90°, where it is edge-on, so the swap can't be seen.
 * shortcut: cards are flat chords, not bent onto the cylinder as tovmach's are; bend them with strips if it shows.
 */
const DEG = Math.PI / 180, ASPECT = 1.431, CAM = 1.745, CUT = 345, MARGIN = 3;
// Spiral: height on the cylinder (radius 1) for each angle along the travel.
const PATH: [number, number][] = [[-330, 0.8], [-285, 0.8], [-240, 0.805], [-195, 0.735], [-150, 0.6], [-105, 0.43],
  [-60, 0.26], [-15, 0.07], [30, -0.14], [75, -0.31], [120, -0.47], [165, -0.56], [210, -0.665], [255, -0.735], [300, -0.74]];

/** Monotone cubic interpolation (Fritsch–Carlson): passes through every point and never overshoots between them. */
export function monotone(pts: [number, number][]) {
  const n = pts.length, xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const d = xs.slice(0, -1).map((x, i) => (ys[i + 1] - ys[i]) / (xs[i + 1] - x));
  const m = xs.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], h = Math.hypot(a, b);
    if (h > 3) { m[i] = (3 * a * d[i]) / h; m[i + 1] = (3 * b * d[i]) / h; }
  }
  return (x: number) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}
const spiral = monotone(PATH);

export function initRing(art: HTMLElement) {
  const back = art.querySelector<HTMLElement>(".ring--back"), front = art.querySelector<HTMLElement>(".ring--front");
  if (!back || !front) return null;
  const cards = [...art.querySelectorAll<HTMLElement>(".ring-card")];
  let R = 1, W = 1, H = 1, arc = 28.2, step = 29.4, start = 300, end = -600, shown = "";

  // Is any corner of a card at angle `deg` inside the art box? A point at depth z (radius units) scales by
  // CAM / (CAM - z) about the ring's centre, as the CSS perspective of CAM·R does.
  const visible = (deg: number) => {
    const y = spiral(deg), hw = (arc * DEG) / 2, hh = hw / ASPECT;
    for (const da of [-hw, 0, hw]) for (const dy of [-hh, hh]) {
      const a = deg * DEG + da, k = CAM / (CAM - Math.cos(a));
      if (Math.abs(Math.sin(a) * k) * R <= W / 2 && Math.abs((y + dy) * k) * R <= H / 2) return true;
    }
    return false;
  };
  const measure = () => {
    W = art.clientWidth; H = art.clientHeight;
    const tall = W <= 900 && W / H <= 0.84;
    // tovmach's wide ring has a radius of 0.341 of the width whatever the height.
    // shortcut: the phone ring is a fixed fraction of the width, not tovmach's fitted radius; tune it on real phones.
    R = tall ? W * 0.46 : W * 0.341;
    arc = tall ? 41.6 : 28.2; step = tall ? 43 : 29.4;
    const w = arc * DEG * R, h = w / ASPECT;
    for (const c of cards) { c.style.width = `${w}px`; c.style.height = `${h}px`; c.style.margin = `${-h / 2}px 0 0 ${-w / 2}px`; c.style.fontSize = `${h / 100}px`; }
    for (const layer of [back, front]) layer.style.perspective = `${CAM * R}px`;
    let hi = CUT, lo = -CUT;
    for (let d = CUT - 1; d > -CUT; d--) if (visible(d)) { hi = d; break; }
    for (let d = -CUT + 1; d < CUT; d++) if (visible(d)) { lo = d; break; }
    start = Math.min(CUT, hi + MARGIN);
    end = Math.max(-CUT, lo - MARGIN) - (cards.length - 1) * step;
    shown = "";
  };
  measure();

  return {
    measure,
    /** p: 0…1 along the travel; tx, ty: the pointer lean, −1…1. */
    set(p: number, tx: number, ty: number) {
      const on = p > 0 && p < 1;
      back.hidden = front.hidden = !on;
      const key = `${p.toFixed(5)},${tx.toFixed(4)},${ty.toFixed(4)}`;
      if (!on || key === shown) return;
      shown = key;
      const origin = `calc(50% + ${(tx * 0.1 * R).toFixed(1)}px) calc(50% + ${(ty * 0.1 * R).toFixed(1)}px)`;
      back.style.perspectiveOrigin = front.style.perspectiveOrigin = origin;
      const t = start + (end - start) * p;
      cards.forEach((c, i) => {
        const deg = t + i * step;
        c.hidden = deg >= CUT || deg <= -CUT;
        if (c.hidden) return;
        const a = deg * DEG, z = Math.cos(a), y = spiral(deg);
        const slope = Math.atan((spiral(deg + 0.5) - spiral(deg - 0.5)) / DEG) / DEG;
        const layer = z >= 0 ? front : back;
        if (c.parentElement !== layer) layer.append(c);
        c.style.zIndex = String(Math.round(z * 100) + 100);
        // Cards on the far side turn round so their face, not its mirror image, looks into the room.
        c.style.transform = `translate3d(${(Math.sin(a) * R).toFixed(1)}px, ${(-y * R).toFixed(1)}px, ${(z * R).toFixed(1)}px) rotateY(${deg.toFixed(2)}deg) rotateZ(${(-slope).toFixed(2)}deg)${z < 0 ? " rotateY(180deg)" : ""}`;
      });
    },
  };
}
