// One Take: the portfolio is one uncut camera move over the name. This is the whole page, and it is written once:
// where the take runs (LIVE), src/take/engine.ts lifts every [data-block] onto the plane of the name and flies the
// camera over it; everywhere else (phones, portrait screens, reduced motion, no JavaScript) the same markup reads
// top to bottom as an editorial page, each chapter opening on a crop of its letter.
import { useEffect, type ReactNode } from 'react';
import { about, contact, expertise, hero, journey, person, work, type Project } from './content';
import { chapters, LIVE, type Chapter } from './take/chapters';
import { startTake } from './take/engine';

const NAME = person.name.toUpperCase();
const ext = { target: '_blank', rel: 'noreferrer' } as const;
const two = (n: number) => String(n + 1).padStart(2, '0');

export default function App() {
  useEffect(() => {
    const mq = matchMedia(LIVE);
    let stop: (() => void) | undefined;
    const sync = () => {
      stop?.();
      stop = undefined;
      document.documentElement.classList.toggle('take-live', mq.matches);
      if (mq.matches) stop = startTake();
    };
    sync();
    mq.addEventListener('change', sync);
    return () => {
      mq.removeEventListener('change', sync);
      stop?.();
    };
  }, []);

  return (
    <>
      <a className="skip" href="#intro">
        Skip to content
      </a>
      {/* The viewfinder. The name is the index: each letter that holds a chapter links to it. */}
      <header className="hud">
        <nav className="hud__index" aria-label="Chapters">
          {[...NAME].map((ch, i) => {
            if (ch === ' ') return null;
            const c = chapters.find((c) => c.ch === ch);
            return c ? (
              <a key={i} href={`#${c.id}`} aria-label={c.label}>
                {ch}
              </a>
            ) : (
              <span key={i} aria-hidden="true">
                {ch}
              </span>
            );
          })}
        </nav>
        <p className="hud__chapter" aria-live="polite">
          Take 01
        </p>
        <p className="hud__role" aria-hidden="true">
          {person.role}
        </p>
        <p className="hud__place" aria-hidden="true">
          {person.location} · {person.coords}
        </p>
        <p className="hud__tc" aria-hidden="true">
          <i />
          <span>00:00:00:00</span>
        </p>
        <p className="hud__cue" aria-hidden="true">
          {hero.enter}
        </p>
      </header>

      <canvas className="take__view" aria-hidden="true" />
      <div className="film" aria-hidden="true" />

      <div className="take__world">
        <main>
          <header className="take__title">
            <h1 className="take__name">
              <span>Tharun</span>{' '}
              <span>
                B<span className="stop">.</span>L
              </span>
            </h1>
            <p className="take__meta">
              {person.role}
              <br />
              {person.location} · {person.coords}
            </p>
          </header>

          <Scene id="intro">
            <div className="block hero" data-block="intro">
              <p className="k">{hero.hello}</p>
              <h2 className="d">
                {hero.headline.map((l) => (
                  <span key={l}>
                    {l}
                    <br />
                  </span>
                ))}
                <em>{hero.accent}</em>
              </h2>
              <p className="lead">{hero.lead}</p>
              <dl className="facts">
                {hero.facts.map((f) => (
                  <div key={f.k}>
                    <dt>{f.k}</dt>
                    <dd>{f.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Scene>

          <Scene id="about">
            <div className="block about" data-block="about-q">
              <p className="k">About</p>
              <h2 className="d">{about.statement}</h2>
            </div>
            <div className="block about" data-block="about-a">
              <p className="d">
                <em>{about.accent}</em>
              </p>
              <p className="lead">{about.lead}</p>
              {about.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
              <div className="lists">
                <List label="What I like building" items={about.building} />
                <List label="Currently exploring" items={about.exploring} />
              </div>
            </div>
          </Scene>

          <Scene id="principles">
            <div className="block centre" data-block="principles-label">
              <h2 className="k">How I work</h2>
            </div>
            <div className="block centre principles" data-block="principles">
              {about.principles.map((p) => (
                <div key={p.title}>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </div>
              ))}
            </div>
          </Scene>

          <Scene id="work">
            <div className="block work" data-block="work">
              <h2 className="k">{work.heading}</h2>
              <p>{work.intro}</p>
              <ol>
                {work.items.map((p: Project, i) => (
                  <li key={p.id}>
                    <p className="k">{[two(i), p.category, p.year].filter(Boolean).join(' · ')}</p>
                    <h3 className="d">
                      <button type="button" aria-haspopup="dialog" onClick={() => document.querySelector<HTMLDialogElement>(`#case-${p.id}`)?.showModal()}>
                        {p.title}
                      </button>
                    </h3>
                    <p>{p.kicker}</p>
                  </li>
                ))}
              </ol>
              <p className="all">
                <a href={work.all.href} {...ext}>
                  {work.all.label} <span aria-hidden="true">↗</span>
                </a>
              </p>
            </div>
          </Scene>

          <Scene id="expertise">
            <div className="block expertise" data-block="expertise-1">
              <h2 className="k">{expertise.heading}</h2>
              <Group g={expertise.groups[0]} />
              <Group g={expertise.groups[1]} />
            </div>
            <div className="block expertise" data-block="expertise-2">
              <Group g={expertise.groups[2]} />
              <Group g={expertise.groups[3]} />
            </div>
          </Scene>

          <Scene id="journey">
            <div className="block journey" data-block="journey">
              <h2 className="k">
                {journey.heading} {journey.accent}
              </h2>
              <ol>
                {journey.entries.map((e) => (
                  <li key={e.title}>
                    <p className="k">{e.when}</p>
                    <h3 className="d">{e.title}</h3>
                    {e.org && <p className="org">{e.org}</p>}
                    {e.text && <p>{e.text}</p>}
                  </li>
                ))}
              </ol>
            </div>
          </Scene>

          <Scene id="contact">
            <div className="block contact" data-block="contact">
              <p className="k">
                {contact.label} · {person.status}
              </p>
              <h2 className="d">
                {contact.heading.map((l) => (
                  <span key={l}>
                    {l}
                    <br />
                  </span>
                ))}
                <em>{contact.accent}</em>
              </h2>
              <p>{contact.body}</p>
              <a className="mail" href={`mailto:${person.email}`}>
                {person.email}
              </a>
            </div>
            <div className="block links" data-block="contact-links">
              <a href={person.github.href} {...ext}>
                GitHub
              </a>
              <a href={person.linkedin.href} {...ext}>
                LinkedIn
              </a>
              <a href={person.resume}>Request résumé</a>
            </div>
          </Scene>
        </main>

        <footer className="block signoff" data-block="signoff">
          <a href={`mailto:${person.email}`}>{person.email}</a>
          <span>{contact.copyright}</span>
          <span>{contact.footer}</span>
        </footer>
      </div>

      {work.items.map((p: Project, i) => (
        <Dossier key={p.id} p={p} i={i} />
      ))}
    </>
  );
}

/** A chapter: its letter's crop (static page only) and its copy. */
function Scene({ id, children }: { id: string; children: ReactNode }) {
  const ci = chapters.findIndex((c) => c.id === id);
  const c = chapters[ci];
  return (
    <section id={id} className="chapter" data-chapter={ci} tabIndex={-1} aria-label={c.label}>
      <p className="chapter__label" aria-hidden="true">
        {c.ch} — {c.label}
      </p>
      <Crop c={c} />
      {children}
    </section>
  );
}

/** The letter, cropped as the camera frames it. Drawn at 1000 units per em: browsers set tiny SVG type coarsely. */
function Crop({ c }: { c: Chapter }) {
  const U = 1000;
  const f = c.crop ?? c;
  const h = f.w * 0.625;
  const box = [f.x - f.w / 2, f.y - h / 2, f.w, h].map((v) => Math.round(v * U)).join(' ');
  return (
    <div className="crop" aria-hidden="true">
      <svg viewBox={box} preserveAspectRatio="xMidYMid slice">
        <text fontSize={U} className={c.ch === '.' ? 'stop' : undefined}>
          {c.ch}
        </text>
      </svg>
    </div>
  );
}

function List({ label, items }: { label: string; items: string[] }) {
  return (
    <div>
      <h3 className="k">{label}</h3>
      <ul>
        {items.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
    </div>
  );
}

function Group({ g }: { g: (typeof expertise.groups)[number] }) {
  return (
    <div className="group">
      <h3>{g.name}</h3>
      <p className="skills">
        {g.skills.map((s, i) => (
          <span key={s.name}>
            {i > 0 && <i aria-hidden="true"> / </i>}
            {s.name}
          </span>
        ))}
      </p>
    </div>
  );
}

/** A project's case study: an ivory sheet over the take, opened from its title in the work list. */
function Dossier({ p, i }: { p: Project; i: number }) {
  const facts = [
    p.problem && { k: 'The problem', v: <p>{p.problem}</p> },
    p.approach && { k: 'The approach', v: <p>{p.approach}</p> },
    p.details && {
      k: 'Under the hood',
      v: (
        <>
          <ul>
            {p.details.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
          {p.role && <p className="dossier__role">{p.role}</p>}
        </>
      ),
    },
    p.flow && { k: p.flow.label, v: <ol className="dossier__flow">{p.flow.steps.map((s) => <li key={s}>{s}</li>)}</ol> },
    p.list && { k: p.list.label, v: <p>{p.list.items.join(' · ')}</p> },
    p.stack && { k: p.stack.label, v: <p>{p.stack.items.join(' · ')}</p> },
  ].filter((f) => !!f);
  return (
    <dialog className="dossier" id={`case-${p.id}`} aria-labelledby={`case-${p.id}-title`} closedby="any" data-lenis-prevent="">
      <form method="dialog" className="dossier__close">
        <button>Close</button>
      </form>
      <article className="dossier__sheet">
        <header>
          <p className="k">{[two(i), p.category, p.year].filter(Boolean).join(' · ')}</p>
          <h2 id={`case-${p.id}-title`}>{p.title}</h2>
          <p className="dossier__kicker">{p.kicker}</p>
        </header>
        <p className="dossier__lead">{p.summary}</p>
        {p.body && <p>{p.body}</p>}

        {p.arch && (
          <figure className="dossier__arch">
            <figcaption className="k">{p.arch.label}</figcaption>
            <ol>
              {p.arch.steps.map((s, n) => (
                <li key={s.name}>
                  <span aria-hidden="true">{two(n)}</span>
                  <b>{s.name}</b>
                  <span>{s.detail}</span>
                </li>
              ))}
            </ol>
          </figure>
        )}

        {facts.length > 0 && (
          <dl className="dossier__facts">
            {facts.map((f) => (
              <div key={f.k}>
                <dt className="k">{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
        )}

        {p.shots && (
          <div className="dossier__shots">
            {p.shots.map((s) => (
              <figure key={s.src}>
                <img src={s.src} alt={s.alt} width={s.width} height={s.height} loading="lazy" decoding="async" />
                <figcaption className="k">{s.caption}</figcaption>
              </figure>
            ))}
          </div>
        )}

        {(p.links || p.note) && (
          <footer className="dossier__links">
            {p.links?.map((l) => (
              <a key={l.href} href={l.href} {...ext}>
                {l.label} <span aria-hidden="true">↗</span>
              </a>
            ))}
            {p.note && <p className="k">{p.note}</p>}
          </footer>
        )}
      </article>
    </dialog>
  );
}
