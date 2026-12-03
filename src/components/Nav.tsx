import { useEffect, useRef, useState } from 'react';
import { person, sections } from '../content';
import { ScrollTrigger, lockScroll } from '../lib/motion';

export function Nav() {
  const navRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  // Theme, active link, solid background and hide-on-scroll are written straight to the DOM: no re-render per scroll.
  useEffect(() => {
    const nav = navRef.current!;
    const triggers: ScrollTrigger[] = [];

    document.querySelectorAll<HTMLElement>('main > section[data-theme], footer[data-theme]').forEach((section) => {
      triggers.push(
        ScrollTrigger.create({
          trigger: section,
          start: 'top 36px',
          end: 'bottom 36px',
          onToggle: (self) => self.isActive && nav.setAttribute('data-theme', section.dataset.theme!),
        }),
      );
      if (!section.id) return;
      triggers.push(
        ScrollTrigger.create({
          trigger: section,
          start: 'top 50%',
          end: 'bottom 50%',
          onToggle: (self) => {
            nav.querySelectorAll(`a[href="#${section.id}"]`).forEach((a) => a.setAttribute('aria-current', String(self.isActive)));
          },
        }),
      );
    });

    triggers.push(
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          const y = self.scroll();
          nav.classList.toggle('is-solid', y > 40);
          // Hide while reading downwards, return the moment the reader scrolls back up.
          nav.classList.toggle('is-hidden', y > window.innerHeight * 0.6 && self.direction === 1 && !nav.contains(document.activeElement));
        },
      }),
    );

    return () => triggers.forEach((t) => t.kill());
  }, []);

  useEffect(() => {
    if (!open) return;
    const toggle = toggleRef.current;
    const page = [document.getElementById('main'), document.querySelector('footer')];
    page.forEach((el) => el?.setAttribute('inert', ''));
    lockScroll(true);
    navRef.current?.querySelector<HTMLElement>('.menu a')?.focus();
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    const close = () => setOpen(false);
    const desktop = matchMedia('(min-width: 1024px)');
    document.addEventListener('keydown', onKey);
    desktop.addEventListener('change', close);
    return () => {
      page.forEach((el) => el?.removeAttribute('inert'));
      lockScroll(false);
      document.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', close);
      toggle?.focus();
    };
  }, [open]);

  return (
    <header className="nav" data-theme="dark" data-open={open || undefined} ref={navRef}>
      <div className="wrap nav__inner">
        <a className="brand" href="#top" aria-label={`${person.name}, back to top`} data-magnetic>
          <span className="brand__mark" aria-hidden="true">
            {person.initials}
          </span>
          <span>{person.name}</span>
          <span className="brand__role">{person.role}</span>
        </a>

        <nav aria-label="Sections">
          <ul className="nav__links">
            {sections.map((s) => (
              <li key={s.id}>
                <a className="nav__link" href={`#${s.id}`}>
                  <span data-text={s.label}>{s.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="nav__end">
          <span className="nav__status">
            <span className="status-dot" aria-hidden="true" />
            {person.status}
          </span>
          <a className="btn" href="#contact" data-magnetic>
            Let’s talk
          </a>
          <button
            ref={toggleRef}
            className="nav__toggle"
            type="button"
            aria-expanded={open}
            aria-controls="menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? 'Close' : 'Menu'}
            <span className="nav__toggle-bars" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div id="menu" className={`menu${open ? ' is-open' : ''}`} data-theme="dark" onClick={(e) => (e.target as Element).closest('a') && setOpen(false)}>
        <ul className="menu__links">
          {sections.map((s, i) => (
            <li key={s.id}>
              <a href={`#${s.id}`}>
                <span>{String(i + 2).padStart(2, '0')}</span>
                {s.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="menu__foot">
          <a className="ulink" href={`mailto:${person.email}`}>
            {person.email}
          </a>
          <span>
            {person.location} · {person.status}
          </span>
        </div>
      </div>
    </header>
  );
}
