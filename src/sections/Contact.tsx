import { useEffect, useRef, useState } from 'react';
import { contact, person } from '../content';
import { Icon } from '../components/Icon';
import { KnotArt } from '../components/Thread';
import { MOTION, gsap, revealLines, revealUp, useGSAP } from '../lib/motion';
import './contact.css';

const timeFormat = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });

export function Contact() {
  const ref = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  const [time, setTime] = useState('');

  // Rendered after hydration only: the server cannot know the visitor's "now".
  useEffect(() => {
    const tick = () => setTime(timeFormat.format(new Date()));
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 2400);
    return () => window.clearTimeout(id);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(person.email);
      setCopied(true);
    } catch {
      // Clipboard blocked (permissions, insecure context): the mailto link beside it still works.
    }
  };

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const q = gsap.utils.selector(ref);
        revealLines(q('.contact__title')[0], { stagger: 0.1 });
        revealUp(q('.contact__body, .contact__email, .channel, .contact__resume, .contact__facts > div'), q('.contact__main')[0], { start: 'top 55%', delay: 0.3 });
      });
    },
    { scope: ref },
  );

  return (
    <section id="contact" className="section spined contact" data-theme="dark" aria-labelledby="contact-title" ref={ref}>
      <div className="wrap spine">
        <header className="chapter">
          <span className="node" data-thread="pass" aria-hidden="true" />
          <span className="chapter__n" aria-hidden="true">
            05
          </span>
          <span className="label">{contact.label}</span>
          <span className="label chapter__aside">Local time {time ? `${time} IST` : 'IST'}</span>
          {/* Under the head's rule the thread swings out of the lane toward the knot. */}
          <span className="node node--swoop" data-thread="pass" data-z="120" aria-hidden="true" />
        </header>

        <div className="grid contact__grid">
          {/* Where the thread ends: tied off in a knot beside the invitation. */}
          <div className="contact__knot" data-thread="knot" aria-hidden="true">
            <KnotArt className="contact__art" />
          </div>
          <div className="contact__main">
            <h2 id="contact-title" className="display contact__title">
              {contact.heading.map((l) => (
                <span key={l}>{l} </span>
              ))}
              <em className="serif accent-word">{contact.accent}</em>
            </h2>
            <p className="lead contact__body">{contact.body}</p>

            <div className="contact__email">
              <a className="contact__mail" href={`mailto:${person.email}`} data-magnetic>
                <span className="contact__mail-text">{person.email}</span>
                <Icon name="arrow" />
              </a>
              <button className="contact__copy" type="button" onClick={copy} aria-label="Copy email address">
                <Icon name={copied ? 'check' : 'copy'} />
                <span aria-hidden="true">{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <span className="visually-hidden" role="status">
                {copied ? 'Email address copied to clipboard' : ''}
              </span>
            </div>

            {/* GitHub and LinkedIn get the email's weight: one full row each, the handle large. */}
            <ul className="contact__channels">
              {(
                [
                  { name: 'GitHub', icon: 'github', ...person.github },
                  { name: 'LinkedIn', icon: 'linkedin', ...person.linkedin },
                ] as const
              ).map((c) => (
                <li key={c.name}>
                  <a className="channel" href={c.href} target="_blank" rel="noopener noreferrer">
                    <span className="label channel__name">
                      <Icon name={c.icon} /> {c.name}
                    </span>
                    <span className="channel__handle">{c.handle}</span>
                    <Icon name="external" />
                    <span className="visually-hidden"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>

            <p className="contact__resume">
              <a className="btn btn--ghost" href={person.resume} data-magnetic>
                <Icon name="mail" /> Request résumé
              </a>
            </p>

            <dl className="contact__facts">
              <div>
                <dt className="label">Based</dt>
                <dd>{person.location}</dd>
              </div>
              <div>
                <dt className="label">Status</dt>
                <dd className="contact__status">
                  <span className="status-dot" aria-hidden="true" />
                  {person.status}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="footer" data-theme="dark">
      <div className="wrap footer__inner">
        <p className="footer__made">{contact.footer}</p>
        <p>{contact.copyright}</p>
        <a className="ulink" href="#top">
          Back to top <span aria-hidden="true">↑</span>
        </a>
      </div>
    </footer>
  );
}
