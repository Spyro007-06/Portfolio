/**
 * Behaviour for the home chapters (src/components/App.tsx, Contact.tsx). Plain DOM, no GSAP: it runs under reduced
 * motion too, where only the decorative movement (reel columns, counting up) is skipped.
 */
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Progress 0..1 of a tall section through its sticky stage. */
const through = (el: HTMLElement) => {
  const dist = el.offsetHeight - innerHeight;
  return dist > 0 ? Math.min(1, Math.max(0, -el.getBoundingClientRect().top / dist)) : 1;
};
const pad = (n: number) => String(n).padStart(2, "0");

export function initSections() {
  const ticks: (() => void)[] = [];

  // 02 — the deck: a row cues its project into the card; prev / next step through; play opens the case study.
  const deck = document.querySelector<HTMLElement>("[data-deck]");
  if (deck) {
    const rows = [...deck.querySelectorAll<HTMLElement>("[data-cue]")];
    const set = (sel: string, v: string) => deck.querySelectorAll<HTMLElement>(sel).forEach(el => (el.textContent = v));
    const open = deck.querySelector<HTMLAnchorElement>("[data-cue-open]")!;
    let cur = 0;
    const cue = (i: number) => {
      cur = (i + rows.length) % rows.length;
      const r = rows[cur].dataset;
      rows.forEach((row, j) => {
        row.classList.toggle("is-cued", j === cur);
        row.querySelector("[data-cue-pick]")!.setAttribute("aria-pressed", String(j === cur));
      });
      set("[data-cue-n]", pad(cur + 1));
      set("[data-cue-title], [data-cue-name]", r.title!);
      set("[data-cue-kicker]", r.kicker!);
      set("[data-cue-ctx]", r.ctx!);
      set("[data-cue-stack]", r.stack!);
      open.href = r.href!;
      open.setAttribute("aria-label", `Open ${r.title}`);
      deck.classList.remove("is-flip"); void deck.offsetWidth; deck.classList.add("is-flip"); // replay the card's flip
    };
    deck.querySelector<HTMLElement>("[data-deck-ctrls]")!.hidden = false;
    rows.forEach((row, i) => row.querySelector("[data-cue-pick]")!.addEventListener("click", () => cue(i)));
    deck.querySelectorAll<HTMLElement>("[data-cue-step]").forEach(b => b.addEventListener("click", () => cue(cur + Number(b.dataset.cueStep))));
  }

  // 03 — the reel: one project per stop while the stage is pinned; the side columns drift against the scroll.
  const reel = document.querySelector<HTMLElement>("[data-reel]");
  if (reel) {
    const frames = [...reel.querySelectorAll<HTMLElement>("[data-reel-frame]")];
    const count = reel.querySelector<HTMLElement>("[data-reel-n]")!;
    const cols = [...reel.querySelectorAll<HTMLElement>(".reel-col-track")];
    reel.style.setProperty("--n", String(frames.length));
    reel.toggleAttribute("data-live", true);
    let last = -1;
    ticks.push(() => {
      const p = through(reel);
      const i = Math.min(frames.length - 1, Math.floor(p * frames.length));
      if (i !== last) {
        last = i;
        frames.forEach((f, j) => { f.classList.toggle("is-on", j === i); f.tabIndex = j === i ? 0 : -1; });
        count.textContent = pad(i + 1);
      }
      if (!reduce) cols.forEach((c, j) => (c.style.transform = `translateY(${(j ? -50 + p * 50 : -p * 50).toFixed(2)}%)`));
    });
  }

  // 05 — the launch: each check goes from WAIT to GO in turn; the countdown, altitude and status follow.
  const launch = document.querySelector<HTMLElement>("[data-launch]");
  if (launch) {
    const checks = [...launch.querySelectorAll<HTMLElement>("[data-lc]")];
    const t = launch.querySelector<HTMLElement>("[data-launch-t]")!, alt = launch.querySelector<HTMLElement>("[data-launch-alt]")!;
    const status = launch.querySelector<HTMLElement>("[data-launch-status]")!;
    const n = checks.length;
    launch.style.setProperty("--n", String(n));
    launch.toggleAttribute("data-live", true);
    ticks.push(() => {
      const p = through(launch);
      const done = Math.min(n, Math.floor(p * (n + 1)));
      checks.forEach((c, i) => c.classList.toggle("is-go", i < done));
      t.textContent = pad(n - done);
      launch.style.setProperty("--lp", p.toFixed(4));
      launch.classList.toggle("is-lift", done === n);
      alt.textContent = String(done === n ? Math.round(((p - n / (n + 1)) * (n + 1)) * 100) : 0).padStart(3, "0");
      status.textContent = done === n ? "Liftoff · thanks for scrolling" : done ? `${checks[done - 1].querySelector("h3")!.textContent} · confirmed` : "Standing by · checklist open";
    });
  }

  // 06 — proof: each figure counts up from zero the first time it comes into view.
  if (!reduce) {
    const io = new IntersectionObserver(entries => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        io.unobserve(en.target);
        const el = en.target as HTMLElement, to = Number(el.dataset.count), t0 = performance.now();
        const step = (now: number) => {
          const k = Math.min(1, (now - t0) / 1400);
          el.textContent = pad(Math.round(to * (1 - (1 - k) ** 3)));
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }
    }, { threshold: 0.6 });
    document.querySelectorAll<HTMLElement>("[data-count]").forEach(el => { el.textContent = "00"; io.observe(el); });
  }

  // 07 — the brief: counts the lines filled, and posts it to Netlify Forms without leaving the page.
  const brief = document.querySelector<HTMLFormElement>("[data-brief]");
  if (brief) {
    const out = brief.querySelector<HTMLElement>("[data-brief-count]")!;
    const fields = ["name", "email", "looking", "message"];
    const val = (k: string) => String(new FormData(brief).get(k) ?? "").trim();
    const count = () => { out.textContent = pad(fields.filter(k => val(k)).length); };
    brief.addEventListener("input", count);
    brief.addEventListener("change", count);
    const status = brief.querySelector<HTMLElement>("[data-brief-status]")!;
    const send = brief.querySelector<HTMLButtonElement>("button[type=submit]")!;
    brief.addEventListener("submit", async e => {
      e.preventDefault();
      send.disabled = true;
      status.textContent = "Sending…";
      try {
        const res = await fetch("/", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams(new FormData(brief) as unknown as Record<string, string>).toString(),
        });
        if (!res.ok) throw new Error(String(res.status));
        status.textContent = `Sent ✓ I’ll reply to ${val("email")}.`;
        brief.reset();
        count();
      } catch {
        // Nothing typed is lost: the fields stay filled, and the email address is right below.
        status.textContent = "Couldn’t send it. Please email me at the address below.";
      } finally {
        send.disabled = false;
      }
    });
  }

  if (!ticks.length) return;
  let raf = 0;
  const run = () => { raf = 0; ticks.forEach(f => f()); };
  const kick = () => { if (!raf) raf = requestAnimationFrame(run); };
  addEventListener("scroll", kick, { passive: true });
  addEventListener("resize", kick);
  kick();
}
