import type { Site } from "@/content/schema";
import Header from "./Header";
import Showcase from "./Showcase";
import Capabilities from "./Capabilities";
import Contact from "./Contact";
import Room from "./Room";
import Portrait from "./Portrait";
import Marquee from "./Marquee";

const pad = (i: number) => String(i + 1).padStart(2, "0");
const pad0 = (n: number) => String(n).padStart(2, "0");

/**
 * The home page, a poster site in seven chapters (layout and motion after tovmach.com, with this site's own content):
 * 01 the room, 02 a cue deck of the projects with liner notes, 03 a reel of the work and its exhibits, 04 a matchup over
 * the Capabilities lab, 05 a launch sequence of the principles, 06 proof in numbers, 07 a brief to fill in.
 * Every chapter reads complete without JavaScript and with reduced motion; src/sections.ts only adds to it.
 */
export default function App({ site, hasResume }: { site: Site; hasResume: boolean }) {
  const { person, projects, principles } = site;
  const n = projects.length;
  const stack = new Set(projects.flatMap(p => p.stack));
  const p0 = projects[0];
  return (
    <>
      <div className="loader" aria-hidden="true">
        <p className="loader-sq"><i /><i /></p>
        <p className="loader-txt mono"><span className="loader-n" /> / 100 — {person.name}, loading</p>
      </div>
      <Header name={person.name} />
      <div className="atmos" aria-hidden="true" />
      <main id="main" tabIndex={-1}>
        {/* 01 — STATEMENT: the room */}
        <Room person={person} projects={projects} />

        {/* 02 — INTRODUCTION: a cue deck of the projects, then liner notes in my own words */}
        <section id="about" className="ch deck" data-label="introduction" data-chapter="02 · Introduction" aria-labelledby="about-title">
          <Marquee text="Understand the problem ✱ Then make it simple ✱ " tone="accent" />
          <div className="sec-row mono">
            <h2 id="about-title" className="sec-h"><b>(02)</b> Introduction</h2>
            <span>Pick a project to cue it</span>
          </div>
          <div className="deck-grid" data-deck>
            <aside className="deck-cued">
              <div className="deck-card">
                <p className="deck-card-top mono"><span>Project file</span><span><b data-cue-n>01</b>/{pad0(n)}</span></p>
                <p className="deck-card-title" data-cue-title>{p0.title}</p>
                <p className="deck-card-kicker serif" data-cue-kicker>{p0.kicker}</p>
                <p className="deck-rec mono"><i />Rec</p>
              </div>
              <p className="deck-now mono">Now cued</p>
              <p className="deck-name" data-cue-name>{p0.title}</p>
              <p className="deck-ctx mono" data-cue-ctx>{p0.context}</p>
              <p className="deck-stack serif" data-cue-stack>{p0.stack.slice(0, 4).join(" · ")}</p>
              <div className="deck-ctrls" hidden data-deck-ctrls>
                <button type="button" className="deck-btn" data-cue-step="-1" aria-label="Previous project">⏮</button>
                <a className="deck-btn deck-btn--play" href={`/work/${p0.slug}/`} data-cue-open aria-label={`Open ${p0.title}`}>▶</a>
                <button type="button" className="deck-btn" data-cue-step="1" aria-label="Next project">⏭</button>
              </div>
            </aside>
            <div className="deck-main">
              <p className="deck-head mono" aria-hidden="true"><span>No.</span><span>Project</span><span>Context</span><span>Year</span><span>Open</span></p>
              <ol className="deck-list">
                {projects.map((p, i) => (
                  <li key={p.slug} className={`deck-row${i ? "" : " is-cued"}`} data-cue={i} data-title={p.title} data-kicker={p.kicker} data-ctx={p.context} data-stack={p.stack.slice(0, 4).join(" · ")} data-href={`/work/${p.slug}/`}>
                    <span className="deck-no mono">{pad(i)}</span>
                    <button type="button" className="deck-title" data-cue-pick aria-pressed={i === 0}>{p.title}</button>
                    <span className="deck-row-ctx mono">{p.context}</span>
                    <span className="deck-year mono">{p.year}</span>
                    <a className="deck-open" href={`/work/${p.slug}/`} aria-label={`${p.title} case study`}>↗</a>
                  </li>
                ))}
              </ol>
              <p className="liner-head mono">Liner notes · in my own words</p>
              <div className="liner">
                <blockquote className="serif">“{person.intro}”<cite className="mono">Introduction</cite></blockquote>
                {person.about.map(t => <blockquote key={t} className="serif">“{t}”<cite className="mono">Why I build</cite></blockquote>)}
              </div>
              <ul className="deck-facts mono" aria-label="At a glance">
                <li><span>Based</span>{person.location}</li>
                <li><span>Now</span>{person.now}</li>
                <li><span>Studying</span>AI and Data Science, 2nd year</li>
              </ul>
            </div>
          </div>
        </section>

        {/* 03 — SELECTED WORK: a reel (pinned, one project per stop), then each project's exhibit */}
        <section id="work" className="ch work" data-label="work" data-chapter="03 · Selected work" aria-labelledby="work-title">
          <div className="reel" data-reel>
            <div className="reel-stage">
              <div className="sec-row mono">
                <h2 id="work-title" className="sec-h"><b className="ast">✱</b> <b>(03)</b> Selected work</h2>
                <span className="reel-count"><b data-reel-n>01</b>/{pad0(n)}</span>
              </div>
              <div className="reel-body">
                <ReelColumn projects={projects} dir="up" />
                <div className="reel-main">
                  {projects.map((p, i) => (
                    <a key={p.slug} href={`#work-${p.slug}`} className={`reel-frame${i ? "" : " is-on"}`} data-reel-frame={i} data-nav tabIndex={i ? -1 : 0}>
                      <Plate project={p} i={i} n={n} />
                      <span className="reel-title">{p.title}</span>
                    </a>
                  ))}
                </div>
                <ReelColumn projects={[...projects].reverse()} dir="down" />
              </div>
            </div>
          </div>
          <p className="work-intro grid">Each one is an experiment in a different kind of problem — AI reasoning, interaction, personalisation, or turning an idea into something usable. The common thread is simple: build something real.</p>
          {projects.map((p, i) => (
            <Showcase key={p.slug} project={p} index={i} />
          ))}
          {site.alsoBuilt.length > 0 && (
            <aside className="also grid" aria-labelledby="also-title">
              <h3 id="also-title" className="mono">Also built</h3>
              <ul>
                {site.alsoBuilt.map(a => (
                  <li key={a.name}><span className="also-name">{a.name}</span><span>{a.role}</span><span className="also-line">{a.oneLine}</span></li>
                ))}
              </ul>
            </aside>
          )}
        </section>

        {/* 04 — CAPABILITIES: the matchup, then the lab */}
        <Capabilities site={site} />

        {/* 05 — APPROACH: a launch sequence; each principle is a check that goes from WAIT to GO as you scroll */}
        <section id="approach" className="ch launch" data-label="approach" data-chapter="05 · Approach" aria-labelledby="approach-title">
          <div className="launch-track" data-launch>
            <div className="launch-stage">
              <div className="sec-row mono">
                <h2 id="approach-title" className="sec-h"><b>(05)</b> Approach · Launch sequence</h2>
                <span className="launch-mc">Mission control · {person.location}</span>
                <span className="launch-status"><i /><span data-launch-status>All checks go · liftoff</span></span>
              </div>
              <div className="launch-grid">
                <div className="launch-card launch-card--go" aria-hidden="true">
                  <p className="launch-card-top mono"><span>Flight director</span><span>Ch. 05</span></p>
                  <p className="launch-go">Go</p>
                  <p className="launch-quote serif">“{person.tagline}”</p>
                  <p className="launch-tag mono">{person.name}</p>
                </div>
                <div className="launch-ctrl">
                  <p className="launch-t" aria-hidden="true"><span>T−</span><b data-launch-t>00</b></p>
                  <p className="launch-head">{words(principles.length)} checks.<br /><em>Then liftoff.</em></p>
                  <ol className="launch-list">
                    {principles.map((p, i) => (
                      <li key={p.title} className="lc is-go" data-lc>
                        <span className="lc-t mono">T−{pad0(principles.length - i)}</span>
                        <h3 className="lc-title">{p.title}</h3>
                        <span className="lc-pill mono" aria-hidden="true"><span className="lc-wait">Wait</span><span className="lc-ok">Go</span></span>
                        <p className="lc-line">{p.line}</p>
                      </li>
                    ))}
                  </ol>
                  <div className="launch-foot">
                    <span className="launch-bar" aria-hidden="true"><i /></span>
                    <p className="mono" aria-hidden="true">↓ Scroll to launch</p>
                    <a className="btn btn--line mono" href="#contact" data-nav>Check availability →</a>
                  </div>
                </div>
                <div className="launch-card launch-card--pad" aria-hidden="true">
                  <p className="launch-alt mono">Alt <b data-launch-alt>100</b></p>
                  <p className="launch-word">Launch</p>
                  <Portrait photo="hills" className="launch-img" />
                  <p className="launch-card-foot mono">Pad 05 · {person.location}</p>
                </div>
              </div>
            </div>
          </div>
          <div className="grid journey-wrap">
            <h3 className="journey-title mono">Flight log · path so far</h3>
            <ol className="journey">
              {site.journey.map(j => (
                <li key={j.title} className="jy">
                  <p className="jy-period mono">{j.period}</p>
                  <h4 className="jy-title">{j.title}</h4>
                  <p className="jy-place">{j.place}</p>
                  <p className="jy-line">{j.line}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 06 — PROOF: numbers counted from this site's own content, never typed in */}
        <section id="proof" className="ch proof light" data-label="proof" data-chapter="06 · Proof" aria-labelledby="proof-title">
          <div className="proof-poster">
            <p className="proof-big" aria-hidden="true"><span>Built,</span><span>not claimed</span></p>
            <Portrait photo="main" className="proof-img" dots={false} alt="Tharun B.L" />
            <span className="proof-ast" aria-hidden="true">✱</span>
            <ul className="proof-corners mono" aria-label="Where the work was done">
              {site.journey.slice(1, 3).flatMap(j => j.place.split(" · ")).slice(0, 4).map(place => <li key={place}>{place}</li>)}
            </ul>
          </div>
          <div className="sec-row mono proof-row">
            <h2 id="proof-title" className="sec-h"><b>(06)</b> Proof, not adjectives</h2>
            <span>Counted from the work on this page</span>
          </div>
          <ul className="proof-strip">
            <li><span className="mono">Case studies</span><b data-count={n}>{pad0(n)}</b><span className="mono">with live exhibits</span></li>
            <li><span className="mono">Projects shipped</span><b data-count={n + site.alsoBuilt.length}>{pad0(n + site.alsoBuilt.length)}</b><span className="mono">incl. hackathons</span></li>
            <li><span className="mono">Technologies</span><b data-count={stack.size}>{pad0(stack.size)}</b><span className="mono">in production stacks</span></li>
            <li><span className="mono">Capabilities</span><b data-count={site.capabilities.length}>{pad0(site.capabilities.length)}</b><span className="mono">each a working demo</span></li>
            <li className="proof-total"><span className="mono">Building since</span><b>2025</b><span className="mono">and counting</span></li>
          </ul>
          <div className="proof-foot grid">
            <p className="serif">{site.credits.lines[1]}</p>
            <a className="btn btn--line mono" href="#contact" data-nav>Check availability →</a>
          </div>
        </section>

        <Contact site={site} hasResume={hasResume} />
      </main>
      <div className="cursor-label mono" aria-hidden="true" />
    </>
  );
}

const words = (n: number) => ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"][n] ?? String(n);

/** A project's poster for the reel: its real screen where there is one, a typographic plate otherwise. */
function Plate({ project: p, i, n }: { project: Site["projects"][number]; i: number; n: number }) {
  return p.media ? (
    <span className="plate plate--img"><img src={p.media.still} alt="" loading="lazy" decoding="async" /></span>
  ) : (
    <span className={`plate plate--type plate--${i % 3}`}>
      <span className="plate-top mono"><span>{p.context}</span><span>{pad(i)}/{pad0(n)}</span></span>
      <span className="plate-title">{p.title}</span>
      <span className="plate-kicker serif">{p.kicker}</span>
      <span className="plate-stack mono">{p.stack.slice(0, 5).join(" / ")}</span>
    </span>
  );
}

/** A side column of small plates that drifts against the scroll (sections.ts). */
function ReelColumn({ projects, dir }: { projects: Site["projects"]; dir: "up" | "down" }) {
  const list = [...projects, ...projects];
  return (
    <div className={`reel-col reel-col--${dir}`} aria-hidden="true">
      <div className="reel-col-track">
        {list.map((p, i) => <Plate key={i} project={p} i={projects.indexOf(p)} n={projects.length} />)}
      </div>
    </div>
  );
}

