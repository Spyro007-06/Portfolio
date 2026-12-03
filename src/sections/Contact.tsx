import { useEffect, useRef, useState } from 'react';
import { contact, person } from '../content';
import { Icon } from '../components/Icon';
import { Render } from '../components/Render';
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
        revealUp(q('.contact__body, .contact__email, .contact__links li, .contact__facts > div'), q('.contact__main')[0], { start: 'top 55%', delay: 0.3 });
      });
    },
    { scope: ref },
  );

  return (
    <section id="contact" className="section section--stage contact" data-theme="dark" aria-labelledby="contact-title" ref={ref}>
      <div className="wrap">
        <header className="section-head">
          <span className="label">
            <span className="label__n">05</span> {contact.label}
          </span>
          <span className="label">
            Local time {time ? `${time} IST` : 'IST'}
          </span>
        </header>

        <div className="grid contact__grid">
          <Render name="contact" className="contact__render" />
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

            <ul className="contact__links">
              <li>
                <a className="btn btn--ghost" href={person.github.href} target="_blank" rel="noopener noreferrer" data-magnetic>
                  <Icon name="github" /> GitHub <span className="contact__handle">{person.github.handle}</span>
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </li>
              <li>
                <a className="btn btn--ghost" href={person.linkedin.href} target="_blank" rel="noopener noreferrer" data-magnetic>
                  <Icon name="linkedin" /> LinkedIn <span className="contact__handle">{person.linkedin.handle}</span>
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </li>
              <li>
                <a className="btn btn--ghost" href={person.resume} data-magnetic>
                  <Icon name="mail" /> Request résumé
                </a>
              </li>
            </ul>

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
