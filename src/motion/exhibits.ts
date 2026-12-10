import { gsap } from "gsap";

/**
 * Selected work, interactive. Each exhibit gets controls over its own real material: Musify restacks its real
 * screens, Voice RAG walks its six-stage pipeline in any of its five languages, the Financial Agent steps through
 * its pipeline and opens its module layout. Works under reduced motion (changes are then instant). The markup
 * reads complete without this module; [data-live] controls appear only once it runs.
 */
const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const dur = (d: number) => (reduce() ? 0 : d);

export function initExhibits() {
  for (const ex of document.querySelectorAll<HTMLElement>("[data-exhibit]")) {
    ex.querySelectorAll("[data-live]").forEach(el => el.removeAttribute("hidden"));
    ex.classList.add("ex-live");
    BUILD[ex.dataset.exhibit!]?.(ex);
  }
  // A mouse click on an exhibit's imagery (not its controls) opens the case study, as the title link does.
  for (const stage of document.querySelectorAll<HTMLElement>(".show-stage[data-href]")) {
    stage.querySelector<HTMLElement>(".screens-stage")?.setAttribute("data-cursor", "View case");
    stage.addEventListener("click", e => {
      const t = e.target as Element;
      if (e.detail === 0 || e.metaKey || e.ctrlKey || getSelection()?.toString() || t.closest("button, a, input, select, [data-file], .ex-bar, .loop, .voice-pipe, .fa-win")) return;
      location.href = stage.dataset.href!;
    });
  }
}

/** Pressed-state buttons in a group: one on at a time. */
function pressGroup(buttons: HTMLButtonElement[], on: (i: number) => void) {
  buttons.forEach((b, i) => b.addEventListener("click", () => {
    buttons.forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    on(i);
  }));
}

const BUILD: Record<string, (ex: HTMLElement) => void> = {
  /** Musify: Desktop / Phone / Detail bring one real screen forward; the others step back. CSS does the move. */
  screens(ex) {
    const btns = [...ex.querySelectorAll<HTMLButtonElement>("[data-view]")];
    ex.dataset.view = "desk";
    pressGroup(btns, i => { ex.dataset.view = btns[i].dataset.view; });
  },

  /** Voice RAG: language choice and a pipeline walkthrough; the wave moves only while the question is "spoken". */
  voice(ex) {
    const items = [...ex.querySelectorAll<HTMLElement>("[data-voice-item]")];
    const stages = [...ex.querySelectorAll<HTMLElement>("[data-stage]")];
    const bars = [...ex.querySelectorAll<HTMLElement>(".voice-wave i")];
    const run = ex.querySelector<HTMLButtonElement>("[data-run]")!, weak = ex.querySelector<HTMLButtonElement>("[data-weak]")!;
    const status = ex.querySelector<HTMLElement>("[data-status]")!;
    const gate = stages.findIndex(s => s.classList.contains("is-gate"));
    let lang = 0, tl: gsap.core.Timeline | null = null, swap: gsap.core.Timeline | null = null;
    items.forEach((it, i) => it.classList.toggle("is-on", i === 0));

    pressGroup([...ex.querySelectorAll<HTMLButtonElement>("[data-lang]")], i => {
      if (i === lang) return;
      const from = items[lang], to = items[i];
      lang = i;
      reset();
      swap?.progress(1).kill(); // a quick second choice must not leave two languages showing
      swap = gsap.timeline()
        .to(from, { yPercent: -40, autoAlpha: 0, duration: dur(0.35), ease: "power2.in" })
        .add(() => { from.classList.remove("is-on"); to.classList.add("is-on"); gsap.set(from, { clearProps: "all" }); })
        .fromTo(to, { yPercent: 40, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: dur(0.6), ease: "expo.out" });
    });

    // The wave: lifted by the pointer at rest, driven while the question is being spoken.
    const lift = bars.map(b => gsap.quickTo(b, "scaleY", { duration: 0.4, ease: "power3" }));
    const wave = ex.querySelector<HTMLElement>(".voice-wave")!;
    let speaking = false;
    wave.addEventListener("pointermove", e => {
      if (speaking) return;
      const r = wave.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
      bars.forEach((_, i) => lift[i](1 + 3.2 * Math.max(0, 1 - Math.abs(i / (bars.length - 1) - x) / 0.18)));
    });
    wave.addEventListener("pointerleave", () => { if (!speaking) lift.forEach(f => f(1)); });

    const reset = () => {
      tl?.kill(); tl = null; speaking = false;
      stages.forEach(s => s.classList.remove("is-on", "is-declined", "is-skipped"));
      lift.forEach(f => f(1));
    };
    weak.addEventListener("click", () => { weak.setAttribute("aria-pressed", String(weak.getAttribute("aria-pressed") !== "true")); reset(); status.textContent = ""; });

    run.addEventListener("click", () => {
      reset();
      const declined = weak.getAttribute("aria-pressed") === "true";
      const last = declined ? gate : stages.length - 1;
      const say = (s: HTMLElement) => `${s.querySelector("b")!.textContent} — ${s.querySelector("em")!.textContent}`;
      tl = gsap.timeline({ onComplete: () => { speaking = false; } });
      stages.forEach((s, i) => {
        if (i > last) return;
        const at = i * dur(0.7);
        tl!.add(() => {
          s.classList.add("is-on");
          if (i === 0) { speaking = true; if (!reduce()) bars.forEach((_, j) => lift[j](gsap.utils.random(1.4, 4.4))); }
          if (i === 1) { speaking = false; lift.forEach(f => f(1)); }
          if (declined && i === gate) {
            s.classList.add("is-declined");
            stages.slice(i + 1).forEach(x => x.classList.add("is-skipped"));
            status.textContent = `${say(s)}. The question stops here.`;
          } else status.textContent = say(s);
        }, at);
        // While "speaking", the bars keep moving: re-roll them a few times inside the first stage.
        if (i === 0 && !reduce()) for (let k = 1; k < 4; k++) tl!.add(() => bars.forEach((_, j) => lift[j](gsap.utils.random(1.2, 4.6))), at + k * 0.16);
      });
    });
  },

  /** Financial Agent: Pipeline / Repository tabs; step through the stages; choose a file to read its role. */
  layers(ex) {
    const tabs = [...ex.querySelectorAll<HTMLButtonElement>("[role=tab]")];
    const views = tabs.map(t => document.getElementById(t.getAttribute("aria-controls")!)!);
    let cur = 0;
    const show = (i: number, focus = false) => {
      if (i === cur) return;
      const out = views[cur], into = views[i];
      cur = i;
      tabs.forEach((t, j) => { t.setAttribute("aria-selected", String(j === i)); t.tabIndex = j === i ? 0 : -1; });
      if (focus) tabs[i].focus();
      gsap.timeline()
        .to(out, { autoAlpha: 0, x: -40, rotationY: 8, duration: dur(0.3), ease: "power2.in" })
        .add(() => { out.hidden = true; into.hidden = false; gsap.set(out, { clearProps: "opacity,visibility,x,rotationY" }); })
        .fromTo(into, { autoAlpha: 0, x: 40, rotationY: -8 }, { autoAlpha: 1, x: 0, rotationY: 0, duration: dur(0.55), ease: "expo.out" });
    };
    views.forEach((v, i) => (v.hidden = i !== 0));
    tabs.forEach((t, i) => t.addEventListener("click", () => show(i)));
    tabs[0].parentElement!.addEventListener("keydown", e => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      show((cur + 1) % tabs.length, true);
    });

    // Pipeline: one stage at a time; past stages stay lit, the gate announces its rule.
    const stages = [...ex.querySelectorAll<HTMLElement>(".layer-flow [data-stage]")];
    const step = ex.querySelector<HTMLButtonElement>("[data-step]")!, status = ex.querySelector<HTMLElement>("[data-status]")!;
    let at = -1;
    step.addEventListener("click", () => {
      at = (at + 1) % (stages.length + 1);
      if (at === stages.length) { stages.forEach(s => s.classList.remove("is-on", "is-now")); status.textContent = ""; step.firstChild!.textContent = "Next stage "; at = -1; return; }
      stages.forEach((s, i) => { s.classList.toggle("is-on", i <= at); s.classList.toggle("is-now", i === at); });
      const s = stages[at];
      gsap.fromTo(s, { x: -12 }, { x: 0, duration: dur(0.5), ease: "expo.out" });
      status.textContent = `${s.querySelector("b")!.textContent}${s.querySelector("em") ? ` — ${s.querySelector("em")!.textContent}` : ""}${s.classList.contains("is-gate") ? ". Every plan passes here before it can be called safe." : ""}`;
      step.firstChild!.textContent = at === stages.length - 1 ? "Start over " : "Next stage ";
    });

    // Repository: each file is selectable; its role opens in the detail pane.
    const files = [...ex.querySelectorAll<HTMLElement>("[data-file]")];
    const path = ex.querySelector<HTMLElement>("[data-detail-path]")!, note = ex.querySelector<HTMLElement>("[data-detail-note]")!;
    const pick = (f: HTMLElement) => {
      files.forEach(x => x.setAttribute("aria-pressed", String(x === f)));
      path.textContent = f.querySelector(".code-path")!.textContent;
      note.textContent = f.querySelector(".code-note")!.textContent!.replace(/^#\s*/, "");
      gsap.fromTo([path, note], { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, stagger: 0.06, duration: dur(0.5), ease: "expo.out" });
    };
    files.forEach(f => {
      f.setAttribute("role", "button"); f.tabIndex = 0;
      f.addEventListener("click", () => pick(f));
      f.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(f); } });
    });
    if (files[0]) pick(files[0]);
  },
};
