import { useRef } from 'react';
import { expertise, projectTitle, work, type Skill } from '../content';
import { MOTION, gsap, revealLines, revealUp, useGSAP } from '../lib/motion';
import { Swing } from '../components/Thread';
import './expertise.css';

const skillCount = expertise.groups.reduce((n, g) => n + g.skills.length, 0);

export function Expertise() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const q = gsap.utils.selector(ref);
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
    <section id="expertise" className="section spined expertise" data-theme="dark" aria-labelledby="expertise-title" ref={ref}>
      <div className="wrap spine">
        <header className="chapter">
          <span className="node" data-thread="pass" aria-hidden="true" />
          <span className="chapter__n" aria-hidden="true">
            03
          </span>
          <span className="label">Expertise</span>
          <span className="label chapter__aside">
            {expertise.groups.length} groups · {skillCount} skills
          </span>
        </header>

        <div className="grid expertise__grid">
          {/* Down the lane beside the skills, the thread parts into three strands and braids: frontend, AI, systems. */}
          <span className="node node--braid" data-thread="braid" aria-hidden="true" />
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
      <Swing left="40%" z={160} />
    </section>
  );
}
