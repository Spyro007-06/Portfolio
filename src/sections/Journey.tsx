import { useRef } from 'react';
import { journey } from '../content';
import { DESKTOP, MOTION, ScrollTrigger, SplitText, gsap, revealLines, revealUp, useGSAP } from '../lib/motion';
import './journey.css';

export function Journey() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(ref);
      const mm = gsap.matchMedia();

      mm.add(MOTION, () => {
        revealLines(q('.journey__title')[0]);
        revealUp(q('.journey__intro > p'), q('.journey__intro')[0], { delay: 0.2 });

        // The timeline's spine is drawn by the reader's progress through it.
        gsap.fromTo(
          q('.timeline__progress'),
          { scaleY: 0 },
          { scaleY: 1, ease: 'none', scrollTrigger: { trigger: q('.timeline')[0], start: 'top 65%', end: 'bottom 65%', scrub: true } },
        );
        q('.entry').forEach((entry: Element) => {
          revealUp(entry.querySelectorAll('.entry__when, .entry__title, .entry__org, .entry__text, .entry__tags'), entry, { start: 'top 78%', stagger: 0.06 });
        });

        // Beyond code: five short sentences light up in reading order as they cross the middle of the screen.
        const beyond = q('.beyond__lines')[0];
        SplitText.create(beyond, {
          type: 'words',
          autoSplit: true,
          onSplit: (self) =>
            gsap.fromTo(
              self.words,
              { opacity: 0.14 },
              { opacity: 1, ease: 'none', stagger: 0.12, scrollTrigger: { trigger: beyond, start: 'top 78%', end: 'bottom 55%', scrub: true } },
            ),
        });
      });

      // Desktop: the sticky marker shows the year of whichever entry is being read.
      mm.add(`${MOTION} and ${DESKTOP}`, () => {
        const marker = q('.journey__mark-value')[0] as HTMLElement;
        const set = (text: string) => {
          if (marker.textContent === text) return;
          gsap.timeline()
            .to(marker, { yPercent: -60, autoAlpha: 0, duration: 0.25, ease: 'power2.in' })
            .add(() => {
              marker.textContent = text;
            })
            .fromTo(marker, { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.5, ease: 'expo.out' });
        };
        const triggers = q('.entry').map((entry: HTMLElement) =>
          ScrollTrigger.create({
            trigger: entry,
            start: 'top 55%',
            end: 'bottom 55%',
            onToggle: (self) => self.isActive && set(entry.dataset.mark!),
          }),
        );
        return () => triggers.forEach((t: ScrollTrigger) => t.kill());
      });
    },
    { scope: ref },
  );

  return (
    <section id="journey" className="section journey" data-theme="dark" aria-labelledby="journey-title" ref={ref}>
      <div className="backdrop" data-paper aria-hidden="true" />
      <div className="wrap">
        <header className="section-head">
          <span className="label">
            <span className="label__n">04</span> Journey
          </span>
          <span className="label">2025 — Present</span>
        </header>

        <div className="grid journey__grid">
          {/* Evolution: the sculpture keeps to the column under the sticky intro while the timeline is read. */}
          <div className="core-slot journey__core" data-core="4" data-core-after=".journey__intro" aria-hidden="true" />
          <div className="journey__intro">
            <h2 id="journey-title" className="display journey__title">
              {journey.heading} <em className="serif accent-word">{journey.accent}</em>
            </h2>
            <p className="body">{journey.intro}</p>
            <p className="journey__mark" aria-hidden="true">
              <span className="journey__mark-value">{journey.entries[0].mark}</span>
            </p>
          </div>

          <div className="timeline">
            <span className="timeline__spine" aria-hidden="true">
              <span className="timeline__progress" />
            </span>
            <ol>
            {journey.entries.map((e) => (
              <li className={'featured' in e ? 'entry entry--featured' : 'entry'} key={e.title} data-mark={e.mark}>
                <p className="entry__when">
                  <span className="label">{e.when}</span>
                  <span className="chip">{e.kind}</span>
                  {'featured' in e && <span className="label entry__now">Current role</span>}
                </p>
                <h3 className="display entry__title">{e.title}</h3>
                {e.org && <p className="serif entry__org">{e.org}</p>}
                {e.text && <p className="body entry__text">{e.text}</p>}
                {e.tags && (
                  <ul className="entry__tags">
                    {e.tags.map((t) => (
                      <li className="chip" key={t}>
                        {t}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
            </ol>
          </div>
        </div>

        <div className="beyond">
          <h3 className="label">{journey.beyondLabel}</h3>
          <p className="body beyond__lead">{journey.beyondLead}</p>
          <p className="display beyond__lines">
            {journey.beyond.map((line, i) => (
              <span key={line}>
                {i === journey.beyond.length - 1 ? <em className="serif accent-word">{line}</em> : line}{' '}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
