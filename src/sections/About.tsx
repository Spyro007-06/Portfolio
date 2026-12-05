import { useRef } from 'react';
import { about, person } from '../content';
import { MOTION, SplitText, gsap, revealLines, revealUp, useGSAP } from '../lib/motion';
import { Swing } from '../components/Thread';
import './about.css';

export function About() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const q = gsap.utils.selector(ref);
        revealLines(q('.about__statement')[0]);

        // The lead is read at scroll speed: each word comes up to full ink as the reader reaches it.
        const lead = q('.about__lead')[0];
        SplitText.create(lead, {
          type: 'words',
          autoSplit: true,
          onSplit: (self) =>
            gsap.fromTo(
              self.words,
              { opacity: 0.16 },
              { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: lead, start: 'top 82%', end: 'bottom 52%', scrub: true } },
            ),
        });

        revealUp(q('.about__body > *'), q('.about__body')[0]);
        q('.principle').forEach((p: Element) => revealUp(p.querySelectorAll('.principle__n, .principle__title, .principle__text'), p, { start: 'top 80%' }));
        revealUp(q('.about__interests > div'), q('.about__interests')[0], { stagger: 0.12 });
      });
    },
    { scope: ref },
  );

  return (
    <section id="about" className="section spined about" data-theme="dark" aria-labelledby="about-title" ref={ref}>
      <div className="wrap spine">
        <header className="chapter">
          <span className="node" data-thread="pass" aria-hidden="true" />
          <span className="chapter__n" aria-hidden="true">
            01
          </span>
          <span className="label">About</span>
          <span className="label chapter__aside">
            {person.location} · {person.coords}
          </span>
        </header>

        <h2 id="about-title" className="display about__statement">
          {about.statement} <em className="serif accent-word">{about.accent}</em>
        </h2>

        <div className="grid about__intro">
          <div className="about__lead-col">
            <span className="label">Who I am</span>
            <p className="about__lead">{about.lead}</p>
          </div>
          <div className="about__body">
            {about.body.map((p) => (
              <p className="body" key={p.slice(0, 24)}>
                {p}
              </p>
            ))}
          </div>
        </div>

        {/* Each principle is a stitch: the thread loops once round its number. */}
        <div className="about__principles">
          <h3 className="label">How I work</h3>
          <ol>
            {about.principles.map((p, i) => (
              <li className="grid principle" key={p.title}>
                <span className="node node--loop" data-thread="loop" data-phase={0.5 + i * 0.85} aria-hidden="true" />
                <span className="principle__n" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h4 className="principle__title">{p.title}</h4>
                <p className="principle__text">{p.text}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="grid about__interests">
          <div>
            <h3 className="label">What I like building</h3>
            <ul className="about__building">
              {about.building.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="label">Currently exploring</h3>
            <ul className="about__exploring">
              {about.exploring.map((b) => (
                <li className="chip" key={b}>
                  {b}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <Swing left="46%" z={170} />
    </section>
  );
}
