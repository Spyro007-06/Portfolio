import { useRef, type CSSProperties } from 'react';
import { work, type Project, type ProjectId } from '../content';
import { Icon } from '../components/Icon';
import { FINE_POINTER, MOTION, gsap, revealLines, revealUp, useGSAP } from '../lib/motion';
import { Plate } from './plates';
import { Swing } from '../components/Thread';
import './work.css';

/** Plate proportions follow each illustration: panoramas run the full width with the text below; the rest sit beside
 *  their text, alternating sides down the list. */
const WIDE: ProjectId[] = ['voice', 'agri'];

function ProjectEntry({ p, i }: { p: Project; i: number }) {
  const primary = p.links?.[0];
  const plate = (
    <div className="plate-frame">
      <div className="plate-move">
        <Plate id={p.id} />
        <span className="plate-grain grain" />
      </div>
    </div>
  );
  const layout = WIDE.includes(p.id) ? 'wide' : i % 2 ? 'right' : 'left';
  return (
    <li className={`project project--${p.id} project--${layout}`} id={`work-${p.id}`}>
      <article aria-labelledby={`work-${p.id}-title`}>
        <header className="project__head">
          {/* A station on the spine: the thread loops once round the project's number. */}
          <span className="node node--loop" data-thread="loop" data-phase={0.9 + i * 1.1} aria-hidden="true" />
          <span className="project__index" aria-hidden="true">
            {String(i + 1).padStart(2, '0')}
          </span>
          <div className="project__name">
            <p className="project__meta">
              <span className="label">{p.category}</span>
              {p.year && <span className="label">{p.year}</span>}
            </p>
            <h3 id={`work-${p.id}-title`} className="display project__title">
              {p.title}
            </h3>
          </div>
          <p className="serif project__kicker">{p.kicker}</p>
        </header>

        <div className="grid project__body">
          <div className="project__plate">
            {primary ? (
              // Mouse shortcut to the same destination as the labelled link below; kept out of the tab order.
              <a href={primary.href} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true" data-cursor={primary.href.includes('github.com') ? 'View source' : 'Open app'}>
                {plate}
              </a>
            ) : (
              plate
            )}
          </div>

          <div className="project__text">
            <div className="project__desc">
              <p className="body">{p.summary}</p>
              {p.body && <p className="body">{p.body}</p>}
            </div>

            <div className="project__aside">
              <dl className="project__facts">
                {p.flow && (
                  <div>
                    <dt className="label">{p.flow.label}</dt>
                    <dd>
                      <ol className="flow">
                        {p.flow.steps.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ol>
                    </dd>
                  </div>
                )}
                {p.list && (
                  <div>
                    <dt className="label">{p.list.label}</dt>
                    <dd>
                      <ul className="tags">
                        {p.list.items.map((s) => (
                          <li className="chip" key={s}>
                            {s}
                          </li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                )}
                {p.stack && (
                  <div>
                    <dt className="label">{p.stack.label}</dt>
                    <dd className="project__stack">{p.stack.items.join(' · ')}</dd>
                  </div>
                )}
              </dl>
              {p.links && (
                <div className="project__links">
                  {p.links.map((l, n) => (
                    <a
                      key={l.href}
                      className={n === 0 ? 'btn btn--ghost project__cta' : 'ulink project__more'}
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-magnetic={n === 0 || undefined}
                    >
                      {l.label} {n === 0 ? <Icon name="external" /> : <span aria-hidden="true">↗</span>}
                      <span className="visually-hidden"> (opens in a new tab)</span>
                    </a>
                  ))}
                </div>
              )}
              {p.note && (
                <p className="project__note">
                  {!p.links && <Icon name="lock" />}
                  {p.note}
                </p>
              )}
            </div>
          </div>
        </div>

        <CaseStudy p={p} />
      </article>
    </li>
  );
}

/** The case study under each project: the problem, the approach, what is under the hood, the architecture and,
 *  where they exist, real screens. Renders nothing for a project with no verified detail to tell. */
function CaseStudy({ p }: { p: Project }) {
  if (!p.problem && !p.arch && !p.shots) return null;
  return (
    <div className={`case${p.shots ? ' case--shots' : ''}`}>
      <dl className="case__text">
        {p.problem && (
          <div className="case__block">
            <dt className="label">The problem</dt>
            <dd className="body">{p.problem}</dd>
          </div>
        )}
        {p.approach && (
          <div className="case__block">
            <dt className="label">The approach</dt>
            <dd className="body">{p.approach}</dd>
          </div>
        )}
        {p.details && (
          <div className="case__block">
            <dt className="label">Under the hood</dt>
            <dd>
              <ul className="case__details">
                {p.details.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
              {p.role && <p className="case__role">{p.role}</p>}
            </dd>
          </div>
        )}
      </dl>

      {p.shots && (
        <div className="case__shots">
          {p.shots.map((s) => (
            <figure className="shot" key={s.src}>
              <a className="shot__frame" href={s.src} target="_blank" rel="noopener noreferrer">
                <img src={s.src} alt={s.alt} width={s.width} height={s.height} loading="lazy" decoding="async" />
                <span className="visually-hidden"> (full-size screenshot, opens in a new tab)</span>
              </a>
              <figcaption className="label">{s.caption}</figcaption>
            </figure>
          ))}
        </div>
      )}

      {p.arch && (
        <figure className="arch">
          <figcaption className="label">{p.arch.label}</figcaption>
          <ol className="arch__steps" style={{ '--n': p.arch.steps.length } as CSSProperties}>
            {p.arch.steps.map((s, n) => (
              <li className="arch__step" key={s.name}>
                <span className="arch__n" aria-hidden="true">
                  {String(n + 1).padStart(2, '0')}
                </span>
                <span className="arch__name">{s.name}</span>
                <span className="arch__detail">{s.detail}</span>
              </li>
            ))}
          </ol>
        </figure>
      )}
    </div>
  );
}

/** After the frame opens, each plate assembles in its own way, in the terms of what it shows. */
const SIGNATURES: Record<ProjectId, (q: (s: string) => Element[], tl: gsap.core.Timeline) => void> = {
  // The month builds day by day; then the "buy today" month stands up in front of it.
  finance: (q, tl) => tl.from(q('[data-anim="col"]'), { scaleY: 0, transformOrigin: '50% 100%', duration: 0.9, ease: 'expo.out', stagger: 0.022 }, 0.35),
  // The question spreads from the microphone, the waveform swells from its centre, the indexes and ranked rows follow.
  voice: (q, tl) =>
    tl
      .from(q('[data-anim="ring"]'), { x: -36, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.06 }, 0.3)
      .from(q('[data-anim="bars"] rect'), { scaleY: 0, transformOrigin: '50% 50%', duration: 0.8, ease: 'expo.out', stagger: { each: 0.014, from: 'center' } }, 0.4)
      .from(q('[data-anim="slab"]'), { y: -22, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.12 }, 0.7)
      .from(q('[data-anim="row"]'), { x: -18, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.07 }, 0.9),
  // The templates fan out from one stack; the profile frame turns into place over them.
  goa: (q, tl) =>
    tl
      .from(q('[data-anim="fan"]'), { rotation: (_: number, el: Element) => -Number((el as HTMLElement).dataset.angle), transformOrigin: '50% 100%', y: 30, duration: 1.5, ease: 'expo.out', stagger: 0.08 }, 0.3)
      .from(q('[data-anim="pfp"]'), { rotation: -50, scale: 0.7, opacity: 0, transformOrigin: '50% 50%', duration: 1.3, ease: 'expo.out' }, 0.6),
  // The music rises behind the record, from the middle out; the loop closes around it.
  music: (q, tl) =>
    tl
      .from(q('[data-anim="crown"] line'), { scaleY: 0, transformOrigin: '50% 100%', duration: 0.9, ease: 'expo.out', stagger: { each: 0.012, from: 'center' } }, 0.35)
      .from(q('[data-anim="orbit"]'), { opacity: 0, duration: 1, ease: 'power2.out', stagger: 0.2 }, 0.6),
  // Each step is set down after the one below it, then the climb is drawn across them.
  placement: (q, tl) =>
    tl
      .from(q('[data-anim="rise"]'), { y: 70, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.16 }, 0.3)
      .from(q('[data-anim="climb"]'), { opacity: 0, duration: 0.8 }, 0.95),
  // The terrain builds up terrace by terrace; the pins drop onto it.
  agri: (q, tl) =>
    tl
      .from(q('[data-anim="contour"]'), { y: 16, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.03 }, 0.3)
      .from(q('[data-anim="pin"]'), { y: -34, opacity: 0, duration: 0.9, ease: 'back.out(2)', stagger: 0.12 }, 0.85),
};

export function Work() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(ref);
      const mm = gsap.matchMedia();

      mm.add(MOTION, () => {
        revealLines(q('.work__title')[0]);
        revealUp(q('.work__intro > *'), q('.work__intro')[0], { delay: 0.2 });

        q('.project').forEach((project: HTMLElement) => {
          const plate = project.querySelector<HTMLElement>('.project__plate')!;
          const frame = plate.querySelector('.plate-frame')!;
          const move = plate.querySelector('.plate-move')!;
          const id = project.id.replace('work-', '') as ProjectId;
          // Masked reveal: the frame opens upward and its shadow on the wall deepens with it, while the illustration
          // settles from a closer crop and assembles in its own way.
          gsap.set(move, { scale: 1.06 }); // just enough overscan for the ±2.5% drift below
          const tl = gsap
            .timeline({ scrollTrigger: { trigger: plate, start: 'top 85%', once: true }, onComplete: () => plate.classList.add('is-ready') })
            .fromTo(frame, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut' })
            .fromTo(plate, { '--lift': 0 }, { '--lift': 1, duration: 1.5, ease: 'expo.inOut' }, 0)
            .from(move, { scale: 1.3, duration: 2, ease: 'expo.out' }, 0.15);
          SIGNATURES[id]((sel) => Array.from(plate.querySelectorAll(sel)), tl);
          // Depth while passing: the illustration travels a little slower than its frame.
          gsap.fromTo(move, { yPercent: -2.5 }, { yPercent: 2.5, ease: 'none', scrollTrigger: { trigger: plate, start: 'top bottom', end: 'bottom top', scrub: true } });

          // The case study arrives a group at a time (on a phone it is several screens tall); the architecture's rail is
          // drawn through its steps as they land.
          project.querySelectorAll<HTMLElement>('.case__text, .case__shots, .arch').forEach((group) => {
            revealUp(group.matches('.arch') ? group.querySelectorAll('figcaption, .arch__step') : group.children, group, { start: 'top 88%' });
          });
          const rail = project.querySelector('.arch__steps');
          if (rail) gsap.fromTo(rail, { '--rail': 0 }, { '--rail': 1, duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: rail, start: 'top 88%', once: true } });

          revealLines(project.querySelector('.project__title')!);
          revealUp(project.querySelectorAll('.project__index, .project__meta, .project__kicker'), project.querySelector('.project__head')!, { start: 'top 80%' });
          revealUp(project.querySelectorAll('.project__desc > *, .project__aside > *'), project.querySelector('.project__text')!, { start: 'top 82%' });
        });
      });

      // Hovering a plate separates its layers: each drifts toward the pointer by its own depth.
      mm.add(`${MOTION} and ${FINE_POINTER}`, () => {
        const off: (() => void)[] = [];
        q('.project__plate').forEach((plate: HTMLElement) => {
          const layers = Array.from(plate.querySelectorAll<SVGGElement>('g[data-depth]')).map((g) => ({
            depth: Number(g.dataset.depth),
            x: gsap.quickTo(g, 'x', { duration: 0.9, ease: 'power3' }),
            y: gsap.quickTo(g, 'y', { duration: 0.9, ease: 'power3' }),
          }));
          const move = (event: PointerEvent) => {
            if (!plate.classList.contains('is-ready')) return; // its layers are still assembling
            const r = plate.getBoundingClientRect();
            const nx = (event.clientX - r.left) / r.width - 0.5;
            const ny = (event.clientY - r.top) / r.height - 0.5;
            layers.forEach((l) => {
              l.x(nx * l.depth * 34);
              l.y(ny * l.depth * 24);
            });
          };
          const leave = () => layers.forEach((l) => (l.x(0), l.y(0)));
          plate.addEventListener('pointermove', move);
          plate.addEventListener('pointerleave', leave);
          off.push(() => {
            plate.removeEventListener('pointermove', move);
            plate.removeEventListener('pointerleave', leave);
          });
        });
        return () => off.forEach((f) => f());
      });
    },
    { scope: ref },
  );

  return (
    <section id="work" className="section spined work" data-theme="dark" aria-labelledby="work-title" ref={ref}>
      <div className="wrap spine">
        <header className="chapter">
          <span className="node" data-thread="pass" aria-hidden="true" />
          <span className="chapter__n" aria-hidden="true">
            02
          </span>
          <span className="label">Work</span>
          <span className="label chapter__aside">{String(work.items.length).padStart(2, '0')} projects</span>
        </header>

        <div className="grid work__intro-grid">
          <h2 id="work-title" className="display work__title">
            Selected <em className="serif accent-word">work</em>
          </h2>
          <div className="work__intro">
            <p className="body">{work.intro}</p>
            <a className="ulink work__all" href={work.all.href} target="_blank" rel="noopener noreferrer">
              {work.all.label} <span aria-hidden="true">↗</span>
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </div>
        </div>

        <ol className="work__list">
          {work.items.map((p, i) => (
            <ProjectEntry p={p} i={i} key={p.id} />
          ))}
        </ol>
      </div>
      <Swing left="58%" z={190} />
    </section>
  );
}
