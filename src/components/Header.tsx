// The menu's chapters, numbered as the chapters they lead to, so the bar readout and chapter tags agree.
const LINKS = [
  ["/#about", "Introduction", "02"],
  ["/#work", "Work", "03"],
  ["/#capabilities", "Capabilities", "04"],
  ["/#approach", "Approach", "05"],
  ["/#proof", "Proof", "06"],
  ["/#contact", "Contact", "07"],
] as const;

/**
 * The bar, a dashboard: name, what this is, the chapter in view (progress.ts fills .bar-n / .bar-label from each
 * section's data-chapter, and .bar-pct with the scroll percentage), a call to action and the menu.
 */
export default function Header({ name, current }: { name: string; current?: string }) {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="bar">
        <a className="bar-mark" href="/#top" data-nav aria-label={`${name}, home`}>
          {name.toUpperCase()}<span className="bar-dot" aria-hidden="true" />
        </a>
        <p className="bar-sub mono" aria-hidden="true"><span>Portfolio · 2026</span><span>Frontend × AI builder</span></p>
        <p className="bar-ch" aria-hidden="true">
          <b className="bar-n">01</b><span className="bar-of mono">/ 07</span><span className="bar-label">Statement</span>
        </p>
        <a className="bar-cta mono" href="/#contact" data-nav>Get in touch</a>
        <span className="bar-pct mono" aria-hidden="true">000%</span>
        <button className="menu-btn" type="button" aria-expanded="false" aria-controls="menu">
          <span>Menu</span>
        </button>
        <span className="bar-ruler" aria-hidden="true" />
      </header>
      <div id="menu" className="menu" hidden>
        <nav aria-label="Primary">
          <ol>
            {LINKS.map(([href, label, n]) => (
              <li key={href}>
                <a href={href} data-nav aria-current={current === href ? "true" : undefined}>
                  <span className="mono" aria-hidden="true">{n}</span>{label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <p className="menu-foot mono">Coimbatore, India — Available for opportunities</p>
      </div>
    </>
  );
}
