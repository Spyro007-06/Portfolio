import { useRef } from 'react';
import { expertise, projectTitle, work, type Skill } from '../content';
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
      });
    },
    { scope: ref },
  );

  return (
    <section id="expertise" className="section section--sheet expertise" data-theme="light" aria-labelledby="expertise-title" ref={ref}>
      <div className="sheet-bg" data-paper aria-hidden="true" />
      <div className="wrap">
        <header className="section-head">
          <span className="label">
            <span className="label__n">03</span> Expertise
          </span>
          <span className="label">
            {expertise.groups.length} groups · {skillCount} skills
          </span>
        </header>

        {/* Complexity: a band of open paper where the sculpture comes fully apart before the list begins. */}
        <div className="core-slot expertise__core" data-core="3" data-core-fit="0.66" aria-hidden="true">
          <img className="core-slot__still" src="/renders/core-complexity.webp" width={720} height={720} alt="" loading="lazy" decoding="async" />
        </div>

        <div className="grid expertise__grid">
          {/* Still Complexity, turned another way: it keeps to the column under the sticky intro while the list is read. */}
          <div className="core-slot expertise__follow" data-core="3" data-core-variant="2" data-core-after=".expertise__intro" aria-hidden="true" />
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
                  {g.skills.map((s: Skill) => (
                    <li className="skill" key={s.name} data-used={s.usedIn?.join(' ')}>
                      <span className="skill__name">
                        {/* Every name keeps the mark's slot, so names line up whether or not they have one. */}
                        <svg className="skill__mark" viewBox={s.mark?.viewBox ?? '0 0 24 24'} aria-hidden="true" focusable="false">
                          {s.mark && <path d={s.mark.path} />}
                        </svg>
                        {s.name}
                      </span>
                      <span className="skill__about">
                        <span className="skill__text">{s.text}</span>
                        {s.usedIn && (
                          <span className="skill__used">
                            <span className="skill__used-label">Used in</span>
                            {s.usedIn.map((id) => (
                              <span className="skill__project" key={id}>
                                {projectTitle[id]}
                              </span>
                            ))}
                          </span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
