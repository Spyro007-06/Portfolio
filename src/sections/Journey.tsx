import { useRef } from 'react';
import { journey } from '../content';
import { MOTION, SplitText, gsap, revealLines, revealUp, useGSAP } from '../lib/motion';
import { Swing } from '../components/Thread';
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

        q('.entry').forEach((entry: Element) => {
          revealUp(entry.querySelectorAll('.entry__mark, .entry__when, .entry__title, .entry__org, .entry__text, .entry__tags'), entry, { start: 'top 78%', stagger: 0.06 });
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
    },
    { scope: ref },
  );

  return (
    <section id="journey" className="section spined journey" data-theme="dark" aria-labelledby="journey-title" ref={ref}>
      <div className="wrap spine">
        <header className="chapter">
          <span className="node" data-thread="pass" aria-hidden="true" />
          <span className="chapter__n" aria-hidden="true">
            04
          </span>
          <span className="label">Journey</span>
          <span className="label chapter__aside">2025 — Present</span>
        </header>

        <div className="grid journey__intro">
          <h2 id="journey-title" className="display journey__title">
            {journey.heading} <em className="serif accent-word">{journey.accent}</em>
          </h2>
          <p className="body">{journey.intro}</p>
        </div>

        {/* The thread is the timeline: a bead on it at every milestone, lit as the reader reaches it. */}
        <ol className="timeline">
          {journey.entries.map((e) => (
            <li className={'featured' in e ? 'grid entry entry--featured' : 'grid entry'} key={e.title}>
              <span className="node" data-thread="bead" aria-hidden="true" />
              <p className="entry__mark" aria-hidden="true">
                {e.mark}
              </p>
              <div className="entry__body">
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
              </div>
            </li>
          ))}
        </ol>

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
      <Swing left="52%" z={150} />
    </section>
  );
}
