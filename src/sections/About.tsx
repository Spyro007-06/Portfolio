import { useRef } from 'react';
import { about, person } from '../content';
import { MOTION, SplitText, gsap, revealLines, revealUp, sheetRise, useGSAP } from '../lib/motion';
import './about.css';

export function About() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const q = gsap.utils.selector(ref);
        sheetRise(ref.current!);
        revealLines(q('.about__statement')[0]);
        gsap.from(q('.spectrum-rule'), {
          scaleX: 0,
          duration: 1.6,
          ease: 'expo.inOut',
          scrollTrigger: { trigger: q('.spectrum-rule')[0], start: 'top 90%', once: true },
        });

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
        revealUp(q('.principle'), q('.about__principles')[0], { stagger: 0.09 });
        revealUp(q('.about__interests > div'), q('.about__interests')[0], { stagger: 0.12 });
      });
    },
    { scope: ref },
  );

  return (
    <section id="about" className="section section--sheet about" data-theme="light" aria-labelledby="about-title" ref={ref}>
      <div className="sheet-bg" data-paper aria-hidden="true" />
      <div className="wrap">
        <div className="about__top">
          {/* Awakening: the sculpture opens in the space right of the statement. */}
          <div className="core-slot about__core" data-core="1" data-core-after=".section-head" data-core-beside=".about__statement" aria-hidden="true" />
          <header className="section-head">
            <span className="label">
              <span className="label__n">01</span> About
            </span>
            <span className="label">
              {person.location} · {person.coords}
            </span>
          </header>

          <h2 id="about-title" className="display about__statement">
            {about.statement} <em className="serif accent-word">{about.accent}</em>
          </h2>
        </div>
        <div className="spectrum-rule" aria-hidden="true" />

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

        <div className="about__principles">
          <h3 className="label">How I work</h3>
          <ol className="grid">
            {about.principles.map((p, i) => (
              <li className="principle" key={p.title}>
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
    </section>
  );
}
