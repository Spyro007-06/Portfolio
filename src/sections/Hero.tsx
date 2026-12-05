import { useRef, type CSSProperties } from 'react';
import { hero, person } from '../content';
import { Icon } from '../components/Icon';
import { CoilArt } from '../components/Thread';
import { DESKTOP, MOTION, gsap, useGSAP } from '../lib/motion';
import './hero.css';

export function Hero() {
  const ref = useRef<HTMLElement>(null);

  // The hero is visible on first paint (its entrance is CSS). As the reader leaves it, the copy drifts up a little slower
  // than the page and dims, the facts clear first, and the coil stays where it is: it is the start of the thread.
  useGSAP(
    () => {
      gsap.matchMedia().add(`${MOTION} and ${DESKTOP}`, () => {
        gsap
          .timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true } })
          .to('.hero__copy', { yPercent: 14, autoAlpha: 0.25, duration: 1 }, 0)
          .to('.hero__facts, .hero__cue', { autoAlpha: 0, y: 24, duration: 0.25 }, 0);
      });
    },
    { scope: ref },
  );

  return (
    <section id="top" className="section hero" data-theme="dark" aria-labelledby="hero-title" ref={ref}>
      <div className="wrap hero__inner">
        <div className="hero__copy">
          <p className="serif hero__hello">{hero.hello}</p>
          <h1 id="hero-title" className="display hero__title">
            {hero.headline.map((line, i) => (
              <span className="hero__line" key={line} style={{ '--i': i } as CSSProperties}>
                <span>
                  {line}
                  {i === hero.headline.length - 1 && (
                    <>
                      {' '}
                      <em className="serif accent-word">{hero.accent}</em>
                    </>
                  )}
                </span>
                {/* keeps the accessible name "I build interfaces that feel alive." */}{' '}
              </span>
            ))}
          </h1>
          <p className="lead hero__lead">{hero.lead}</p>
          <div className="hero__actions">
            <a className="btn" href="#work" data-magnetic>
              See selected work <Icon name="down" />
            </a>
            <a className="btn btn--ghost" href="#contact" data-magnetic>
              Get in touch
            </a>
          </div>
        </div>

        {/* The thread's first form: a coil that funnels down into the single line the rest of the page hangs on. */}
        <div className="hero__coil" data-thread="coil" aria-hidden="true">
          <CoilArt className="hero__art" />
        </div>

        <p className="hero__cue" aria-hidden="true">
          <span className="hero__cue-line" />
          <span className="label">Follow the thread</span>
        </p>

        <dl className="hero__facts">
          {hero.facts.map((f) => (
            <div key={f.k}>
              <dt className="label">{f.k}</dt>
              <dd>{f.v}</dd>
            </div>
          ))}
          <div>
            <dt className="label">Status</dt>
            <dd className="hero__status">
              <span className="status-dot" aria-hidden="true" />
              {person.status}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
