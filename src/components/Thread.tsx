// The thread's markup. `Swing` marks where it leaves the lane at the end of a chapter and swings out across the page.
// `CoilArt` and `KnotArt` are 2D drawings of its two big forms (the hero coil and the contact knot) for screens that never run the live
// thread: phones, portrait tablets, reduced motion, no WebGL. They are orthographic views of the shapes src/stage/path.ts
// builds, split into the far and near halves so each turn reads as passing behind and in front. Computed once at
// import, so server and client render identical markup.

type Pt = [number, number, number];
const r1 = (n: number) => Math.round(n * 10) / 10;

/** Tilt about x so rings are seen from a little above (as in path.ts). */
const tilt = (x: number, y: number, z: number, t: number): Pt => [x, y * Math.cos(t) + z * Math.sin(t), -y * Math.sin(t) + z * Math.cos(t)];

/** The polyline as two paths: the stretches behind (z < 0) and in front. Each new stretch starts at the previous point,
 *  so the two meet without gaps. */
function split(points: Pt[]) {
  const d = { back: '', front: '' };
  let side: 'back' | 'front' | null = null;
  points.forEach(([x, y, z], i) => {
    const now = z >= 0 ? 'front' : 'back';
    if (now !== side) {
      const [sx, sy] = points[Math.max(0, i - 1)];
      d[now] += `M${r1(sx)} ${r1(sy)}`;
      side = now;
    }
    d[now] += `L${r1(x)} ${r1(y)}`;
  });
  return d;
}

const COIL = (() => {
  const [w, h, turns, a] = [400, 600, 5.5, 0.38];
  const [rTop, rBottom] = [0.44 * w, 0.05 * w];
  const H = (h - 2 * rTop * Math.sin(a)) / Math.cos(a);
  const pts: Pt[] = [];
  for (let j = 0; j <= 480; j += 1) {
    const u = j / 480;
    const th = Math.PI / 2 + 2 * Math.PI * turns * u;
    const r = rTop + (rBottom - rTop) * u;
    const [x, y, z] = tilt(r * Math.cos(th), (u - 0.5) * H, r * Math.sin(th), a);
    pts.push([w / 2 + x, h / 2 + y + 10, z]);
  }
  const end = pts[pts.length - 1];
  pts.push([end[0], h + 40, 0]); // on into the page's line
  return { ...split(pts), w, h: h + 40 };
})();

const KNOT = (() => {
  const size = 420;
  const s = size / 6.6;
  const pts: Pt[] = [];
  for (let j = 0; j <= 360; j += 1) {
    const t = (2 * Math.PI * j) / 360;
    const [x, y, z] = tilt(s * (Math.sin(t) + 2 * Math.sin(2 * t)), -s * (Math.cos(t) - 2 * Math.cos(2 * t)), -s * 1.4 * Math.sin(3 * t), 0.42);
    pts.push([size / 2 + x, size / 2 + y, z]);
  }
  return { ...split(pts), w: size, h: size };
})();

function Art({ form, id, className }: { form: typeof COIL; id: string; className: string }) {
  return (
    <svg className={`thread-art ${className}`} viewBox={`0 0 ${form.w} ${form.h}`} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2={form.h} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#F1EEE7" />
          <stop offset="0.7" stopColor="#CFCBC2" />
          <stop offset="1" stopColor="#FF684A" />
        </linearGradient>
      </defs>
      <path className="thread-art__back" d={form.back} pathLength={1} />
      <path className="thread-art__front" d={form.front} stroke={`url(#${id})`} pathLength={1} />
    </svg>
  );
}

export const CoilArt = ({ className }: { className: string }) => <Art form={COIL} id="coil-ink" className={className} />;
export const KnotArt = ({ className }: { className: string }) => <Art form={KNOT} id="knot-ink" className={className} />;

/** The end of a chapter: the thread leaves the lane at the foot of the chapter's content, swings out across the gap to
 *  the next one (to `left`, `z` px toward the viewer) and comes back to the lane at the next chapter's head. */
export const Swing = ({ left, z }: { left: string; z: number }) => (
  <>
    <span className="node node--end" data-thread="pass" aria-hidden="true" />
    <span className="node node--swoop" data-thread="pass" data-z={z} style={{ left }} aria-hidden="true" />
  </>
);
