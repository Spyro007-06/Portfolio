import { useRef, type CSSProperties } from 'react';
import { hero, person } from '../content';
import { Icon } from '../components/Icon';
import { DESKTOP, MOTION, gsap, useGSAP } from '../lib/motion';
import { Render } from '../components/Render';
import './hero.css';

export function Hero() {
  const ref = useRef<HTMLElement>(null);

  // The hero is visible on first paint (its entrance is CSS). Scroll only eases it away as the About sheet arrives.
  useGSAP(
    () => {
      gsap.matchMedia().add(`${MOTION} and ${DESKTOP}`, () => {
        gsap.to('.hero__inner', {
          yPercent: 16,
          autoAlpha: 0.2,
          ease: 'none',
          scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true },
        });
      });
    },
    { scope: ref },
  );

  return (
    <section id="top" className="section section--stage hero" data-theme="dark" aria-labelledby="hero-title" ref={ref}>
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

        <Render name="hero" className="hero__render" />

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
