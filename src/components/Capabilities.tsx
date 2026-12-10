import type { Site, Project } from "@/content/schema";
import Portrait from "./Portrait";

const pad = (i: number) => String(i + 1).padStart(2, "0");

/**
 * 04 — CAPABILITIES. A tab list of the five capabilities; each panel holds a working demonstration
 * (src/motion/demos.ts). Without JavaScript every panel shows, as text; the demos' controls stay hidden.
 */
export default function Capabilities({ site }: { site: Site }) {
  const caps = site.capabilities;
  return (
    <section id="capabilities" className="ch caps" data-label="capabilities" data-chapter="04 · Capabilities" aria-labelledby="caps-title">
      <Matchup site={site} />
      <div className="grid caps-grid">
        <header className="caps-head">
          <p className="mono caps-undercard"><span>Undercard</span> The Capabilities lab</p>
          <p className="caps-intro">Five things I build, each shown as a working experiment rather than a list. Choose one: every panel is live code running in this page, no video.</p>
        </header>
        <div className="caps-tabs" role="tablist" aria-label="Capabilities" aria-orientation="vertical" data-tabs hidden>
          {caps.map((c, i) => (
            <button key={c.title} type="button" role="tab" id={`cap-tab-${i}`} aria-controls={`cap-panel-${i}`} aria-selected={i === 0} tabIndex={i === 0 ? 0 : -1} className="cap-tab">
              <span className="cap-num" aria-hidden="true">{pad(i)}</span>
              <span className="cap-name">{c.title}</span>
            </button>
          ))}
        </div>
        <div className="caps-panels">
          {caps.map((c, i) => (
            <div key={c.title} className="cap-panel" role="tabpanel" id={`cap-panel-${i}`} aria-labelledby={`cap-tab-${i}`} data-demo={DEMOS[i] ?? "none"}>
              <p className="cap-panel-num mono">{pad(i)} — {c.title}</p>
              <p className="cap-line">{c.line}</p>
              <p className="cap-tech mono"><span className="visually-hidden">Technologies: </span>{c.tech.join("  /  ")}</p>
              <Demo kind={DEMOS[i]} projects={site.projects} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * The main event: two disciplines in opposite corners, compared row by row. Every value is drawn from the content
 * (capabilities, principles, projects); nothing here is a claim the rest of the page doesn't back.
 */
function Matchup({ site }: { site: Site }) {
  const [fe, , motion, creative, perf] = site.capabilities;
  const ai = site.projects.filter(p => /AI|Voice|Agent/i.test(p.context + p.title));
  const ui = site.projects.filter(p => !ai.includes(p));
  const aiStack = [...new Set(ai.flatMap(p => p.stack))].slice(0, 5);
  const rows: [string, string, string][] = [
    ["The stack", fe.tech.slice(0, 5).join(", "), aiStack.join(", ")],
    ["What you get", fe.line, site.principles[1].line],
    ["The craft", motion.line, perf.line],
    ["Also in the corner", creative.line, site.principles[3].line],
    ["On the record", ui.map(p => p.title).join(" · "), ai.map(p => p.title).join(" · ")],
  ];
  return (
    <div className="match">
      <div className="sec-row mono">
        <h2 id="caps-title" className="sec-h"><b>(04)</b> Capabilities</h2>
        <span>Main event · two disciplines · one winner: <b className="hl">you</b></span>
      </div>
      <div className="match-ring">
        <div className="corner corner--l">
          <p className="mono">Left corner</p>
          <p className="corner-name">Frontend<br />× Motion</p>
          <p className="serif">“Interfaces that feel simple”</p>
        </div>
        <div className="match-vs" aria-hidden="true">
          <Portrait photo="palace" className="match-img" />
          <span className="vs">VS</span>
          <p className="mono">Ring announcer: {site.person.name} · {site.projects.length} case studies</p>
        </div>
        <div className="corner corner--r">
          <p className="mono">Right corner</p>
          <p className="corner-name">AI<br />+ Product</p>
          <p className="serif">“Systems that know when to decline”</p>
        </div>
      </div>
      <dl className="match-table">
        {rows.map(([label, l, r]) => (
          <div key={label} className="match-row">
            <dt className="mono">{label}</dt>
            <dd className="match-l">{l}</dd>
            <dd className="match-r">{r}</dd>
          </div>
        ))}
      </dl>
      <div className="match-both">
        <p className="mono">Both corners include</p>
        <ul className="mono">{site.capabilities[1].tech.map(t => <li key={t}>{t}</li>)}</ul>
      </div>
    </div>
  );
}

const DEMOS = ["frontend", "interaction", "motion", "creative", "performance"] as const;

/** Experiment header: number, title, what it does, and how it is built. */
function Lab({ n, title, desc, hint }: { n: string; title: string; desc: string; hint: string }) {
  return (
    <header className="lab-head">
      <p className="lab-title"><span className="mono">Exp. {n}</span>{title}</p>
      <p className="demo-cap">{desc}</p>
      <p className="lab-hint mono"><span>Technique</span>{hint}</p>
    </header>
  );
}

/** A closed path of n points round a centre: circle, square or diamond. Every shape has the same commands, so
 *  GSAP can tween one `d` into another number by number (no morph plugin needed). */
function shape(kind: "circle" | "square" | "diamond", cx = 300, cy = 120, r = 46, n = 16) {
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 4;
    if (kind === "circle") return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    const t = (i % (n / 4)) / (n / 4), side = Math.floor(i / (n / 4));
    const sq = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    const [x0, y0] = sq[side], [x1, y1] = sq[(side + 1) % 4];
    let x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
    if (kind === "diamond") [x, y] = [(x - y) * 0.75, (x + y) * 0.75];
    return [cx + x * r * 0.86, cy + y * r * 0.86];
  });
  return `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L")} Z`;
}

const NODES = [
  { id: "in", label: "Input", x: 70, y: 60 }, { id: "data", label: "Data", x: 70, y: 180 },
  { id: "view", label: "View", x: 530, y: 60 }, { id: "out", label: "Output", x: 530, y: 180 },
];

function Demo({ kind, projects }: { kind?: (typeof DEMOS)[number]; projects: Project[] }) {
  switch (kind) {
    case "frontend": return (
      <div className="demo demo-li" data-live hidden>
        <Lab n="01" title="Layered interface" desc="Three live panels of one small app, stacked in depth. Choose a project in the list; the detail and status layers answer it. Move across the stage and the layers part by depth." hint="CSS 3D transforms · state-driven GSAP transitions · roving focus" />
        <div className="ex-seg" role="group" aria-label="Arrangement">
          {["Stack", "Fan", "Focus"].map((l, i) => <button key={l} type="button" aria-pressed={i === 0} data-li-mode={l.toLowerCase()}>{l}</button>)}
        </div>
        <div className="li-stage" data-li>
          <section className="li-panel li-list" aria-label="Projects">
            <p className="mono">Projects · {projects.length}</p>
            <ul>{projects.map((p, i) => (
              <li key={p.slug}><button type="button" aria-pressed={i === 0} data-li-item={i}><b>{p.title}</b><span className="mono">{p.year}</span></button></li>
            ))}</ul>
          </section>
          <section className="li-panel li-detail" aria-live="polite">
            {projects.map((p, i) => (
              <div key={p.slug} className="li-card" data-li-card={i} data-tools={p.stack.length} hidden={i !== 0}>
                <p className="mono">{p.context}</p>
                <p className="li-title">{p.title}</p>
                <p className="li-kicker">{p.kicker}</p>
                <p className="li-stack mono">{p.stack.slice(0, 5).join(" · ")}</p>
              </div>
            ))}
          </section>
          <section className="li-panel li-status mono" aria-hidden="true">
            <span data-li-pos>01 / {String(projects.length).padStart(2, "0")}</span>
            <i className="li-meter"><i data-li-meter /></i>
            <span data-li-count>{projects[0]?.stack.length} tools</span>
          </section>
        </div>
      </div>
    );
    case "interaction": return (
      <div className="demo demo-ty" data-live hidden>
        <Lab n="02" title="Interactive typography" desc="Each letter is its own element on the typeface's variable weight axis (300 to 900). Follow tracks the pointer, Wave runs a travelling sine, Ripple answers a click or tap. Keyboard: focus the word, then use the arrow keys." hint="Variable font wght axis · gsap.quickTo per letter · fixed letter boxes, so nothing reflows" />
        <div className="ex-seg" role="group" aria-label="Typography state">
          {["Follow", "Wave", "Ripple"].map((l, i) => <button key={l} type="button" aria-pressed={i === 0} data-ty-mode={l.toLowerCase()}>{l}</button>)}
        </div>
        <div className="ty-stage" tabIndex={0} role="application" aria-label="Variable type field. Arrow keys move the focus point." data-ty>
          <p className="ty-word" aria-hidden="true">{"MOTION".split("").map((c, i) => <span key={i}>{c}</span>)}</p>
        </div>
        <p className="demo-read mono">focus <b data-ty-x>0.50</b> peak weight <b data-ty-w>300</b></p>
      </div>
    );
    case "motion": return (
      <div className="demo demo-sv" data-live hidden>
        <Lab n="03" title="SVG motion" desc="Connectors draw themselves, the core morphs between shapes, and a signal travels whichever path you point at. Hover or focus a node; choose a shape; Replay redraws the diagram." hint="pathLength + stroke-dashoffset drawing · number-matched path morphing · getPointAtLength" />
        <div className="sv-controls">
          <div className="ex-seg" role="group" aria-label="Core shape">
            {["Circle", "Square", "Diamond"].map((l, i) => <button key={l} type="button" aria-pressed={i === 0} data-sv-shape={l.toLowerCase()}>{l}</button>)}
          </div>
          <button type="button" className="pill" data-sv-replay>Replay</button>
        </div>
        <svg className="sv-stage" viewBox="0 0 600 240" data-sv data-circle={shape("circle")} data-square={shape("square")} data-diamond={shape("diamond")} role="img" aria-label="Four nodes joined to a central shape by drawn connectors">
          <g className="sv-grid" aria-hidden="true">{Array.from({ length: 11 }, (_, i) => <line key={i} x1={i * 60} y1="0" x2={i * 60} y2="240" />)}</g>
          {NODES.map(n => {
            const dx = (300 - n.x) * 0.55;
            return <path key={n.id} className="sv-link" pathLength={1} data-sv-link={n.id} d={`M${n.x} ${n.y} C${n.x + Math.sign(dx) * 110} ${n.y} ${300 - Math.sign(dx) * 110} 120 ${300 - Math.sign(dx) * 52} 120`} />;
          })}
          <path className="sv-core" d={shape("circle")} pathLength={1} data-sv-core />
          <path className="sv-core-fill" d={shape("circle")} data-sv-core-fill />
          <circle className="sv-pulse" r="5" cx="-20" cy="-20" data-sv-pulse />
          {NODES.map(n => (
            <g key={n.id} className="sv-node" tabIndex={0} role="button" aria-label={`Send a signal from ${n.label}`} data-sv-node={n.id} transform={`translate(${n.x} ${n.y})`}>
              <circle r="22" /><text y="44" textAnchor="middle">{n.label}</text>
            </g>
          ))}
        </svg>
      </div>
    );
    case "creative": return (
      <div className="demo demo-cg" data-live hidden>
        <Lab n="04" title="Creative geometry" desc="Seven layered polygons, each turning by its own share of the pointer's angle and pulled by its distance. Change the sides and the twist; click the field to snap every layer back into alignment." hint="SVG polygons generated in code · per-layer quickTo rotation · one accent layer, controlled palette" />
        <div className="cg-wrap">
          <svg className="cg-stage" viewBox="0 0 400 400" data-cg tabIndex={0} role="application" aria-label="Layered geometry. Arrow keys turn the layers; Enter aligns them.">
            {Array.from({ length: 7 }, (_, i) => <polygon key={i} className={i === 4 ? "is-accent" : undefined} data-cg-layer={i} />)}
          </svg>
          <div className="cg-controls">
            <label className="demo-range mono">Sides<input type="range" min="3" max="9" step="1" defaultValue="6" data-cg-sides /><output data-cg-sides-out>6</output></label>
            <label className="demo-range mono">Twist<input type="range" min="0" max="1" step="0.01" defaultValue="0.5" data-cg-twist /><output data-cg-twist-out>0.50</output></label>
          </div>
        </div>
      </div>
    );
    case "performance": return (
      <div className="demo demo-sc" data-live hidden>
        <Lab n="05" title="Scroll animation" desc="Scroll inside the frame. One timeline, four stages: a mask opens, a shape transforms, the type answers the scroll, then everything exits. The readout is this browser's own frame timing while you scroll." hint="One paused timeline driven by scroll progress · sticky stage · transform and clip-path only" />
        <div className="sc-view" tabIndex={0} role="region" aria-label="Scroll animation. Scroll or use the arrow keys inside this frame." data-sc>
          <div className="sc-track">
            <div className="sc-stage">
              <div className="sc-mask" data-sc-mask><p className="sc-word" data-sc-word>Scroll</p></div>
              <i className="sc-shape" data-sc-shape />
              <ol className="sc-steps mono" aria-hidden="true">{["Mask", "Shape", "Type", "Exit"].map((s, i) => <li key={s} data-sc-step={i}>{pad(i)} {s}</li>)}</ol>
            </div>
          </div>
        </div>
        <p className="demo-read mono">progress <b data-sc-p>0%</b> stage <b data-sc-s>—</b> frame <b data-sc-f>—</b> fps <b data-sc-fps>—</b></p>
      </div>
    );
    default: return null;
  }
}
