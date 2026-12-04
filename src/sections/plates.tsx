// Custom illustrations for the six projects — no screenshots exist, so each plate draws the idea the project is
// about, from its verified facts. Deterministic (seeded), so server and client render identical markup.
// Every <g data-depth> drifts with the pointer by its depth when the plate is hovered, and every [data-anim] element
// takes part in that plate's own entrance (both in Work.tsx). Without script, or with reduced motion, each plate is
// complete exactly as drawn here.
import type { ReactElement, ReactNode } from 'react';
import type { ProjectId } from '../content';

const INK = '#101114';
const GRAPHITE = '#22252B';
const GRAPHITE_2 = '#2C2F36';
const IVORY = '#F1EEE7';
const CORAL = '#FF684A';
const CORAL_INK = '#B53A1E';
const PERI = '#A8B8FF';
const PERI_INK = '#3B4BB8';

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r1 = (n: number) => Math.round(n * 10) / 10;
const rad = (deg: number) => (deg * Math.PI) / 180;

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

/** A box in cabinet projection: front face, top and right side, `depth` units deep and set back by `back` units. */
function cabinet(x: number, top: number, bottom: number, w: number, depth: number, back: number, [dx, dy]: [number, number]) {
  const X = r1(x + back * dx);
  const T = r1(top + back * dy);
  const B = r1(bottom + back * dy);
  const ex = r1(depth * dx);
  const ey = r1(depth * dy);
  return {
    front: `M${X} ${T}H${r1(X + w)}V${B}H${X}Z`,
    top: `M${X} ${T}l${ex} ${ey}h${r1(w)}l${-ex} ${-ey}Z`,
    side: `M${r1(X + w)} ${T}l${ex} ${ey}V${r1(B + ey)}l${-ex} ${-ey}Z`,
  };
}

function Svg({ w, h, children, bg }: { w: number; h: number; bg: string; children: ReactNode }) {
  return (
    <svg className="plate-svg" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <rect width={w} height={h} fill={bg} />
      {children}
    </svg>
  );
}

/* 01 — AI Financial Agent: the month as a row of day columns standing in the safety margin, and in front of it the
   same month if you buy today — three days of which sink below the margin. That dip is the agent's answer. */
function Finance() {
  const x0 = 70;
  const step = 20.2;
  const cw = 12;
  const base = 576;
  const s = 3.2;
  const dir: [number, number] = [8, -6];
  const events: [number, number, string][] = [
    [3, -27, 'Recurring'],
    [8, -6, ''],
    [12, -7, 'Essential'],
    [15, 33, 'Income'],
    [19, -15, 'Upcoming'],
    [23, -8, ''],
    [27, -6, ''],
  ];
  const balance: number[] = [];
  for (let d = 0, v = 80, e = 0; d <= 30; d += 1) {
    while (e < events.length && events[e][0] <= d) v += events[e++][1];
    balance.push(v);
  }
  const margin = 24;
  const today = 10;
  const buy = 22;
  const horizon = 22;
  const back = 1.5;
  const X = (d: number) => x0 + d * step;
  const Y = (v: number) => base - v * s;
  const zoneX = x0 - 12;
  const zoneW = X(30) + cw + 12 - zoneX;
  const zone = cabinet(zoneX, Y(margin), base, zoneW, 2.8, 0, dir);
  const shade = (d: number): [string, string, string] =>
    d === today ? [CORAL, '#FFA08A', CORAL_INK] : d === 15 ? [PERI_INK, '#7887E0', '#232E86'] : [GRAPHITE_2, '#5D616B', '#16181C'];
  const todayX = X(today) + cw / 2 + back * dir[0];

  return (
    <Svg w={800} h={680} bg={IVORY}>
      <g data-depth="0.3">
        <path d={zone.top} fill={CORAL} fillOpacity="0.2" />
        <path d={zone.side} fill={CORAL} fillOpacity="0.14" />
        {balance.map((v, d) => {
          const c = cabinet(X(d), Y(v), base, cw, 1, back, dir);
          const [front, top, side] = shade(d);
          return (
            <g key={d} data-anim="col">
              <path d={c.side} fill={side} />
              <path d={c.top} fill={top} />
              <path d={c.front} fill={front} />
            </g>
          );
        })}
      </g>
      <g data-depth="0.55">
        {balance.slice(today, horizon + 1).map((v, i) => {
          const d = today + i;
          const after = v - buy;
          const under = after < margin;
          const c = cabinet(X(d), Y(after), base, cw, 1, 0, dir);
          return (
            <g key={d} data-anim="col">
              <path d={c.side} fill={under ? CORAL_INK : '#E9C9BD'} />
              <path d={c.top} fill={under ? '#FFA08A' : '#F6E4DC'} />
              <path d={c.front} fill={under ? CORAL : IVORY} stroke={CORAL_INK} strokeWidth="1.2" />
            </g>
          );
        })}
        <path d={zone.front} fill={CORAL} fillOpacity="0.1" />
        <line x1={zoneX} x2={zoneX + zoneW} y1={Y(margin)} y2={Y(margin)} stroke={CORAL_INK} strokeWidth="1.5" strokeDasharray="6 6" />
        <text x={zoneX + zoneW} y={Y(margin) - 30} className="pt" fontSize="12" letterSpacing="2" fill={CORAL_INK} textAnchor="end">
          SAFETY MARGIN
        </text>
        <line x1={zoneX} x2={zoneX + zoneW} y1={base} y2={base} stroke={INK} strokeOpacity="0.5" />
        {events
          .filter((e) => e[2])
          .map(([d, change, label], i) => (
            <g key={label} className="pt" fontSize="11" letterSpacing="1.4" fill={change > 0 ? PERI_INK : INK} fillOpacity={change > 0 ? 1 : 0.72}>
              <line x1={X(d) + cw / 2} x2={X(d) + cw / 2} y1={base + 6} y2={base + 14 + (i % 2) * 18} stroke="currentColor" strokeOpacity="0.4" />
              <text x={X(d) + cw / 2} y={base + 28 + (i % 2) * 18} textAnchor="middle">
                {label.toUpperCase()}
              </text>
            </g>
          ))}
        <g className="pt" fontSize="11" letterSpacing="1.6" fill={INK}>
          <rect x={x0} y={637} width="12" height="12" fill={GRAPHITE_2} />
          <text x={x0 + 20} y={647} fillOpacity="0.75">
            IF YOU WAIT
          </text>
          <rect x={x0 + 140} y={637} width="12" height="12" fill={IVORY} stroke={CORAL_INK} strokeWidth="1.2" />
          <text x={x0 + 160} y={647} fill={CORAL_INK}>
            IF YOU BUY TODAY
          </text>
        </g>
      </g>
      <g data-depth="0.75">
        <line x1={todayX} x2={todayX} y1={150} y2={Y(balance[today]) + back * dir[1] - 10} stroke={INK} strokeWidth="1.2" />
        <circle cx={todayX} cy={150} r="4" fill={INK} />
        <text x={todayX + 12} y={155} className="pt" fontSize="12" letterSpacing="2" fill={INK}>
          TODAY
        </text>
        <text x={x0} y={106} className="ps" fontSize="56" fill={INK}>
          Can I afford this?
        </text>
      </g>
      <g data-depth="0.95" className="pt" fontSize="16" fontWeight="500">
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

/* 02 — Voice-enabled RAG: a spoken question spreading from the microphone, its transcript (five languages), hybrid
   retrieval from two indexes fused and reranked, a relevance gate, and a grounded answer with checked citations. */
function Voice() {
  const rand = rng(7);
  const bars = Array.from({ length: 40 }, (_, i) => {
    const env = Math.sin((i / 39) * Math.PI) ** 0.8;
    return r1(8 + env * (36 + rand() * 116));
  });
  const cols = [40, 290, 540, 790];
  const stage = ['Voice', 'Transcribe', 'Retrieve', 'Generate'];
  const mic = [70, 235];
  const arcs = [30, 56, 82, 108, 134, 160, 186];
  const arc = (r: number) => {
    const a = rad(40);
    return `M${r1(mic[0] + r * Math.cos(-a))} ${r1(mic[1] + r * Math.sin(-a))}A${r} ${r} 0 0 1 ${r1(mic[0] + r * Math.cos(a))} ${r1(mic[1] + r * Math.sin(a))}`;
  };
  const dir: [number, number] = [9, -7];
  const indexes = [
    { x: 556, name: 'VECTOR', sub: 'Qdrant' },
    { x: 676, name: 'BM25', sub: 'Keyword' },
  ];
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
        {arcs.map((r, i) => (
          <path key={r} data-anim="ring" d={arc(r)} fill="none" stroke={PERI} strokeOpacity={r1(0.42 - i * 0.05)} strokeWidth="1.2" />
        ))}
      </g>
      <g data-depth="0.5">
        <rect x={mic[0] - 7} y={mic[1] - 15} width="14" height="30" rx="7" fill={INK} stroke={IVORY} strokeOpacity="0.7" strokeWidth="1.4" />
        <g data-anim="bars">
          {bars.map((h, i) => (
            <rect key={i} x={r1(90 + i * 4.4)} y={r1(235 - h / 2)} width="2.6" height={h} rx="1.3" fill={PERI} />
          ))}
        </g>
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
        {indexes.map(({ x, name, sub }) => {
          const c = cabinet(x, 98, 116, 92, 2, 0, dir);
          return (
            <g key={name} data-anim="slab">
              <path d={c.side} fill="#1A1C21" />
              <path d={c.top} fill="#3A3E47" />
              <path d={c.front} fill={GRAPHITE_2} stroke={PERI} strokeOpacity="0.5" />
              {Array.from({ length: 6 }, (_, k) => (
                <circle key={k} cx={r1(x + 14 + k * 13 + 9)} cy={r1(98 - 7)} r="1.6" fill={PERI} fillOpacity={name === 'VECTOR' ? 0.8 : 0} />
              ))}
              {name === 'BM25' && [0, 1, 2].map((k) => <rect key={k} x={x + 22 + k * 22} y={89} width="16" height="3" rx="1.5" fill={PERI} fillOpacity="0.8" />)}
              <text x={x + 8} y={111} className="pt" fontSize="10.5" letterSpacing="1.6" fill={IVORY}>
                {name}
              </text>
              <text x={x} y={134} className="pt" fontSize="10" fill={IVORY} fillOpacity="0.5">
                {sub}
              </text>
            </g>
          );
        })}
        <path d="M602 140 C602 170 650 166 656 188 M722 140 C722 170 664 166 660 188" fill="none" stroke={PERI} strokeOpacity="0.7" strokeWidth="1.4" />
        <circle cx={658} cy={200} r={13} fill={GRAPHITE_2} stroke={PERI} strokeWidth="1.4" />
        <text x={658} y={204} className="pt" fontSize="9" textAnchor="middle" fill={IVORY}>
          RRF
        </text>
        <text x={560} y={240} className="pt" fontSize="10" letterSpacing="1.8" fill={PERI}>
          CROSS-ENCODER RERANK
        </text>
        {[0, 1, 2, 3].map((i) => (
          <g key={i} data-anim="row">
            <rect x={560} y={252 + i * 30} width={200} height={22} rx={4} fill={GRAPHITE_2} />
            {i < 2 && <rect x={560} y={252 + i * 30} width={4} height={22} rx={2} fill={CORAL} />}
            <rect x={576} y={261 + i * 30} width={110 - i * 14} height={4} rx={2} fill={IVORY} fillOpacity={i < 2 ? 0.7 : 0.25} />
          </g>
        ))}
      </g>
      <g data-depth="0.75">
        <g transform="translate(782 216)">
          <rect x="-10" y="-10" width="20" height="20" transform="rotate(45)" fill={GRAPHITE} stroke={PERI} strokeWidth="1.4" />
          <path d="M-4.5 0.5 L-1.2 3.8 L4.6 -3" fill="none" stroke={CORAL} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <text x="0" y="40" transform="rotate(-90 0 40)" className="pt" fontSize="9" letterSpacing="1.8" fill={PERI} fillOpacity="0.85" textAnchor="end">
            RELEVANCE
          </text>
        </g>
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
        <text x={826} y={314} className="pt" fontSize="10" letterSpacing="1.8" fill={PERI}>
          CITATIONS CHECKED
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
      if (on) d += `M${r1(x * cell)} ${r1(y * cell)}h${cell}v${cell}h-${cell}z`;
    }
  }
  return d;
}

/* 03 — HH Goa 2026, in the event's own identity (Goa green, yellow, pink and cream, hard print-offset shadows): three
   of the six illustrated Builder ID templates fanned out, the PFP frame, and the four steps of the tool. */
const GOA = { green: '#0A4D2D', dark: '#06321D', deep: '#031C10', yellow: '#F7D117', yellowLight: '#FFF094', pink: '#E91E63', cream: '#FDFAF1', cream2: '#F3EEDB' };
const GOA_TEMPLATES = ['Fontainhas', 'Chapora', 'Aguada', 'Dona Paula', 'Reis Magos', 'Palolem'];

function GoaArtwork({ name }: { name: string }) {
  const G = GOA;
  if (name === 'Aguada')
    return (
      <>
        <rect width="190" height="190" fill={G.deep} />
        <path d="M95 64 L190 30 V96 Z" fill={G.yellow} fillOpacity="0.28" />
        <path d="M95 64 L0 40 V92 Z" fill={G.yellow} fillOpacity="0.16" />
        <path d="M84 150 L88 72 H102 L106 150 Z" fill={G.cream} />
        {[92, 112, 132].map((y) => (
          <rect key={y} x={y === 92 ? 87 : y === 112 ? 86 : 85} y={y} width={y === 92 ? 16 : y === 112 ? 18 : 20} height="7" fill={G.pink} />
        ))}
        <rect x="88" y="56" width="14" height="16" fill={G.yellow} />
        <path d="M85 56 L95 46 L105 56 Z" fill={G.cream} />
        <path d="M0 150 H190 V190 H0 Z" fill={G.green} />
        {[160, 172, 182].map((y) => (
          <path key={y} d={`M0 ${y} q12 -5 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0`} fill="none" stroke={G.cream} strokeOpacity="0.35" strokeWidth="1.4" />
        ))}
      </>
    );
  if (name === 'Palolem')
    return (
      <>
        <rect width="190" height="190" fill={G.yellowLight} />
        <circle cx="132" cy="70" r="30" fill={G.pink} />
        <path d="M0 128 H190 V190 H0 Z" fill={G.green} />
        <path d="M0 150 Q95 136 190 152 V190 H0 Z" fill={G.yellow} />
        <path d="M58 160 Q52 110 70 70" fill="none" stroke={G.dark} strokeWidth="5" strokeLinecap="round" />
        {[-150, -110, -60, -20, 20].map((a) => (
          <path key={a} d={`M70 70 q${r1(Math.cos(rad(a)) * 22)} ${r1(Math.sin(rad(a)) * 22 - 8)} ${r1(Math.cos(rad(a)) * 40)} ${r1(Math.sin(rad(a)) * 40 + 6)}`} fill="none" stroke={G.green} strokeWidth="6" strokeLinecap="round" />
        ))}
      </>
    );
  // Fontainhas: a street of Portuguese-era facades.
  const houses = [
    { x: 0, w: 44, h: 96, c: G.yellow },
    { x: 44, w: 38, h: 112, c: G.pink },
    { x: 82, w: 50, h: 88, c: G.cream2 },
    { x: 132, w: 30, h: 104, c: G.green },
    { x: 162, w: 28, h: 92, c: G.yellow },
  ];
  return (
    <>
      <rect width="190" height="190" fill={G.yellowLight} />
      {houses.map((h) => (
        <g key={h.x}>
          <path d={`M${h.x} 160 V${160 - h.h + 14} L${h.x + h.w / 2} ${160 - h.h} L${h.x + h.w} ${160 - h.h + 14} V160 Z`} fill={h.c} stroke={G.dark} strokeWidth="1.2" />
          {[0, 1].map((k) => (
            <rect key={k} x={h.x + h.w / 2 - 5} y={160 - h.h + 26 + k * 26} width="10" height="14" rx="5" fill={h.c === G.green ? G.cream : G.dark} fillOpacity="0.85" />
          ))}
        </g>
      ))}
      <rect y="160" width="190" height="30" fill={G.dark} />
      <path d="M0 175 H190" stroke={G.yellow} strokeWidth="2" strokeDasharray="10 8" />
    </>
  );
}

function GoaCard({ name, index, qr }: { name: string; index: string; qr: number }) {
  const G = GOA;
  return (
    <>
      <rect x="10" y="10" width="210" height="333" rx="10" fill={G.deep} />
      <rect width="210" height="333" rx="10" fill={G.cream} stroke={G.deep} strokeWidth="2" />
      <svg x="10" y="10" width="190" height="190" viewBox="0 0 190 190">
        <GoaArtwork name={name} />
      </svg>
      <rect x="10" y="10" width="190" height="190" rx="4" fill="none" stroke={G.deep} strokeWidth="1.5" />
      <text x="10" y="220" className="pt" fontSize="10" fontWeight="600" letterSpacing="1.6" fill={G.pink}>
        {index}
      </text>
      <text x="30" y="220" className="pt" fontSize="10" fontWeight="600" letterSpacing="1.6" fill={G.green}>
        {name.toUpperCase()}
      </text>
      <rect x="10" y="232" width="55" height="63" rx="8" fill={G.yellow} stroke={G.deep} strokeWidth="1.2" />
      <circle cx="37.5" cy="256" r="11" fill={G.green} />
      <path d="M17 295 Q37.5 266 58 295 Z" fill={G.green} />
      <rect x="74" y="238" width="74" height="9" rx="2" fill={G.green} />
      <rect x="74" y="253" width="50" height="6" rx="2" fill={G.green} fillOpacity="0.45" />
      <rect x="74" y="268" width="58" height="18" rx="9" fill="none" stroke={G.pink} strokeWidth="1.4" />
      <rect x="83" y="275.5" width="40" height="3" rx="1.5" fill={G.pink} />
      <path d={qrPath(21, 2.6, qr)} transform="translate(150 279)" fill={G.deep} />
      <text x="10" y="322" className="pt" fontSize="8.5" letterSpacing="2" fill={G.green} fillOpacity="0.7">
        HH GOA 2026 · BUILDER ID
      </text>
    </>
  );
}

function Goa() {
  const G = GOA;
  // [template, translate, fan angle] — rotations are about each card's bottom centre.
  const cards: [number, [number, number], number][] = [
    [5, [128, 300], -13],
    [2, [222, 258], -2],
    [0, [330, 296], 10],
  ];
  return (
    <Svg w={640} h={800} bg={G.green}>
      <defs>
        <path id="goa-ring" d="M150 640 m-84 0 a84 84 0 1 1 168 0 a84 84 0 1 1 -168 0" />
        <clipPath id="goa-pfp">
          <circle cx="150" cy="640" r="70" />
        </clipPath>
        <pattern id="goa-dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="8" cy="8" r="1.6" fill={G.dark} />
        </pattern>
      </defs>
      <g data-depth="0.1">
        <rect width="640" height="800" fill="url(#goa-dots)" />
      </g>
      <g data-depth="0.3">
        <text x="32" y="128" className="pt" fontSize="112" fontWeight="700" letterSpacing="-6" fill={G.cream}>
          HH GOA
        </text>
        <rect x="36" y="150" width="104" height="26" fill={G.yellow} />
        <text x="44" y="169" className="pt" fontSize="15" fontWeight="700" letterSpacing="2" fill={G.deep}>
          2026
        </text>
        <text x="152" y="169" className="pt" fontSize="12" fontWeight="600" letterSpacing="2.6" fill={G.cream}>
          BUILDER ID · PFP FRAME
        </text>
        <g className="pt" fontSize="10" letterSpacing="1.6" textAnchor="end">
          {GOA_TEMPLATES.map((t, i) => (
            <text key={t} x="606" y={50 + i * 17} fill={G.cream} fillOpacity={[0, 2, 5].includes(i) ? 0.95 : 0.5}>
              <tspan fill={G.yellow}>{`0${i + 1} `}</tspan>
              {t.toUpperCase()}
            </text>
          ))}
        </g>
      </g>
      <g data-depth="0.6">
        {cards.map(([t, [x, y], angle]) => (
          <g key={t} transform={`translate(${x} ${y}) rotate(${angle} 105 333)`}>
            <g data-anim="fan" data-angle={angle}>
              <GoaCard name={GOA_TEMPLATES[t]} index={`0${t + 1}`} qr={11 + t} />
            </g>
          </g>
        ))}
      </g>
      <g data-depth="0.9">
        <g data-anim="pfp">
          <circle cx="158" cy="648" r="96" fill={G.deep} />
          <circle cx="150" cy="640" r="96" fill={G.yellow} stroke={G.deep} strokeWidth="2" />
          <text className="pt" fontSize="13" fontWeight="700" letterSpacing="4.2" fill={G.green} dy="4.5">
            <textPath href="#goa-ring">HH GOA 2026 · BUILDER · HH GOA 2026 · BUILDER ·</textPath>
          </text>
          <circle cx="150" cy="640" r="70" fill={G.pink} stroke={G.deep} strokeWidth="2" />
          <g clipPath="url(#goa-pfp)" fill={G.deep}>
            <circle cx="150" cy="624" r="25" />
            <ellipse cx="150" cy="702" rx="54" ry="44" />
          </g>
        </g>
      </g>
      <g data-depth="0.25" className="pt" fill={G.cream}>
        <line x1="300" x2="582" y1="752" y2="752" stroke={G.cream} strokeOpacity="0.4" strokeDasharray="2 5" />
        {['Upload', 'Customize', 'Preview', 'Share'].map((s, i) => (
          <g key={s} transform={`translate(${300 + i * 94} 752)`}>
            <circle r="4.5" fill={i === 3 ? G.yellow : G.green} stroke={G.cream} strokeWidth="1.5" />
            <text x="0" y="24" textAnchor="middle" fontSize="11" letterSpacing="1">
              {s.toUpperCase()}
            </text>
          </g>
        ))}
      </g>
    </Svg>
  );
}

/* 04 — Personalized Music Platform: a record on its platter with the music standing up behind it, inside the
   personalisation loop that keeps it playing what you like. The loop passes behind the platter and in front of it. */
function Music() {
  const cx = 350;
  const cy = 404;
  const k = 0.38; // how much a circle on the platter is foreshortened
  const platter = 214;
  const record = 194;
  const orbit = 318;
  const P = (r: number, deg: number) => [r1(cx + Math.cos(rad(deg)) * r), r1(cy + Math.sin(rad(deg)) * r * k)] as const;
  const ring = (r: number, from: number, to: number) => {
    const [x0, y0] = P(r, from);
    const [x1, y1] = P(r, to);
    return `M${x0} ${y0}A${r} ${r1(r * k)} 0 0 1 ${x1} ${y1}`;
  };
  const rand = rng(31);
  const crown = Array.from({ length: 46 }, (_, i) => {
    const deg = 186 + (i / 45) * 168;
    const env = Math.sin((i / 45) * Math.PI) ** 0.6;
    const [x, y] = P(platter - 4, deg);
    return { x, y, h: r1(14 + env * (30 + rand() * 78)) };
  });
  const nodes: [number, string, number][] = [
    [225, 'Preferences', -20],
    [315, 'Listening history', -20],
    [45, 'Understanding', 32],
    [135, 'Recommendations', 32],
  ];
  const t = 20;
  return (
    <Svg w={700} h={700} bg={PERI}>
      <defs>
        <linearGradient id="music-sheen" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0.2" stopColor={IVORY} stopOpacity="0" />
          <stop offset="0.42" stopColor={IVORY} stopOpacity="0.14" />
          <stop offset="0.5" stopColor={IVORY} stopOpacity="0" />
          <stop offset="0.62" stopColor={IVORY} stopOpacity="0.1" />
          <stop offset="0.8" stopColor={IVORY} stopOpacity="0" />
        </linearGradient>
        <radialGradient id="music-shadow">
          <stop offset="0.6" stopColor={INK} stopOpacity="0.3" />
          <stop offset="1" stopColor={INK} stopOpacity="0" />
        </radialGradient>
      </defs>
      <g data-depth="0.2">
        <path data-anim="orbit" d={ring(orbit, 180, 360)} fill="none" stroke={INK} strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="2 7" strokeLinecap="round" />
        {nodes.slice(0, 2).map(([deg, label, dy]) => {
          const [x, y] = P(orbit, deg);
          return (
            <g key={label}>
              <circle cx={x} cy={y} r="8" fill={INK} />
              <circle cx={x} cy={y} r="3" fill={CORAL} />
              <text x={x} y={y + dy} textAnchor="middle" className="pt" fontSize="16" fontWeight="500" letterSpacing="-0.2" fill={INK}>
                {label}
              </text>
            </g>
          );
        })}
      </g>
      <g data-depth="0.45">
        <ellipse cx={cx} cy={cy + t + 14} rx={platter + 30} ry={r1((platter + 30) * k)} fill="url(#music-shadow)" />
        <g data-anim="crown">
          {crown.map((b, i) => (
            <line key={i} x1={b.x} x2={b.x} y1={b.y} y2={r1(b.y - b.h)} stroke={CORAL} strokeWidth="3.4" strokeLinecap="round" />
          ))}
        </g>
        <path
          d={`M${cx - platter} ${cy}v${t}A${platter} ${r1(platter * k)} 0 0 0 ${cx + platter} ${cy + t}v${-t}A${platter} ${r1(platter * k)} 0 0 1 ${cx - platter} ${cy}Z`}
          fill={GRAPHITE}
        />
        <ellipse cx={cx} cy={cy} rx={platter} ry={r1(platter * k)} fill={GRAPHITE_2} />
        <ellipse cx={cx} cy={cy} rx={record} ry={r1(record * k)} fill={INK} />
        {Array.from({ length: 28 }, (_, i) => {
          const r = 74 + i * 4.2;
          return <ellipse key={i} cx={cx} cy={cy} rx={r1(r)} ry={r1(r * k)} fill="none" stroke={IVORY} strokeOpacity={i % 7 === 0 ? 0.14 : 0.05} />;
        })}
        <ellipse cx={cx} cy={cy} rx={record} ry={r1(record * k)} fill="url(#music-sheen)" />
        <ellipse cx={cx} cy={cy} rx="64" ry={r1(64 * k)} fill={CORAL} />
        <text transform={`translate(${cx} ${cy}) scale(1 ${k})`} y="9" textAnchor="middle" className="pt" fontSize="27" fontWeight="600" letterSpacing="-0.5" fill={INK}>
          Made for you
        </text>
        <ellipse cx={cx} cy={cy} rx="5" ry="2.4" fill={IVORY} />
      </g>
      <g data-depth="0.7">
        <path data-anim="orbit" d={ring(orbit, 0, 180)} fill="none" stroke={INK} strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="2 7" strokeLinecap="round" />
        {[0, 90, 180, 270].map((deg) => {
          const [x, y] = P(orbit, deg);
          const tangent = (Math.atan2(Math.cos(rad(deg)) * k, -Math.sin(rad(deg))) * 180) / Math.PI;
          return <path key={deg} d="M-6 -7 L3 0 L-6 7" transform={`translate(${x} ${y}) rotate(${r1(tangent)})`} fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />;
        })}
        {nodes.slice(2).map(([deg, label, dy]) => {
          const [x, y] = P(orbit, deg);
          return (
            <g key={label}>
              <circle cx={x} cy={y} r="8" fill={INK} />
              <circle cx={x} cy={y} r="3" fill={CORAL} />
              <text x={x} y={y + dy} textAnchor="middle" className="pt" fontSize="16" fontWeight="500" letterSpacing="-0.2" fill={INK}>
                {label}
              </text>
            </g>
          );
        })}
      </g>
      <g data-depth="0.9">
        {/* Tonearm: a post right of the platter, the arm reaching in over the grooves. */}
        <ellipse cx="612" cy="396" rx="22" ry="8.4" fill={INK} />
        <path d="M600 362 V394 A12 4.6 0 0 0 624 394 V362 Z" fill={GRAPHITE} />
        <ellipse cx="612" cy="362" rx="12" ry="4.6" fill={GRAPHITE_2} stroke={IVORY} strokeOpacity="0.3" />
        <path d="M612 360 L540 398 L494 412" fill="none" stroke={IVORY} strokeOpacity="0.85" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M480 404 L506 411 L501 426 L476 419 Z" fill={IVORY} />
        <line x1="484" x2="484" y1="421" y2="430" stroke={IVORY} strokeWidth="2" />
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
      // The climb leaves each step from the middle of its right-hand face, clear of the labels on top.
      exit: iso(x + w, y + d / 2, z + h / 2),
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
  const hop = (a: number[], b: number[]) => `Q${r1((a[0] + b[0]) / 2 + 30)} ${r1(Math.min(a[1], b[1]) - 70)} ${b.join(' ')}`;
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
            <g data-anim="rise">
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
          </g>
        );
      })}
      <g data-depth="0.95">
        <path
          data-anim="climb"
          d={`M${steps[0].g.exit.join(' ')} ${hop(steps[0].g.exit, steps[1].g.exit)} ${hop(steps[1].g.exit, steps[2].g.exit)}`}
          fill="none"
          stroke={INK}
          strokeWidth="1.8"
          strokeDasharray="1 7"
          strokeLinecap="round"
        />
        {steps.map((s) => (
          <circle key={s.name} cx={s.g.exit[0]} cy={s.g.exit[1]} r="3.5" fill={INK} />
        ))}
      </g>
    </Svg>
  );
}

/* 06 — SIH Agri AI: terraced hills built up contour by contour over a field grid, with advisory pinned where it is
   needed. A map you can stand things on, rather than a flat chart. */
function Agri() {
  const rand = rng(23);
  const squash = 0.5;
  const hills: { cx: number; cy: number; s: number; n: number }[] = [
    { cx: 650, cy: 176, s: 0.74, n: 8 },
    { cx: 262, cy: 262, s: 1, n: 9 },
  ];
  const low = [0x22, 0x29, 0x24];
  const high = [0x3d, 0x4f, 0x3c];
  const terraces = hills.map(({ cx, cy, s, n }, h) => {
    const ph = rand() * 6;
    return Array.from({ length: n }, (_, j) => {
      const k = n - j; // outermost first, so higher terraces stack on top
      const r = k * 27 * s + 12;
      const lift = j * 7.5;
      const pts: [number, number][] = Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * Math.PI * 2;
        const wob = 1 + 0.1 * Math.sin(3 * a + ph + k * 0.35) + 0.06 * Math.sin(5 * a - ph * 1.7);
        return [cx + Math.cos(a) * r * wob * 1.3, cy + Math.sin(a) * r * wob * squash - lift];
      });
      const t = j / (n - 1);
      const c = low.map((l, i) => Math.round(l + (high[i] - l) * t));
      return { key: `${h}-${k}`, d: closedCurve(pts), fill: `rgb(${c.join(',')})`, strong: k % 3 === 0, top: [cx, cy - lift] as const };
    });
  });
  const peak = (h: number) => terraces[h][terraces[h].length - 1].top;
  const pins: [number, number][] = [
    [peak(1)[0] - 8, peak(1)[1] + 2],
    [peak(0)[0] + 4, peak(0)[1] + 2],
    [748, 344],
  ];
  const fields: string[] = [
    'M610 318 L716 312 L736 352 L622 360 Z',
    'M716 312 L812 306 L840 344 L736 352 Z',
    'M622 360 L736 352 L758 392 L634 400 Z',
  ];
  return (
    <Svg w={880} h={400} bg="#1C201E">
      <g data-depth="0.1" stroke={IVORY} strokeOpacity="0.07">
        {Array.from({ length: 12 }, (_, i) => (
          <line key={`h${i}`} x1="0" x2="880" y1={r1(120 + i * i * 2.4)} y2={r1(120 + i * i * 2.4)} />
        ))}
        {Array.from({ length: 23 }, (_, i) => (
          <line key={`v${i}`} x1={r1(440 + (i - 11) * 30)} y1="120" x2={r1(440 + (i - 11) * 110)} y2="400" />
        ))}
      </g>
      <g data-depth="0.3">
        {fields.map((d, i) => (
          <path key={d} d={d} fill={i === 1 ? 'rgba(255,104,74,0.16)' : 'rgba(183,217,160,0.12)'} stroke={IVORY} strokeOpacity="0.25" />
        ))}
        {terraces.map((hill) =>
          hill.map((r) => <path key={r.key} data-anim="contour" d={r.d} fill={r.fill} stroke={IVORY} strokeOpacity={r.strong ? 0.34 : 0.16} strokeWidth={r.strong ? 1.2 : 1} />),
        )}
      </g>
      <g data-depth="0.45" stroke={IVORY} strokeOpacity="0.45" fill="none">
        <path d="M820 40 v34 M820 40 l-6 12 M820 40 l6 12" strokeWidth="1.4" />
        <text x="820" y="92" textAnchor="middle" className="pt" fontSize="11" fill={IVORY} fillOpacity="0.6" stroke="none" letterSpacing="1">
          N
        </text>
        <path d="M40 372 h120 M40 366 v12 M100 369 v6 M160 366 v12" strokeWidth="1.2" />
      </g>
      <g data-depth="0.7">
        {pins.map(([x, y], i) => (
          <g key={i} data-anim="pin">
            <ellipse cx={r1(x)} cy={r1(y)} rx="7" ry="2.6" fill={INK} fillOpacity="0.5" />
            <line x1={r1(x)} x2={r1(x)} y1={r1(y)} y2={r1(y - 38)} stroke={IVORY} strokeOpacity="0.7" strokeWidth="1.4" />
            <g transform={`translate(${r1(x)} ${r1(y - 38)})`}>
              <path d="M0 0 C-12 -16 -14 -24 -14 -30 a14 14 0 0 1 28 0 c0 6 -2 14 -14 30z" fill={CORAL} />
              <circle cx="0" cy="-30" r="5" fill={INK} />
            </g>
          </g>
        ))}
      </g>
      <g data-depth="0.95">
        <g transform="translate(412 40)">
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
          <path d={`M214 60 L${r1(peak(0)[0] + 4 - 412)} ${r1(peak(0)[1] - 70 - 40)}`} stroke={IVORY} strokeOpacity="0.5" strokeDasharray="2 4" />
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
