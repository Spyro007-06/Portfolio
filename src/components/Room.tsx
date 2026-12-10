import type { Site } from "@/content/schema";
import Portrait from "./Portrait";

/**
 * 01 — The room. A CSS 3D box seen from its open end: the back wall shows the name ladder, the ceiling, floor and
 * side walls carry type stretched to fill them (src/room.ts fits every [data-fit] line). On scroll the camera walks in
 * until the back wall fills the screen. Without JavaScript or with reduced motion it stays at the opening view.
 */
export default function Room({ person, projects }: { person: Site["person"]; projects: Site["projects"] }) {
  // One word per row, as on tovmach.com's back wall; the serif rows are the year.
  const [first, last] = person.name.split(" ");
  const ladder: [string, boolean?][] = [
    [first], [last], ["Frontend"], ["Developer"], ["×", true], ["AI"], ["Builder"], ["From"], ["Coimbatore"],
    ["Since"], ["20", true], ["25", true], ["Making"], ["Hard"], ["Things"], ["Simple"],
  ];
  // The ring (src/ring.ts): eight cards that circle the ladder after the walk-in, all from the site's own content.
  const [hh, musify, voice, agent] = projects;
  const cards: { kind: string; title: string; kicker: string; meta: string; img?: string; tone?: number }[] = [
    { kind: "photo", img: "/media/portrait-main.webp", title: person.name, kicker: person.roleLine, meta: person.now },
    { kind: "project", tone: 0, title: hh.title, kicker: hh.kicker, meta: `${hh.context} · ${hh.year}` },
    { kind: "screen", img: musify.media?.small ?? "", title: musify.title, kicker: musify.kicker, meta: musify.context },
    { kind: "count", title: String(projects.length).padStart(2, "0"), kicker: "Case studies on this page", meta: projects.map(p => p.title).join(" · ") },
    { kind: "project", tone: 2, title: voice.title, kicker: voice.kicker, meta: voice.context },
    { kind: "photo", img: "/media/portrait-hills.webp", title: "From Coimbatore", kicker: person.location, meta: "Frontend × AI builder" },
    { kind: "project", tone: 1, title: agent.title, kicker: agent.kicker, meta: agent.context },
    { kind: "photo", img: "/media/portrait-palace.webp", title: "Let's build it", kicker: person.availability, meta: "Drop me a line" },
  ];
  return (
    <section id="top" className="room" data-label="statement" data-chapter="01 · Statement" aria-labelledby="hero-title">
      <h1 id="hero-title" className="visually-hidden">{person.name} — {person.roleLine}. {person.tagline}</h1>
      <div className="room-stage" aria-hidden="true">
        <div className="room-scene">
          <div className="room-cam">
            <div className="room-wall room-wall--back">
              <canvas className="room-field" />
              <div className="room-navslot" />
              <div className="room-art">
                <div className="ring ring--back" hidden />
                <ul className="ladder">
                  {ladder.map(([w, serif], i) => (
                    <li key={i} className={serif ? "is-serif" : undefined}><b>{w}</b><i>{w}</i></li>
                  ))}
                </ul>
                <div className="ring ring--front" hidden>
                  {cards.map((c, i) => (
                    <figure key={i} className={`ring-card ring-card--${c.kind} tone-${c.tone ?? 0}`}>
                      {c.img && <img src={c.img} alt="" loading="lazy" decoding="async" />}
                      <span className="rc-meta">({String(i + 1).padStart(2, "0")}) {c.meta}</span>
                      <b className="rc-title">{c.title}</b>
                      <em className="rc-kicker">{c.kicker}</em>
                    </figure>
                  ))}
                </div>
              </div>
            </div>

            <div className="room-wall room-wall--ceiling">
              <div className="room-tiles room-tiles--ceiling">
                <div className="tile tile--ink">
                  <p className="cap"><span>(01) {person.name}</span><span>Portfolio · 2026</span><span>{person.location}</span></p>
                  <p className="fit" data-fit><span>{person.name}</span></p>
                </div>
                <div className="tile tile--accent">
                  <p className="cap"><span>Frontend × AI</span><span>Ch. 01</span></p>
                  <div className="lines lines--2">
                    <p data-fit><span>Frontend +</span></p>
                    <p data-fit><span>AI Builder</span></p>
                  </div>
                </div>
              </div>
            </div>

            <div className="room-wall room-wall--floor">
              <div className="bands">
                <p className="band band--accent" data-fit><span>Understand the problem</span></p>
                <p className="band band--ink" data-fit><span>Then make it simple</span></p>
                <p className="band band--paper" data-fit><span>Frontend × AI × Product</span></p>
                <p className="band band--ink-accent" data-fit><span>{person.availability}</span></p>
              </div>
            </div>

            <div className="room-wall room-wall--left">
              <div className="room-tiles">
                <div className="tile tile--ink">
                  <p className="cap cap--over"><span>(01) {person.name}</span><span>{person.location}</span></p>
                  <div className="lines lines--side">
                    <p data-fit><span>Front</span></p>
                    <p data-fit><span>End</span></p>
                  </div>
                </div>
              </div>
            </div>

            <div className="room-wall room-wall--right">
              <div className="room-tiles">
                <div className="tile tile--paper">
                  <p className="cap"><span>{person.name}</span><span>Ch. 01</span></p>
                  <div className="lines lines--right">
                    <p data-fit><span>Let’s</span></p>
                    <p data-fit className="is-accent"><span>Build</span></p>
                    <p data-fit><span>It</span></p>
                  </div>
                  <Portrait photo="main" className="room-portrait" lazy={false} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
