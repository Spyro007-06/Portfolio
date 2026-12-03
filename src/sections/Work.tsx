import { useRef } from 'react';
import { work, type Project } from '../content';
import { Icon } from '../components/Icon';
import { FINE_POINTER, MOTION, gsap, revealLines, revealUp, useGSAP } from '../lib/motion';
import { Plate } from './plates';
import './work.css';

function ProjectEntry({ p, i }: { p: Project; i: number }) {
  const plate = (
    <div className="plate-move">
      <Plate id={p.id} />
      <span className="plate-grain grain" />
    </div>
  );
  return (
    <li className={`project project--${p.id}`} id={`work-${p.id}`}>
      <article className="grid project__grid" aria-labelledby={`work-${p.id}-title`}>
        <div className="project__plate">
          {p.link ? (
            // Mouse shortcut to the same destination as the labelled link below; kept out of the tab order.
            <a href={p.link.href} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true" data-cursor="View source">
              {plate}
            </a>
          ) : (
            plate
          )}
        </div>

        <div className="project__text">
          <div className="project__head">
            <span className="project__index" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            <p className="project__meta">
              <span className="label">{p.category}</span>
              {p.year && <span className="label">{p.year}</span>}
            </p>
            <h3 id={`work-${p.id}-title`} className="display project__title">
              {p.title}
            </h3>
            <p className="serif project__kicker">{p.kicker}</p>
          </div>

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
            {p.link ? (
              <a className="btn btn--ghost project__cta" href={p.link.href} target="_blank" rel="noopener noreferrer" data-magnetic>
                {p.link.label} <Icon name="external" />
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            ) : (
              <p className="project__note">
                <Icon name="lock" />
                {p.note}
              </p>
            )}
          </div>
        </div>
      </article>
    </li>
  );
}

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
          const plate = project.querySelector('.project__plate')!;
          const move = project.querySelector('.plate-move')!;
          // Masked reveal: the plate opens upward while the illustration settles from a closer crop.
          gsap.set(move, { scale: 1.06 }); // just enough overscan for the ±2.5% drift below
          gsap
            .timeline({ scrollTrigger: { trigger: plate, start: 'top 85%', once: true } })
            .fromTo(plate, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut' })
            .from(move, { scale: 1.4, duration: 2, ease: 'expo.out' }, 0.15);
          // Depth while passing: the illustration travels a little slower than its frame.
          gsap.fromTo(move, { yPercent: -2.5 }, { yPercent: 2.5, ease: 'none', scrollTrigger: { trigger: plate, start: 'top bottom', end: 'bottom top', scrub: true } });

          revealLines(project.querySelector('.project__title')!);
          revealUp(project.querySelectorAll('.project__index, .project__meta, .project__kicker, .project__desc > *, .project__aside > *'), project.querySelector('.project__text') ?? project, {
            start: 'top 80%',
          });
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
    <section id="work" className="section work" data-theme="dark" aria-labelledby="work-title" ref={ref}>
      <div className="wrap">
        <header className="section-head">
          <span className="label">
            <span className="label__n">02</span> Work
          </span>
          <span className="label">{String(work.items.length).padStart(2, '0')} projects</span>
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
    </section>
  );
}
