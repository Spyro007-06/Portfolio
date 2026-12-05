// The thread's geometry as plain numbers, built from boxes measured off the page. No three.js import: this module is
// shared with its test, and every coordinate is in document pixels (x right, y down, z toward the viewer), so the
// thread's z = 0 plane is the page itself.
//
// One strand runs the whole page. Each chapter ties it into a form: a conical coil in the hero (the complicated thing
// funnelling down to one simple line), single loops at the principles and projects, a three-strand braid through the
// skills, beads at the journey's milestones and a trefoil knot at the contact, where it ends.

export type Kind = 'pass' | 'coil' | 'loop' | 'bead' | 'braid' | 'knot';

/** A `[data-thread]` box on the page: top-left corner and size in document pixels, a depth and a turn for its form. */
export type Node = { kind: Kind; x: number; y: number; w: number; h: number; z: number; phase: number };

/** Dense samples along one tube: xyz per point, the tube's radius, the arc length from its start in px, and how much
 *  of the hero coil's slow spin each point takes. `ty`/`ts` is the reading table: as the reading line moves down past
 *  `ty[i]`, the strand is drawn up to arc length `ts[i]` (`ty` never decreases). */
export type Strand = {
  pos: Float32Array;
  rad: Float32Array;
  s: Float32Array;
  spin: Float32Array;
  length: number;
  ty: number[];
  ts: number[];
};

export type Spin = { x: number; y: number; z: number; ax: number; ay: number; az: number };

export type Thread = {
  main: Strand;
  /** The braid's two other strands, each with its own reading table. */
  strands: Strand[];
  /** Milestones on the main strand, each lit once the thread has been drawn past it. */
  beads: { x: number; y: number; z: number; s: number }[];
  /** The hero coil's centre and axis, about which it turns. */
  spin: Spin | null;
  /** Where the intro stops drawing: the end of the first form. */
  intro: number;
};

type Ctrl = { x: number; y: number; z: number; r: number; spin: number };

const TAU = Math.PI * 2;
/** Samples are at most this far apart, in px: fine enough for a smooth tube at any size the page sets. */
export const STEP = 6;
/** Length of the straight lead into and out of each node, in px. */
const LEAD = 36;

export const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Tilt about x (so rings are seen from a little above), then turn about y. */
function rot(x: number, y: number, z: number, tilt: number, yaw: number): [number, number, number] {
  const y1 = y * Math.cos(tilt) + z * Math.sin(tilt);
  const z1 = -y * Math.sin(tilt) + z * Math.cos(tilt);
  return [x * Math.cos(yaw) + z1 * Math.sin(yaw), y1, -x * Math.sin(yaw) + z1 * Math.cos(yaw)];
}

type Helix = { turns: number; r0: number; r1: number; tilt: number; yaw: number; t0: number; t1: number; spin: boolean };

/** A helix filling the node's box, entering at the front of its top ring and leaving at the front of its bottom one, so
 *  a vertical line running through the box's centre passes straight on. `r0 → r1` tapers it into a cone. */
function helix(out: Ctrl[], n: Node, o: Helix): Spin {
  const cx = n.x + n.w / 2;
  const cy = n.y + n.h / 2;
  const R = Math.max(o.r0, o.r1);
  const H = Math.max(0, (n.h - 2 * R * Math.sin(o.tilt)) / Math.cos(o.tilt));
  const count = Math.ceil(o.turns * 20);
  for (let j = 0; j <= count; j += 1) {
    const u = j / count;
    const th = Math.PI / 2 + TAU * o.turns * u;
    const r = o.r0 + (o.r1 - o.r0) * u;
    const [x, y, z] = rot(r * Math.cos(th), (u - 0.5) * H, r * Math.sin(th), o.tilt, o.yaw);
    // The free top end turns with the coil; the bottom, where it becomes the page's line, stays put.
    out.push({ x: cx + x, y: cy + y, z: n.z + z, r: o.t0 + (o.t1 - o.t0) * u, spin: o.spin ? 1 - smooth(0.8, 1, u) : 0 });
  }
  const [ax, ay, az] = rot(0, 1, 0, o.tilt, o.yaw);
  return { x: cx, y: cy, z: n.z, ax, ay, az };
}

/** Strand `k` of three wound round the box's centre line: they part from one line at the top and close into it again
 *  at the bottom, so the braid starts and ends as the single thread. */
function braid(out: Ctrl[], n: Node, k: number, amp: number, r: number) {
  const cx = n.x + n.w / 2;
  const top = n.y;
  const bottom = n.y + n.h;
  const ramp = Math.min(240, n.h / 4);
  const pitch = 320;
  const count = Math.max(2, Math.ceil(n.h / 20));
  for (let j = 0; j <= count; j += 1) {
    const y = top + (n.h * j) / count;
    const a = amp * smooth(top, top + ramp, y) * (1 - smooth(bottom - ramp, bottom, y));
    const psi = (TAU * (y - top)) / pitch + (TAU * k) / 3;
    out.push({ x: cx + a * Math.sin(psi), y, z: n.z + a * Math.cos(psi), r, spin: 0 });
  }
}

/** A trefoil knot in the box. It enters at its top-left (the side the thread arrives from), runs once round and ends
 *  where it came in: the thread tied off. */
function knot(out: Ctrl[], n: Node, r: number, rIn: number) {
  const cx = n.x + n.w / 2;
  const cy = n.y + n.h / 2;
  const s = Math.min(n.w, n.h) / 6.6;
  const count = 144;
  const at = (t: number) => rot(s * (Math.sin(t) + 2 * Math.sin(2 * t)), -s * (Math.cos(t) - 2 * Math.cos(2 * t)), -s * 1.4 * Math.sin(3 * t), 0.42, 0.5);
  let t0 = 0;
  let best = Infinity;
  for (let j = 0; j < count; j += 1) {
    const [x, y] = at((TAU * j) / count);
    if (x + y < best) [best, t0] = [x + y, (TAU * j) / count];
  }
  for (let j = 0; j <= count; j += 1) {
    const u = j / count;
    const [x, y, z] = at(t0 + TAU * u);
    out.push({ x: cx + x, y: cy + y, z: n.z + z, r: rIn + (r - rIn) * smooth(0, 0.12, u), spin: 0 });
  }
}

/** Centripetal Catmull–Rom through the control points (no cusps or overshoot where points crowd together), sampled at
 *  most STEP apart. Returns the samples and, for each control point, the index of its sample. */
export function sample(c: readonly Ctrl[]): { strand: Strand; at: number[] } {
  const n = c.length;
  const P = (i: number): Ctrl => {
    if (i < 0) return mirror(c[0], c[Math.min(1, n - 1)]);
    if (i >= n) return mirror(c[n - 1], c[Math.max(0, n - 2)]);
    return c[i];
  };
  const pts: number[] = [];
  const rad: number[] = [];
  const spin: number[] = [];
  const at: number[] = [];
  const push = (x: number, y: number, z: number, r: number, w: number) => {
    pts.push(x, y, z);
    rad.push(r);
    spin.push(w);
  };
  for (let i = 0; i < n - 1; i += 1) {
    at.push(rad.length);
    const p0 = P(i - 1);
    const p1 = c[i];
    const p2 = c[i + 1];
    const p3 = P(i + 2);
    const t1 = knotGap(p0, p1);
    const t2 = t1 + knotGap(p1, p2);
    const t3 = t2 + knotGap(p2, p3);
    const steps = Math.max(1, Math.ceil(dist(p1, p2) / STEP));
    for (let k = 0; k < steps; k += 1) {
      const u = k / steps;
      const t = t1 + (t2 - t1) * u;
      const f = (axis: 'x' | 'y' | 'z') => {
        const a1 = lerpT(p0[axis], p1[axis], 0, t1, t);
        const a2 = lerpT(p1[axis], p2[axis], t1, t2, t);
        const a3 = lerpT(p2[axis], p3[axis], t2, t3, t);
        const b1 = lerpT(a1, a2, 0, t2, t);
        const b2 = lerpT(a2, a3, t1, t3, t);
        return lerpT(b1, b2, t1, t2, t);
      };
      push(f('x'), f('y'), f('z'), p1.r + (p2.r - p1.r) * u, p1.spin + (p2.spin - p1.spin) * u);
    }
  }
  at.push(rad.length);
  const last = c[n - 1];
  push(last.x, last.y, last.z, last.r, last.spin);

  const s = new Float32Array(rad.length);
  for (let i = 1; i < rad.length; i += 1) {
    const dx = pts[3 * i] - pts[3 * i - 3];
    const dy = pts[3 * i + 1] - pts[3 * i - 2];
    const dz = pts[3 * i + 2] - pts[3 * i - 1];
    s[i] = s[i - 1] + Math.hypot(dx, dy, dz);
  }
  return {
    strand: { pos: new Float32Array(pts), rad: new Float32Array(rad), s, spin: new Float32Array(spin), length: s[s.length - 1], ty: [], ts: [] },
    at,
  };
}

const dist = (a: Ctrl, b: Ctrl) => Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
const knotGap = (a: Ctrl, b: Ctrl) => Math.max(1e-3, Math.sqrt(dist(a, b)));
const lerpT = (a: number, b: number, ta: number, tb: number, t: number) => (tb - ta < 1e-9 ? b : a + ((b - a) * (t - ta)) / (tb - ta));
const mirror = (p: Ctrl, q: Ctrl): Ctrl => ({ ...p, x: 2 * p.x - q.x, y: 2 * p.y - q.y, z: 2 * p.z - q.z });

/** How far a strand is drawn when the reading line is at document height `y`: piecewise linear in its table. */
export function headAt(strand: Strand, y: number) {
  const { ty, ts } = strand;
  if (!ty.length || y <= ty[0]) return ty.length ? ts[0] : 0;
  if (y >= ty[ty.length - 1]) return ts[ts.length - 1];
  let lo = 0;
  let hi = ty.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (ty[mid] <= y) lo = mid;
    else hi = mid;
  }
  const span = ty[hi] - ty[lo];
  return span > 0 ? ts[lo] + ((ts[hi] - ts[lo]) * (y - ty[lo])) / span : ts[hi];
}

/** The point and spin weight at arc length `s` along a strand (linear between samples). */
export function pointAt(strand: Strand, s: number, out: { x: number; y: number; z: number; spin: number }) {
  const S = strand.s;
  let lo = 0;
  let hi = S.length - 1;
  if (s <= 0) hi = 0;
  else if (s >= S[hi]) lo = hi;
  else
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (S[mid] <= s) lo = mid;
      else hi = mid;
    }
  const span = S[hi] - S[lo];
  const t = span > 0 ? (s - S[lo]) / span : 0;
  const p = strand.pos;
  out.x = p[3 * lo] + (p[3 * hi] - p[3 * lo]) * t;
  out.y = p[3 * lo + 1] + (p[3 * hi + 1] - p[3 * lo + 1]) * t;
  out.z = p[3 * lo + 2] + (p[3 * hi + 2] - p[3 * lo + 2]) * t;
  out.spin = strand.spin[lo] + (strand.spin[hi] - strand.spin[lo]) * t;
  return out;
}

/**
 * The whole thread for the page's nodes, in reading order. `unit` scales the tube's thickness with the screen (1 at a
 * 1440 px wide window). Each form is drawn while the reading line crosses its box, so a loop or the knot draws round
 * steadily instead of appearing at once; between forms the line is drawn as the reading line covers the gap.
 */
export function build(nodes: readonly Node[], unit: number): Thread | null {
  if (nodes.length < 2) return null;
  const lane = 2.1 * unit;
  const c: Ctrl[] = [];
  const marks: { y0: number; y1: number; i0: number; i1: number }[] = [];
  const beads: { ctrl: number }[] = [];
  const extra: Strand[] = [];
  let spin: Spin | null = null;
  let introCtrl = -1;

  nodes.forEach((n, index) => {
    const cx = n.x + n.w / 2;
    const cy = n.y + n.h / 2;
    const body: Ctrl[] = [];
    switch (n.kind) {
      case 'coil':
        spin ??= helix(body, n, { turns: 5.5, r0: n.w * 0.44, r1: n.w * 0.05, tilt: 0.38, yaw: 0, t0: 6.5 * unit, t1: lane, spin: true });
        break;
      case 'loop':
        helix(body, n, { turns: 1, r0: n.w / 2, r1: n.w / 2, tilt: 0.55, yaw: n.phase, t0: lane * 1.15, t1: lane * 1.15, spin: false });
        break;
      case 'braid': {
        const amp = Math.min(n.w * 0.4, 30 * unit);
        for (const k of [1, 2]) {
          const own: Ctrl[] = [];
          braid(own, n, k, amp, lane * 0.85);
          const { strand } = sample(own);
          for (let i = 0; i < strand.rad.length; i += 1) {
            strand.ty.push(strand.pos[3 * i + 1]);
            strand.ts.push(strand.s[i]);
          }
          extra.push(strand);
        }
        braid(body, n, 0, amp, lane * 0.85);
        break;
      }
      case 'knot':
        knot(body, n, 5 * unit, lane);
        break;
      default:
        body.push({ x: cx, y: cy, z: n.z, r: lane, spin: 0 });
    }
    // Short vertical leads into and out of every node: the line runs straight down the lane between nodes, however
    // far apart, and every swing leaves and rejoins it cleanly. The thread's two free ends have none.
    // A swing (a pass lifted off the page) has none: it is the turn itself.
    const first = body[0];
    const end = body[body.length - 1];
    const lead = !(n.kind === 'pass' && n.z !== 0);
    const i0 = c.length;
    if (lead && index > 0) c.push({ ...first, y: first.y - LEAD, spin: 0 });
    if (n.kind === 'bead') beads.push({ ctrl: c.length });
    c.push(...body);
    if (n.kind === 'coil' && introCtrl < 0) introCtrl = c.length - 1;
    if (lead && index < nodes.length - 1) c.push({ ...end, y: end.y + LEAD, spin: 0 });
    // A form is drawn while the reading line crosses its box (or its leads, where they reach further). The knot is the
    // last thing on the page, so it is finished by the time the reading line reaches a little past its middle, while it
    // is still in full view.
    const boxed = n.h > 0 && n.kind !== 'pass' && n.kind !== 'bead';
    const bottom = n.y + n.h * (n.kind === 'knot' ? 0.55 : 1);
    marks.push({ y0: Math.min(c[i0].y, boxed ? n.y : cy), y1: Math.max(c[c.length - 1].y, boxed ? bottom : cy), i0, i1: c.length - 1 });
  });

  const { strand: main, at } = sample(c);
  let last = -Infinity;
  for (const m of marks) {
    for (const [y, i] of [
      [m.y0, m.i0],
      [m.y1, m.i1],
    ]) {
      last = Math.max(last, y);
      main.ty.push(last);
      main.ts.push(main.s[at[i]]);
    }
  }
  return {
    main,
    strands: extra,
    beads: beads.map(({ ctrl }) => ({ x: c[ctrl].x, y: c[ctrl].y, z: c[ctrl].z, s: main.s[at[ctrl]] })),
    spin,
    intro: introCtrl >= 0 ? main.s[at[introCtrl]] : 0,
  };
}
