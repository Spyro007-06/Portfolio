// Custom illustrations for the six projects — no screenshots exist, so each plate draws the idea the project is
// about, from its verified facts. Deterministic (seeded), so server and client render identical markup.
// Every <g data-depth> drifts with the pointer by its depth when the plate is hovered (see Work.tsx).
import type { ReactElement, ReactNode } from 'react';
import type { ProjectId } from '../content';

const INK = '#101114';
const GRAPHITE = '#22252B';
const GRAPHITE_2 = '#2C2F36';
const IVORY = '#F1EEE7';
const CORAL = '#FF684A';
const CORAL_INK = '#B53A1E';
const PERI = '#A8B8FF';

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Closed Catmull-Rom spline through points, as a cubic Bézier path. */
function closedCurve(pts: [number, number][]) {
  const n = pts.length;
  let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
  for (let i = 0; i < n; i += 1) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${r1(c1[0])} ${r1(c1[1])} ${r1(c2[0])} ${r1(c2[1])} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return `${d}Z`;
}

function Svg({ w, h, children, bg }: { w: number; h: number; bg: string; children: ReactNode }) {
  return (
    <svg className="plate-svg" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <rect width={w} height={h} fill={bg} />
      {children}
    </svg>
  );
}

/* 01 — AI Financial Agent: the balance over a month, the safety margin, and the question asked "today". */
function Finance() {
  const x0 = 70;
  const x1 = 740;
  const dx = (x1 - x0) / 30;
  const y = (v: number) => 590 - v * 3.3;
  const X = (day: number) => x0 + day * dx;
  // [day, change, kind]
  const events: [number, number, string][] = [
    [3, -27, 'Recurring'],
    [8, -6, ''],
    [12, -7, 'Essential'],
    [15, 33, 'Income'],
    [19, -15, 'Upcoming'],
    [23, -8, ''],
    [27, -6, ''],
  ];
  let v = 80;
  let d = `M${X(0)} ${y(v)}`;
  const marks: { x: number; y: number; label: string; up: boolean }[] = [];
  for (const [day, change, label] of events) {
    d += `H${r1(X(day) - 6)}`;
    const nv = v + change;
    d += `C${r1(X(day))} ${r1(y(v))} ${r1(X(day))} ${r1(y(nv))} ${r1(X(day) + 6)} ${r1(y(nv))}`;
    if (label) marks.push({ x: X(day), y: y(nv), label, up: change > 0 });
    v = nv;
  }
  d += `H${X(30)}`;
  const margin = 24;
  // Buying today would carry the dip below the margin by the upcoming payment: the case the agent has to weigh.
  const today = 10;
  const buy = 22;
  const proj = `M${X(today)} ${r1(y(47))} C${X(today + 1)} ${r1(y(47))} ${X(today + 1)} ${r1(y(47 - buy))} ${r1(X(today + 2))} ${r1(y(47 - buy))} H${r1(X(12) - 6)} C${X(12)} ${r1(y(25))} ${X(12)} ${r1(y(18))} ${r1(X(12) + 6)} ${r1(y(18))} H${r1(X(15) - 6)} C${X(15)} ${r1(y(18))} ${X(15)} ${r1(y(51))} ${r1(X(15) + 6)} ${r1(y(51))} H${r1(X(19) - 6)} C${X(19)} ${r1(y(51))} ${X(19)} ${r1(y(36))} ${r1(X(19) + 6)} ${r1(y(36))} H${X(22)}`;

  return (
    <Svg w={800} h={680} bg={IVORY}>
      <g data-depth="0.15">
        {Array.from({ length: 31 }, (_, i) => (
          <line key={i} x1={r1(X(i))} x2={r1(X(i))} y1={200} y2={600} stroke={INK} strokeOpacity={i % 5 === 0 ? 0.14 : 0.06} />
        ))}
        {[1, 10, 20, 30].map((n) => (
          <text key={n} x={r1(X(n))} y={628} className="pt" fontSize="12" fill={INK} fillOpacity="0.5" textAnchor="middle">
            {String(n).padStart(2, '0')}
          </text>
        ))}
      </g>
      <g data-depth="0.35">
        <rect x={x0} y={y(margin)} width={x1 - x0} height={590 - y(margin) + 10} fill={CORAL} fillOpacity="0.16" />
        <line x1={x0} x2={x1} y1={y(margin)} y2={y(margin)} stroke={CORAL_INK} strokeWidth="1.5" strokeDasharray="6 6" />
        <text x={x1} y={y(margin) - 12} className="pt" fontSize="12" letterSpacing="2" fill={CORAL_INK} textAnchor="end">
          SAFETY MARGIN
        </text>
        <path d={d} fill="none" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
        <path d={proj} fill="none" stroke={CORAL_INK} strokeWidth="2" strokeDasharray="2 6" strokeLinecap="round" />
      </g>
      <g data-depth="0.6">
        {marks.map((m) => (
          <g key={m.label}>
            <circle cx={r1(m.x)} cy={r1(m.y)} r="5" fill={m.up ? '#3B4BB8' : INK} />
            <text x={r1(m.x + 10)} y={r1(m.y + (m.up ? -12 : 22))} className="pt" fontSize="12" letterSpacing="1.5" fill={INK} fillOpacity="0.75">
              {m.label.toUpperCase()}
            </text>
          </g>
        ))}
        <line x1={X(today)} x2={X(today)} y1={150} y2={600} stroke={INK} strokeWidth="1.2" />
        <circle cx={X(today)} cy={y(47)} r="9" fill={CORAL} stroke={INK} strokeWidth="2" />
        <text x={X(today) + 14} y={160} className="pt" fontSize="12" letterSpacing="2" fill={INK}>
          TODAY
        </text>
        <text x={x0} y={112} className="ps" fontSize="58" fill={INK}>
          Can I afford this?
        </text>
      </g>
      <g data-depth="0.9" className="pt" fontSize="16" fontWeight="500">
        <rect x={548} y={36} width={88} height={40} rx={20} fill="none" stroke={INK} strokeWidth="1.5" />
        <text x={592} y={61} textAnchor="middle" fill={INK}>
          Buy
        </text>
        <rect x={644} y={36} width={96} height={40} rx={20} fill={INK} />
        <text x={692} y={61} textAnchor="middle" fill={IVORY}>
          Wait
        </text>
      </g>
    </Svg>
  );
}

/* 02 — Voice-enabled RAG: voice → transcript (five languages) → hybrid retrieval → a grounded, cited answer. */
function Voice() {
  const rand = rng(7);
  const bars = Array.from({ length: 44 }, (_, i) => {
    const env = Math.sin((i / 43) * Math.PI) ** 0.8;
    return r1(10 + env * (40 + rand() * 120));
  });
  const cols = [40, 290, 540, 790];
  const stage = ['Voice', 'Transcribe', 'Retrieve', 'Generate'];
  return (
    <Svg w={1050} h={450} bg={GRAPHITE}>
      <defs>
        <linearGradient id="voice-bg" x1="0" x2="1">
          <stop offset="0" stopColor={INK} stopOpacity="0.6" />
          <stop offset="1" stopColor={INK} stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="1050" height="450" fill="url(#voice-bg)" />
      <g data-depth="0.15">
        {cols.slice(1).map((x) => (
          <line key={x} x1={x - 8} x2={x - 8} y1={40} y2={410} stroke={IVORY} strokeOpacity="0.1" />
        ))}
        {stage.map((s, i) => (
          <text key={s} x={cols[i] + 12} y={64} className="pt" fontSize="12" letterSpacing="2.4" fill={IVORY} fillOpacity="0.55">
            {`0${i + 1}  ${s.toUpperCase()}`}
          </text>
        ))}
      </g>
      <g data-depth="0.5">
        {bars.map((h, i) => (
          <rect key={i} x={r1(60 + i * 4.6)} y={r1(235 - h / 2)} width="2.6" height={h} rx="1.3" fill={PERI} />
        ))}
        {[200, 168, 186, 120].map((w, i) => (
          <rect key={i} x={310} y={128 + i * 28} width={w} height={9} rx={4.5} fill={IVORY} fillOpacity={0.78 - i * 0.12} />
        ))}
        <rect x={436} y={210} width={3} height={18} fill={CORAL} />
        {['EN', 'HI', 'TA', 'TE', 'ML'].map((l, i) => (
          <g key={l}>
            <rect x={310 + i * 43} y={276} width={36} height={24} rx={12} fill="none" stroke={IVORY} strokeOpacity="0.4" />
            <text x={328 + i * 43} y={292} className="pt" fontSize="11" letterSpacing="1" textAnchor="middle" fill={IVORY}>
              {l}
            </text>
          </g>
        ))}
        <text x={560} y={112} className="pt" fontSize="11" letterSpacing="2" fill={PERI}>
          VECTOR
        </text>
        <text x={690} y={112} className="pt" fontSize="11" letterSpacing="2" fill={PERI}>
          BM25
        </text>
        <path d="M585 124 C585 160 650 150 655 186 M712 124 C712 160 662 150 657 186" fill="none" stroke={PERI} strokeOpacity="0.7" strokeWidth="1.4" />
        <circle cx={656} cy={196} r={13} fill={GRAPHITE_2} stroke={PERI} strokeWidth="1.4" />
        <text x={656} y={200} className="pt" fontSize="9" textAnchor="middle" fill={IVORY}>
          RRF
        </text>
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect x={560} y={236 + i * 34} width={200} height={24} rx={4} fill={GRAPHITE_2} />
            {i < 2 && <rect x={560} y={236 + i * 34} width={4} height={24} rx={2} fill={CORAL} />}
            <rect x={576} y={246 + i * 34} width={110 - i * 14} height={4} rx={2} fill={IVORY} fillOpacity={i < 2 ? 0.7 : 0.25} />
          </g>
        ))}
      </g>
      <g data-depth="0.75">
        <rect x={806} y={104} width={204} height={226} rx={10} fill={IVORY} fillOpacity="0.05" stroke={IVORY} strokeOpacity="0.16" />
        {[160, 140, 172, 96, 150, 120].map((w, i) => (
          <rect key={i} x={826} y={130 + i * 26} width={w} height={8} rx={4} fill={IVORY} fillOpacity="0.8" />
        ))}
        {[
          [930, 202, '1'],
          [980, 280, '2'],
        ].map(([x, yy, n]) => (
          <g key={n}>
            <rect x={Number(x)} y={Number(yy) - 12} width={18} height={18} rx={3} fill={CORAL} />
            <text x={Number(x) + 9} y={Number(yy) + 1} className="pt" fontSize="11" fontWeight="600" textAnchor="middle" fill={INK}>
              {n}
            </text>
          </g>
        ))}
        <text x={826} y={312} className="pt" fontSize="11" letterSpacing="2" fill={PERI}>
          GROUNDED · CITED
        </text>
      </g>
      <g data-depth="0.3">
        <line x1={52} x2={1000} y1={392} y2={392} stroke={IVORY} strokeOpacity="0.22" />
        {cols.map((x, i) => (
          <g key={x}>
            <circle cx={x + 12} cy={392} r={5} fill={i === 0 ? CORAL : PERI} />
            {i < 3 && <path d={`M${cols[i + 1] - 22} 386 l7 6 -7 6`} fill="none" stroke={IVORY} strokeOpacity="0.5" strokeWidth="1.4" />}
          </g>
        ))}
      </g>
    </Svg>
  );
}

/** A plausible-looking QR pattern (decorative, encodes nothing). */
function qrPath(size: number, cell: number, seed: number) {
  const rand = rng(seed);
  const finder = (x: number, y: number) =>
    (x < 7 && y < 7) || (x >= size - 7 && y < 7) || (x < 7 && y >= size - 7);
  let d = '';
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let on: boolean;
      if (finder(x, y)) {
        const fx = x >= size - 7 ? x - (size - 7) : x;
        const fy = y >= size - 7 ? y - (size - 7) : y;
        on = fx === 0 || fx === 6 || fy === 0 || fy === 6 || (fx >= 2 && fx <= 4 && fy >= 2 && fy <= 4);
      } else if (x === 7 || y === 7 || x === size - 8 || y === size - 8) {
        on = false;
      } else {
        on = rand() > 0.52;
      }
      if (on) d += `M${x * cell} ${y * cell}h${cell}v${cell}h-${cell}z`;
    }
  }
  return d;
}

/* 03 — HH Goa 2026: the profile frame and the Builder ID card the tool generates from one photo. */
function Goa() {
  const ticks = Array.from({ length: 72 }, (_, i) => {
    const a = (i / 72) * Math.PI * 2;
    const r0 = 186;
    const r = i % 6 === 0 ? 200 : 193;
    return `M${r1(250 + Math.cos(a) * r0)} ${r1(290 + Math.sin(a) * r0)}L${r1(250 + Math.cos(a) * r)} ${r1(290 + Math.sin(a) * r)}`;
  }).join('');
  return (
    <Svg w={640} h={800} bg={CORAL}>
      <defs>
        <path id="goa-ring" d="M250 290 m-165 0 a165 165 0 1 1 330 0 a165 165 0 1 1 -330 0" />
        <clipPath id="goa-disc">
          <circle cx="250" cy="290" r="146" />
        </clipPath>
        <clipPath id="goa-photo">
          <rect x="20" y="78" width="98" height="116" rx="8" />
        </clipPath>
      </defs>
      <g data-depth="0.1" stroke={INK} strokeOpacity="0.08">
        {Array.from({ length: 40 }, (_, i) => (
          <line key={i} x1={-200 + i * 26} y1={0} x2={-200 + i * 26 + 400} y2={800} />
        ))}
      </g>
      <g data-depth="0.45">
        <path d={ticks} stroke={INK} strokeOpacity="0.6" strokeWidth="1.5" />
        <circle cx="250" cy="290" r="165" fill="none" stroke={IVORY} strokeWidth="34" />
        <text className="pt" fontSize="15" fontWeight="600" letterSpacing="5" fill={INK} dy="5">
          <textPath href="#goa-ring">HH GOA 2026 · BUILDER · HH GOA 2026 · BUILDER · HH GOA 2026 · BUILDER ·</textPath>
        </text>
        <circle cx="250" cy="290" r="146" fill={INK} />
        <g clipPath="url(#goa-disc)" fill={GRAPHITE_2}>
          <circle cx="250" cy="262" r="50" />
          <ellipse cx="250" cy="420" rx="118" ry="100" />
        </g>
      </g>
      <g data-depth="0.85">
        <g transform="translate(318 392) rotate(-7)">
        <rect width="282" height="372" rx="16" fill={IVORY} />
        <path d="M0 16a16 16 0 0 1 16-16h250a16 16 0 0 1 16 16v42H0z" fill={INK} />
        <text x="20" y="35" className="pt" fontSize="12" fontWeight="600" letterSpacing="3" fill={IVORY}>
          BUILDER ID
        </text>
        <text x="262" y="35" className="pt" fontSize="12" letterSpacing="2" fill={CORAL} textAnchor="end">
          2026
        </text>
        <rect x="20" y="78" width="98" height="116" rx="8" fill={CORAL} fillOpacity="0.3" />
        <g clipPath="url(#goa-photo)" fill={INK} fillOpacity="0.75">
          <circle cx="69" cy="124" r="22" />
          <ellipse cx="69" cy="190" rx="44" ry="34" />
        </g>
        <text x="134" y="104" className="pt" fontSize="21" fontWeight="600" letterSpacing="-0.5" fill={INK}>
          Your name
        </text>
        <text x="134" y="128" className="pt" fontSize="13" fill={INK} fillOpacity="0.6">
          Role
        </text>
        <rect x="134" y="146" width="118" height="28" rx="14" fill="none" stroke={INK} strokeWidth="1.3" />
        <text x="193" y="165" className="pt" fontSize="12" textAnchor="middle" fill={INK}>
          Builder title
        </text>
        {[0, 1, 2].map((i) => (
          <rect key={i} x="20" y={236 + i * 18} width={[96, 120, 70][i]} height="6" rx="3" fill={INK} fillOpacity="0.22" />
        ))}
        <path d={qrPath(25, 4, 11)} transform="translate(162 228)" fill={INK} />
        <text x="20" y="350" className="pt" fontSize="10" letterSpacing="2.5" fill={INK} fillOpacity="0.55">
          HH GOA 2026
        </text>
        </g>
      </g>
      <g data-depth="0.3" className="pt" fontSize="13" fill={INK}>
        {['Upload', 'Customize', 'Preview', 'Share'].map((s, i) => (
          <g key={s} transform={`translate(${34 + i * 74} 70)`}>
            <circle r="4" fill={i === 3 ? IVORY : INK} stroke={INK} strokeWidth="1.5" />
            <text x="0" y="24" textAnchor="middle" fontSize="11" letterSpacing="0.5">
              {s}
            </text>
          </g>
        ))}
        <line x1="40" x2="250" y1="70" y2="70" stroke={INK} strokeOpacity="0.4" strokeDasharray="2 5" />
      </g>
    </Svg>
  );
}

/* 04 — Personalized Music Platform: a record inside the personalisation loop that shapes what it plays. */
function Music() {
  const c = 350;
  const R = 240;
  const node = (deg: number) => [r1(c + Math.cos((deg * Math.PI) / 180) * R), r1(c + Math.sin((deg * Math.PI) / 180) * R)];
  const labels: [number, string, 'start' | 'end', number][] = [
    [-135, 'Preferences', 'end', -14],
    [-45, 'Listening history', 'start', -14],
    [45, 'Understanding', 'start', 26],
    [135, 'Recommendations', 'end', 26],
  ];
  const chevrons = [-90, 0, 90, 180].map((deg) => {
    const [x, y] = node(deg);
    return <path key={deg} d="M-6 -7 L3 0 L-6 7" transform={`translate(${x} ${y}) rotate(${deg + 90})`} fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />;
  });
  return (
    <Svg w={700} h={700} bg={PERI}>
      <defs>
        <linearGradient id="music-sheen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0.3" stopColor={IVORY} stopOpacity="0" />
          <stop offset="0.5" stopColor={IVORY} stopOpacity="0.13" />
          <stop offset="0.7" stopColor={IVORY} stopOpacity="0" />
        </linearGradient>
      </defs>
      <g data-depth="0.25">
        <circle cx={c} cy={c} r={R} fill="none" stroke={INK} strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="2 7" strokeLinecap="round" />
        {chevrons}
        {labels.map(([deg, text, anchor, dy]) => {
          const [x, y] = node(deg);
          return (
            <g key={text}>
              <circle cx={x} cy={y} r="8" fill={INK} />
              <circle cx={x} cy={y} r="3" fill={CORAL} />
              <text x={x + (anchor === 'start' ? 16 : -16)} y={y + dy} textAnchor={anchor} className="pt" fontSize="16" fontWeight="500" letterSpacing="-0.2" fill={INK}>
                {text}
              </text>
            </g>
          );
        })}
      </g>
      <g data-depth="0.55">
        <circle cx={c} cy={c} r="204" fill={INK} />
        {Array.from({ length: 30 }, (_, i) => (
          <circle key={i} cx={c} cy={c} r={84 + i * 4} fill="none" stroke={IVORY} strokeOpacity={i % 7 === 0 ? 0.12 : 0.045} />
        ))}
        <circle cx={c} cy={c} r="204" fill="url(#music-sheen)" />
        <circle cx={c} cy={c} r="70" fill={CORAL} />
        <text x={c} y={c - 8} textAnchor="middle" className="pt" fontSize="16" fontWeight="600" letterSpacing="-0.3" fill={INK}>
          Made for you
        </text>
        <text x={c} y={c + 30} textAnchor="middle" className="pt" fontSize="9.5" letterSpacing="1.6" fill={INK} fillOpacity="0.7">
          PERSONALIZED PICKS
        </text>
        <circle cx={c} cy={c} r="5" fill={PERI} />
      </g>
      <g data-depth="0.9">
        {/* Tonearm pivots from the right edge, clear of the loop's labels and its chevron. */}
        <circle cx="650" cy="250" r="24" fill={GRAPHITE_2} stroke={IVORY} strokeOpacity="0.3" />
        <circle cx="650" cy="250" r="7" fill={IVORY} fillOpacity="0.6" />
        <path d="M650 250 L588 404 L530 424" fill="none" stroke={GRAPHITE_2} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="513" y="413" width="34" height="22" rx="3" transform="rotate(-19 530 424)" fill={GRAPHITE} />
      </g>
    </Svg>
  );
}

/* 05 — Placement Preparation Platform: learning, practice and assessment as three steps of one climb. */
function Placement() {
  const iso = (x: number, y: number, z: number, ox = 400, oy = 270) => [r1(ox + (x - y) * 0.866), r1(oy + (x + y) * 0.5 - z)];
  const slab = (x: number, y: number, z: number, w: number, d: number, h: number) => {
    const p = (a: number, b: number, c: number) => iso(x + a, y + b, z + c).join(' ');
    return {
      top: `M${p(0, 0, h)} L${p(w, 0, h)} L${p(w, d, h)} L${p(0, d, h)}Z`,
      left: `M${p(0, d, h)} L${p(w, d, h)} L${p(w, d, 0)} L${p(0, d, 0)}Z`,
      right: `M${p(w, 0, h)} L${p(w, d, h)} L${p(w, d, 0)} L${p(w, 0, 0)}Z`,
      center: iso(x + w / 2, y + d / 2, z + h),
      matrix: (() => {
        const [ex, ey] = iso(x, y, z + h);
        return `matrix(0.866 0.5 -0.866 0.5 ${ex} ${ey})`;
      })(),
    };
  };
  const steps = [
    { name: 'Learning', at: [-207, 54, 0], top: IVORY, left: '#D6D0C4', right: '#C8C1B3', ink: INK },
    { name: 'Practice', at: [-50, -50, 58], top: PERI, left: '#8D9CE0', right: '#7D8BCC', ink: INK },
    { name: 'Assessment', at: [108, -153, 115], top: CORAL, left: '#E0553A', right: '#C94A31', ink: INK },
  ].map((s) => ({ ...s, g: slab(s.at[0], s.at[1], s.at[2], 136, 136, 22) }));
  return (
    <Svg w={800} h={500} bg="#E7E2D8">
      <defs>
        <radialGradient id="place-shadow">
          <stop offset="0" stopColor={INK} stopOpacity="0.22" />
          <stop offset="1" stopColor={INK} stopOpacity="0" />
        </radialGradient>
      </defs>
      <g data-depth="0.12" stroke={INK} strokeOpacity="0.07">
        {Array.from({ length: 22 }, (_, i) => (
          <line key={`a${i}`} x1={-400 + i * 60} y1={0} x2={-400 + i * 60 + 866} y2={500} />
        ))}
        {Array.from({ length: 22 }, (_, i) => (
          <line key={`b${i}`} x1={1200 - i * 60} y1={0} x2={1200 - i * 60 - 866} y2={500} />
        ))}
      </g>
      {steps.map((s, i) => {
        const [sx, sy] = iso(s.at[0] + 68, s.at[1] + 68, 0);
        return (
          <g key={s.name} data-depth={String(0.35 + i * 0.22)}>
            <ellipse cx={sx} cy={sy + 6} rx="136" ry="56" fill="url(#place-shadow)" opacity={1 - i * 0.25} />
            <path d={s.g.left} fill={s.left} />
            <path d={s.g.right} fill={s.right} />
            <path d={s.g.top} fill={s.top} />
            <g transform={s.g.matrix} fill={s.ink} className="pt">
              <text x="16" y="34" fontSize="11" letterSpacing="2" fillOpacity="0.6">{`0${i + 1}`}</text>
              <text x="16" y="60" fontSize="19" fontWeight="600" letterSpacing="-0.4">
                {s.name}
              </text>
              {i === 0 && [0, 1, 2].map((k) => <rect key={k} x="16" y={92 + k * 14} width={[104, 84, 96][k]} height="5" rx="2.5" fillOpacity="0.3" />)}
              {i === 1 && Array.from({ length: 8 }, (_, k) => <rect key={k} x={16 + (k % 4) * 30} y={80 + Math.floor(k / 4) * 30} width="22" height="22" rx="4" fillOpacity={k < 5 ? 0.75 : 0.2} />)}
              {i === 2 && (
                <>
                  <circle cx="56" cy="100" r="26" fill="none" stroke={INK} strokeOpacity="0.2" strokeWidth="6" />
                  <path d="M56 74 A26 26 0 1 1 31.8 109.5" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
                </>
              )}
            </g>
          </g>
        );
      })}
      <g data-depth="0.95">
        <path
          d={`M${steps[0].g.center.join(' ')} Q${iso(-45, 27, 135).join(' ')} ${steps[1].g.center.join(' ')} Q${iso(104, -72, 194).join(' ')} ${steps[2].g.center.join(' ')}`}
          fill="none"
          stroke={INK}
          strokeWidth="1.8"
          strokeDasharray="1 7"
          strokeLinecap="round"
        />
      </g>
    </Svg>
  );
}

/* 06 — SIH Agri AI: terraced hills in contour, with advisory pinned where it is needed. */
function Agri() {
  const rand = rng(23);
  const hills: [number, number, number][] = [
    [250, 250, 0.9],
    [660, 150, 0.7],
  ];
  const rings: { d: string; fill?: string; strong: boolean }[] = [];
  hills.forEach(([cx, cy, s], h) => {
    const ph = rand() * 6;
    for (let k = 10; k >= 1; k -= 1) {
      const r = k * 30 * s + 14;
      const pts: [number, number][] = Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * Math.PI * 2;
        const wob = 1 + 0.1 * Math.sin(3 * a + ph + k * 0.35) + 0.06 * Math.sin(5 * a - ph * 1.7);
        return [cx + Math.cos(a) * r * wob * 1.35, cy + Math.sin(a) * r * wob * 0.8];
      });
      const fill = h === 0 && k <= 7 ? (k % 2 ? 'rgba(255,104,74,0.1)' : 'rgba(168,184,255,0.08)') : undefined;
      rings.push({ d: closedCurve(pts), fill, strong: k % 3 === 0 });
    }
  });
  const pins: [number, number][] = [
    [212, 214],
    [600, 128],
    [410, 330],
  ];
  return (
    <Svg w={880} h={400} bg="#1C201E">
      <g data-depth="0.2">
        {rings.map((r, i) => (
          <path key={i} d={r.d} fill={r.fill ?? 'none'} stroke={IVORY} strokeOpacity={r.strong ? 0.3 : 0.13} strokeWidth={r.strong ? 1.2 : 1} />
        ))}
      </g>
      <g data-depth="0.45" stroke={IVORY} strokeOpacity="0.45" fill="none">
        <path d="M800 52 v34 M800 52 l-6 12 M800 52 l6 12" strokeWidth="1.4" />
        <text x="800" y="104" textAnchor="middle" className="pt" fontSize="11" fill={IVORY} fillOpacity="0.6" stroke="none" letterSpacing="1">
          N
        </text>
        <path d="M40 360 h120 M40 354 v12 M100 357 v6 M160 354 v12" strokeWidth="1.2" />
      </g>
      <g data-depth="0.7">
        {pins.map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <path d="M0 0 C-12 -16 -14 -24 -14 -30 a14 14 0 0 1 28 0 c0 6 -2 14 -14 30z" fill={CORAL} />
            <circle cx="0" cy="-30" r="5" fill={INK} />
          </g>
        ))}
      </g>
      <g data-depth="0.95">
        <g transform="translate(452 188)">
        <rect width="214" height="96" rx="10" fill={IVORY} />
        <circle cx="26" cy="28" r="7" fill="none" stroke={CORAL_INK} strokeWidth="2" />
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return <line key={i} x1={r1(26 + Math.cos(a) * 10)} y1={r1(28 + Math.sin(a) * 10)} x2={r1(26 + Math.cos(a) * 13)} y2={r1(28 + Math.sin(a) * 13)} stroke={CORAL_INK} strokeWidth="2" strokeLinecap="round" />;
        })}
        <text x="48" y="32" className="pt" fontSize="11" fontWeight="600" letterSpacing="2.4" fill={CORAL_INK}>
          ADVISORY
        </text>
        {[150, 118, 136].map((w, i) => (
          <rect key={i} x="20" y={52 + i * 13} width={w} height="5" rx="2.5" fill={INK} fillOpacity={0.6 - i * 0.15} />
        ))}
        <path d="M-40 142 L0 70" stroke={IVORY} strokeOpacity="0.5" strokeDasharray="2 4" />
        </g>
      </g>
    </Svg>
  );
}

const plates: Record<ProjectId, () => ReactElement> = {
  finance: Finance,
  voice: Voice,
  goa: Goa,
  music: Music,
  placement: Placement,
  agri: Agri,
};

export function Plate({ id }: { id: ProjectId }) {
  const Drawing = plates[id];
  return <Drawing />;
}
