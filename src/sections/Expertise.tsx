import { useRef } from 'react';
import { expertise, projectTitle, work } from '../content';
import { MOTION, gsap, revealLines, revealUp, sheetRise, useGSAP } from '../lib/motion';
import './expertise.css';

const skillCount = expertise.groups.reduce((n, g) => n + g.skills.length, 0);

export function Expertise() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const q = gsap.utils.selector(ref);
        sheetRise(ref.current!);
        revealLines(q('.expertise__title')[0]);
        revealUp(q('.expertise__intro > :not(h2)'), q('.expertise__intro')[0], { delay: 0.2 });
        q('.skill-group').forEach((group: Element) => {
          revealUp(group.querySelectorAll('.skill-group__head, .skill'), group, { stagger: 0.05, y: 18 });
        });
        revealUp(q('.tool'), q('.toolkit')[0], { stagger: 0.05 });
      });
    },
    { scope: ref },
  );

  return (
    <section id="expertise" className="section section--sheet expertise" data-theme="light" aria-labelledby="expertise-title" ref={ref}>
      <div className="sheet-bg" aria-hidden="true" />
      <div className="wrap">
        <header className="section-head">
          <span className="label">
            <span className="label__n">03</span> Expertise
          </span>
          <span className="label">
            {expertise.groups.length} groups · {skillCount} skills
          </span>
        </header>

        <div className="grid expertise__grid">
          <div className="expertise__intro">
            <h2 id="expertise-title" className="display expertise__title">
              {expertise.heading} <em className="serif accent-word">{expertise.accent}</em>
            </h2>
            <p className="body">{expertise.intro}</p>
            <div className="legend">
              <span className="label">Projects</span>
              <ul>
                {work.items.map((p) => (
                  <li key={p.id}>
                    <a className="legend__item" data-id={p.id} href={`#work-${p.id}`}>
                      {p.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="expertise__groups">
            {expertise.groups.map((g, gi) => (
              <div className="skill-group" key={g.name}>
                <h3 className="skill-group__head">
                  <span className="label">
                    <span className="label__n">{String.fromCharCode(65 + gi)}</span> {g.name}
                  </span>
                  <span className="label">{String(g.skills.length).padStart(2, '0')}</span>
                </h3>
                <ul>
                  {g.skills.map((s) => (
                    <li className="skill" key={s.name} data-used={s.usedIn?.join(' ')}>
                      <span className="skill__name">{s.name}</span>
                      <span className="skill__text">{s.text}</span>
                      {s.usedIn && (
                        <span className="skill__used">
                          <span className="visually-hidden">Used in: </span>
                          {s.usedIn.map((id) => projectTitle[id]).join(', ')}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="toolkit">
          <h3 className="label">{expertise.toolsLabel}</h3>
          <ul className="toolkit__list">
            {expertise.tools.map((t) => (
              <li className="tool" key={t.name}>
                <svg className="tool__mark" viewBox={t.viewBox ?? '0 0 24 24'} aria-hidden="true" focusable="false">
                  <path d={t.path} />
                </svg>
                <span className="tool__name">{t.name}</span>
                <span className="tool__role">{t.role}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
