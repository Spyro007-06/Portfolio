import { useRef } from 'react';
import { work, type Project, type ProjectId } from '../content';
import { Icon } from '../components/Icon';
import { FINE_POINTER, MOTION, gsap, revealLines, revealUp, useGSAP } from '../lib/motion';
import { Plate } from './plates';
import './work.css';

function ProjectEntry({ p, i }: { p: Project; i: number }) {
  const plate = (
    <div className="plate-frame">
      <div className="plate-move">
        <Plate id={p.id} />
        <span className="plate-grain grain" />
      </div>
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
