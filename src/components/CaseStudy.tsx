import type { Site } from "@/content/schema";
import Header from "./Header";
import { ProjectStage, variantOf } from "./Showcase";
import Contact from "./Contact";

/** /work/<slug>/: the case study. Title and plate share view-transition names with the home page's card. */
export default function CaseStudy({ site, slug, hasResume }: { site: Site; slug: string; hasResume: boolean }) {
  const i = site.projects.findIndex(p => p.slug === slug);
  const p = site.projects[i];
  const next = site.projects[(i + 1) % site.projects.length];
  const num = String(i + 1).padStart(2, "0");

  return (
    <>
      <Header name={site.person.name} current="/#work" />
      <main id="main" tabIndex={-1} className="case">
        <section id="top" className="ch case-hero" data-label={`case:${p.slug}`} data-chapter={`${num} · ${p.title}`} aria-labelledby="case-title">
          <div className="grid">
            <p className="case-crumb mono"><a href="/#work" data-nav>Selected work</a><span aria-hidden="true">/</span><span>{num}</span></p>
            <h1 id="case-title" className={`case-title vt-title-${i + 1}`}><span>{p.title}</span></h1>
            <p className="case-kicker serif">{p.kicker}</p>
            <dl className="case-facts">
              <div><dt className="mono">Context</dt><dd>{p.context}</dd></div>
              <div><dt className="mono">Year</dt><dd>{p.year}</dd></div>
              <div><dt className="mono">Contribution</dt><dd>{p.role}</dd></div>
              <div><dt className="mono">Links</dt><dd>
                {p.links.live && <a href={p.links.live} rel="noopener" className="pill">Live app ↗</a>}
                {p.links.code && <a href={p.links.code} rel="noopener" className="pill">Source on GitHub ↗</a>}
                {p.links.note && <span className="case-note">{p.links.note}</span>}
              </dd></div>
            </dl>
          </div>
          <div className={`case-stage show--${variantOf(p)} vt-plate-${i + 1}`}>
            <ProjectStage p={p} />
          </div>
        </section>

        <section className="ch case-body light" aria-label="Problem and approach">
          <div className="grid">
            <div className="case-block">
              <h2 className="mono case-h">01 — Problem</h2>
              <p className="case-text" data-fade>{p.problem}</p>
            </div>
            <div className="case-block">
              <h2 className="mono case-h">02 — Approach</h2>
              <p className="case-text" data-fade>{p.approach}</p>
            </div>
          </div>
        </section>

        {p.figures && p.figures.length > 0 && (
          <section className="ch case-figures" aria-label="In numbers">
            <dl className="grid">
              {p.figures.map(f => (
                <div key={f.label} className="fig" data-fade>
                  <dt className="fig-value">{f.value}</dt>
                  <dd className="fig-label">{f.label}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <section className="ch case-pipe light" aria-labelledby="pipe-title">
          <div className="grid">
            <h2 id="pipe-title" className="mono case-h">03 — Pipeline</h2>
            <ol className="pipe-list" data-journey>
              {p.pipeline.map((s, k) => (
                <li key={s.id} className={p.gate?.stage === k ? "pipe-step is-gate" : "pipe-step"} data-jy>
                  <span className="mono pipe-n">{String(k + 1).padStart(2, "0")}</span>
                  <h3 className="pipe-label">{s.label}{p.gate?.stage === k && <span className="pipe-gate mono"> — the check</span>}</h3>
                  {s.detail && <p className="pipe-detail">{s.detail}</p>}
                </li>
              ))}
            </ol>
            <div className="case-stack">
              <h2 className="mono case-h">04 — Built with</h2>
              <p className="case-stack-list">{p.stack.join(" / ")}</p>
            </div>
          </div>
        </section>

        <nav className="ch case-next" aria-label="Next project">
          <a href={`/work/${next.slug}/`} className="next-link" data-cursor="Next">
            <span className="mono">Next project</span>
            <span className="next-title">{next.title}</span>
            <span className="serif next-kicker">{next.kicker}</span>
          </a>
        </nav>

        <Contact site={site} hasResume={hasResume} compact />
      </main>
      <div className="cursor-label mono" aria-hidden="true" />
    </>
  );
}
