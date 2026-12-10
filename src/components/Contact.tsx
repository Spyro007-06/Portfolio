import type { Site } from "@/content/schema";
import Portrait from "./Portrait";
import Marquee from "./Marquee";

const LOOKING = ["Internship", "Full-time role", "Freelance build", "Just saying hi"];

/**
 * 07 — CONTACT, plus the page footer. "Drop me a line": a picture on the left, the brief on the right (four lines,
 * a counter of how many are filled). The brief is a Netlify form: it posts to the site, Netlify stores it and emails it on (src/sections.ts sends it without leaving the page)
 * (sections.ts; without JavaScript the form's mailto action does the same). Case studies use the compact form.
 */
export default function Contact({ site, hasResume, compact = false }: { site: Site; hasResume: boolean; compact?: boolean }) {
  const { person } = site;
  const links = [
    { key: "github", label: "GitHub", href: person.links.github, meta: "Spyro007-06", ext: true },
    { key: "linkedin", label: "LinkedIn", href: person.links.linkedin, meta: "Tharun B.L", ext: true },
    ...(hasResume ? [{ key: "resume", label: "Résumé", href: person.links.resume, meta: "PDF", ext: false }] : []),
  ];
  return (
    <section id="contact" className={`ch contact${compact ? " contact--compact" : ""}`} data-label="contact" data-chapter={compact ? "Contact" : "07 · Contact"} aria-labelledby="contact-title">
      <div className="sec-row mono">
        <h2 id="contact-title" className="sec-h">{!compact && <b>(07) </b>}Contact · drop me a line</h2>
        <span className="contact-reach">Reach out and connect</span>
        <span className="contact-avail"><i />{person.availability}</span>
      </div>
      <p className="drop" aria-hidden="true">Drop me a line<span>✱</span></p>
      <div className="contact-grid">
        {!compact && (
          <figure className="contact-media">
            <span className="contact-media-tag mono">{person.roleLine}</span>
            <Portrait photo="palace" className="contact-img" />
            <figcaption className="mono"><span>Fig. 1 · {person.name}, {person.location}</span><span>{person.now}</span></figcaption>
          </figure>
        )}
        <div className="contact-side">
          {!compact && (
            <form className="brief" data-brief name="brief" method="post" data-netlify="true" netlify-honeypot="company">
              <input type="hidden" name="form-name" value="brief" />
              <p hidden><label>Company <input name="company" tabIndex={-1} autoComplete="off" /></label></p>
              <p className="brief-head mono"><span>The brief · four lines</span><span><b data-brief-count>00</b>/04 filled</span></p>
              <label className="brief-line"><span className="mono">01 Name</span><input name="name" autoComplete="name" placeholder="Your name" /></label>
              <label className="brief-line"><span className="mono">02 Email</span><input name="email" type="email" autoComplete="email" placeholder="Your email" required /></label>
              <fieldset className="brief-line brief-chips">
                <legend className="mono">03 Looking for</legend>
                <div>{LOOKING.map(l => <label key={l}><input type="radio" name="looking" value={l} /><span>{l}</span></label>)}</div>
              </fieldset>
              <label className="brief-line"><span className="mono">04 Message</span><textarea name="message" rows={3} placeholder="Your idea, product or problem" required /></label>
              <button type="submit" className="btn btn--accent">Send the brief <span aria-hidden="true">↗</span></button>
              <p className="brief-status mono" role="status" data-brief-status></p>
            </form>
          )}
          <div className="contact-email">
            <a href={`mailto:${person.email}`} data-contact="mailto" className="email-link btn btn--paper">{person.email}</a>
            <button type="button" className="copy pill" data-contact="copy" data-email={person.email} hidden>Copy</button>
            <span className="copy-status mono" role="status" aria-live="polite"></span>
          </div>
          <ul className="contact-links">
            {links.map(l => (
              <li key={l.key}>
                <a href={l.href} data-contact={l.key} {...(l.ext ? { rel: "noopener" } : {})}>
                  <span className="cl-label">{l.label}</span>
                  <span className="cl-meta mono">{l.meta}</span>
                  <span className="cl-arrow" aria-hidden="true">{l.ext ? "↗" : "↓"}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <footer className="foot">
        <Marquee text={`${person.name} ✱ Let’s work together ✱ `} tone="outline" />
        <div className="foot-row mono">
          <nav aria-label="Footer">
            <a href="/#about" data-nav>Introduction</a><a href="/#work" data-nav>Work</a><a href="/#capabilities" data-nav>Capabilities</a>
            <a href="/#approach" data-nav>Approach</a><a href="/#proof" data-nav>Proof</a>
          </nav>
          <p>{site.credits.lines[0]}</p>
          <p>© 2026 {person.name} · <a href="#top" data-nav>Back to top ↑</a></p>
        </div>
      </footer>
    </section>
  );
}
