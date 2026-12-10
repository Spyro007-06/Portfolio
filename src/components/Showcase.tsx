import type { Project } from "@/content/schema";

type Variant = "screens" | "voice" | "layers" | "cinematic";
/** The presentation follows the material each project actually has: screenshots, a language table, a module tree, or its pipeline. */
const variantOf = (p: Project): Variant =>
  p.media ? "screens" : p.exhibit?.kind === "languages" ? "voice" : p.exhibit?.kind === "tree" ? "layers" : "cinematic";

const pad = (i: number) => String(i + 1).padStart(2, "0");

export default function Showcase({ project: p, index }: { project: Project; index: number }) {
  const v = variantOf(p);
  const n = index + 1;
  const href = `/work/${p.slug}/`;
  return (
    <>
      {/* Interlude: the form shows through between exhibits, behind the next project's number. */}
      <div className="interlude" aria-hidden="true">
        <span className="interlude-num" data-drift="-1">{pad(index)}</span>
        <span className="interlude-name mono">{p.context === p.title ? p.title : `${p.title} — ${p.context}`}</span>
      </div>
      <article id={`work-${p.slug}`} className={`show show--${v}`} data-show={v} aria-labelledby={`work-${p.slug}-title`}>
        <div className="show-info">
          <p className="show-meta mono"><span>{pad(index)}</span><span>{p.context}</span><span>{p.year}</span></p>
          <h3 id={`work-${p.slug}-title`} className={`show-title vt-title-${n}`}>
            <a href={href}><span className="show-title-txt" data-split>{p.title}</span></a>
          </h3>
          <p className="show-kicker serif">{p.kicker}</p>
          <p className="show-desc">{p.share.ogDescription}</p>
          <dl className="show-facts">
            <div><dt className="mono">Contribution</dt><dd>{p.role}</dd></div>
            <div><dt className="mono">Built with</dt><dd>{p.stack.join(" / ")}</dd></div>
          </dl>
          <p className="show-links">
            <a className="pill pill--solid" href={href}>Read the case study <span aria-hidden="true">→</span></a>
            {p.links.live && <a className="pill" href={p.links.live} target="_blank" rel="noopener">Live app <span aria-hidden="true">↗</span><span className="visually-hidden"> (opens in a new tab)</span></a>}
            {p.links.code && <a className="pill" href={p.links.code} target="_blank" rel="noopener">Source <span aria-hidden="true">↗</span><span className="visually-hidden"> (opens in a new tab)</span></a>}
          </p>
          {p.links.note && <p className="show-note mono">{p.links.note}</p>}
        </div>
        {/* Not a link: exhibits hold their own controls. A mouse click on the imagery itself opens the case study
            (exhibits.ts); keyboard and screen-reader users have the title link and the case-study button. */}
        <div className={`show-stage vt-plate-${n}`} data-href={href}>
          <ProjectStage p={p} />
        </div>
      </article>
    </>
  );
}

/** The project's exhibit, shared by the home showcase and the case study (same view-transition name). */
export function ProjectStage({ p }: { p: Project }) {
  const v = variantOf(p);
  return v === "screens" ? <Screens p={p} /> : v === "voice" ? <Voice p={p} /> : v === "layers" ? <Layers p={p} /> : <Steps p={p} />;
}
export { variantOf };

/** Musify: the live app's own screens in three views (desktop, phone, a detail crop of the same capture), and the
 *  recommendation loop from its README. The view buttons only restack the real screens; nothing here plays music. */
function Screens({ p }: { p: Project }) {
  const m = p.media!;
  return (
    <div className="screens" data-exhibit="screens">
      <div className="ex-bar" data-live hidden>
        <p className="ex-label mono">View</p>
        <div className="ex-seg" role="group" aria-label="Screen view">
          <button type="button" aria-pressed="true" data-view="desk">Desktop</button>
          {m.phone && <button type="button" aria-pressed="false" data-view="phone">Phone</button>}
          <button type="button" aria-pressed="false" data-view="crop">Detail</button>
        </div>
      </div>
      <div className="screens-stage">
        <figure className="screen-desk" data-depth="0.4" data-pane="desk">
          <div className="chrome" aria-hidden="true"><i /><i /><i /><span className="mono">{p.links.live?.replace("https://", "")}</span></div>
          <img src={m.still} srcSet={m.small ? `${m.small} 800w, ${m.still} 1600w` : undefined} sizes="(min-width: 1024px) 60vw, 100vw" alt={m.alt} width={1600} height={1000} loading="lazy" decoding="async" />
        </figure>
        <figure className="screen-crop" data-depth="1.6" data-pane="crop" aria-hidden="true">
          <img src={m.still} alt="" width={1600} height={1000} loading="lazy" decoding="async" />
        </figure>
        {m.phone && (
          <figure className="screen-phone" data-depth="1" data-pane="phone">
            <img src={m.phone} alt="" width={600} height={1298} loading="lazy" decoding="async" />
          </figure>
        )}
      </div>
      <ol className="loop" aria-label="How Musify learns">
        {p.pipeline.map((s, i) => (
          <li key={s.id} className="loop-step" tabIndex={0}>
            <span className="mono">{pad(i)}</span><b>{s.label}</b><em>{s.detail}</em>
          </li>
        ))}
      </ol>
      {m.source && <p className="screen-source mono">Screens: {m.source}</p>}
    </div>
  );
}

/** Voice RAG: a walkthrough console over the real pipeline. Pick one of the five languages, ask, and the six stages
 *  light in order; "Weak match" shows the pre-guard declining without calling the model. It does not call the service. */
function Voice({ p }: { p: Project }) {
  if (p.exhibit?.kind !== "languages") return null;
  const items = p.exhibit.items;
  const gate = p.gate?.stage ?? -1;
  return (
    <div className="voice" data-exhibit="voice">
      <div className="ex-bar" data-live hidden>
        <p className="ex-label mono">Language</p>
        <div className="ex-seg" role="group" aria-label="Question language">
          {items.map((it, i) => <button key={it.code} type="button" aria-pressed={i === 0} data-lang={i} lang={it.code}>{it.native}</button>)}
        </div>
      </div>
      <ol className="voice-list">
        {items.map((it, i) => (
          <li key={it.code} className="voice-item" data-voice-item={i}>
            <p className="voice-query" lang={it.code}>{it.query}</p>
            <p className="voice-meta mono"><span>{it.language}</span><span>{it.code}</span><span>{it.script}</span><span lang={it.code}>{it.native}</span></p>
          </li>
        ))}
      </ol>
      <div className="voice-wave" aria-hidden="true">{Array.from({ length: 48 }, (_, i) => <i key={i} />)}</div>
      <ol className="voice-pipe" aria-label="Pipeline">
        {p.pipeline.map((s, i) => (
          <li key={s.id} data-stage={i} className={i === gate ? "is-gate" : undefined}>
            <span className="mono">{pad(i)}</span><b>{s.label}</b><em>{s.detail}</em>
          </li>
        ))}
      </ol>
      <div className="ex-bar" data-live hidden>
        <button type="button" className="pill pill--solid" data-run>Ask <span aria-hidden="true">→</span></button>
        <button type="button" className="ex-toggle mono" aria-pressed="false" data-weak>Weak match</button>
        <p className="ex-status mono" role="status" aria-live="polite" data-status />
      </div>
      <p className="voice-source mono">{p.exhibit.source}. The console walks through the real pipeline; it does not call the service.</p>
    </div>
  );
}

/** Financial Agent: an app window with two real views of the project, its pipeline (step through it; the safety
 *  gate is the stage every plan must pass) and its module layout (choose a file to read what it does). */
function Layers({ p }: { p: Project }) {
  if (p.exhibit?.kind !== "tree") return null;
  const lines = p.exhibit.lines;
  return (
    <div className="layers" data-exhibit="layers">
      <div className="fa-win">
        <div className="layer-bar mono"><i /><i /><i /><span>HackerRank-1 / agent</span>
          <div className="fa-tabs" role="tablist" aria-label="Agent views" data-live hidden>
            <button type="button" role="tab" id="fa-tab-flow" aria-controls="fa-flow" aria-selected="true">Pipeline</button>
            <button type="button" role="tab" id="fa-tab-code" aria-controls="fa-code" aria-selected="false" tabIndex={-1}>Repository</button>
          </div>
        </div>
        <div className="fa-views">
          <div className="fa-view fa-flow" id="fa-flow" role="tabpanel" aria-labelledby="fa-tab-flow">
            <ol className="layer-flow">
              {p.pipeline.map((s, i) => (
                <li key={s.id} data-stage={i} className={p.gate?.stage === i ? "is-gate" : undefined}>
                  <span className="mono">{pad(i)}</span><b>{s.label}</b>{s.detail && <em>{s.detail}</em>}
                </li>
              ))}
            </ol>
            <div className="ex-bar" data-live hidden>
              <button type="button" className="pill pill--solid" data-step>Next stage <span aria-hidden="true">→</span></button>
              <p className="ex-status mono" role="status" aria-live="polite" data-status />
            </div>
          </div>
          <div className="fa-view fa-code" id="fa-code" role="tabpanel" aria-labelledby="fa-tab-code">
            <ol className="code">
              {lines.map(l => (
                <li key={l.path} data-file><span className="code-path">{l.path}</span><span className="code-note"># {l.note}</span></li>
              ))}
            </ol>
            <p className="fa-detail" aria-live="polite" data-live hidden><span className="mono" data-detail-path /><span data-detail-note /></p>
          </div>
        </div>
      </div>
      <p className="layers-source mono">{p.exhibit.source}</p>
    </div>
  );
}

/** HH Goa 2026: no deployment or screenshots exist, so its five-step flow is the exhibit, lit step by step. */
function Steps({ p }: { p: Project }) {
  return (
    <div className="steps" data-steps>
      <ol>
        {p.pipeline.map((s, i) => (
          <li key={s.id} data-step={i}>
            <span className="step-num">{pad(i)}</span>
            <span className="step-label">{s.label}</span>
          </li>
        ))}
      </ol>
      {p.figures && (
        <dl className="steps-figs">
          {p.figures.map(f => <div key={f.label}><dt className="mono">{f.label}</dt><dd>{f.value}</dd></div>)}
        </dl>
      )}
    </div>
  );
}
