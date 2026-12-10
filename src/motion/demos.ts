import { gsap } from "gsap";

type Demo = { on(): void; off(): void };
const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Capabilities lab: an accessible tab list (arrow keys, Home/End) over five working experiments.
 * A demo runs only while its tab is selected and the chapter is on screen.
 */
export function initDemos() {
  const sec = document.getElementById("capabilities");
  const list = sec?.querySelector<HTMLElement>("[data-tabs]");
  if (!sec || !list) return;
  const tabs = [...list.querySelectorAll<HTMLButtonElement>("[role=tab]")];
  const panels = tabs.map(t => document.getElementById(t.getAttribute("aria-controls")!)!);
  const demos = panels.map(p => {
    const kind = p.dataset.demo!;
    p.querySelector<HTMLElement>("[data-live]")?.removeAttribute("hidden");
    return (BUILD[kind]?.(p)) ?? { on() {}, off() {} };
  });
  list.hidden = false;
  let current = 0, visible = false;
  const sync = () => demos.forEach((d, i) => (i === current && visible ? d.on() : d.off()));
  const select = (i: number, focus = false) => {
    current = (i + tabs.length) % tabs.length;
    tabs.forEach((t, j) => { t.setAttribute("aria-selected", String(j === current)); t.tabIndex = j === current ? 0 : -1; });
    panels.forEach((p, j) => (p.hidden = j !== current));
    if (focus) tabs[current].focus();
    sync();
  };
  tabs.forEach((t, i) => t.addEventListener("click", () => select(i)));
  list.addEventListener("keydown", e => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (step) select(current + step, true);
    else if (e.key === "Home") select(0, true);
    else if (e.key === "End") select(tabs.length - 1, true);
    else return;
    e.preventDefault();
  });
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; sync(); }).observe(sec);
  select(0);
}

/** Pressed-state buttons in a group: one on at a time. */
function pressGroup(buttons: HTMLButtonElement[], on: (b: HTMLButtonElement, i: number) => void) {
  buttons.forEach((b, i) => b.addEventListener("click", () => {
    buttons.forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    on(b, i);
  }));
}
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const d = (sec: number) => (reduce() ? 0 : sec);

const BUILD: Record<string, (p: HTMLElement) => Demo> = {
  /** 01 Layered interface: three panels in perspective; arrangement states; the list drives the other two. */
  frontend(p) {
    const stage = p.querySelector<HTMLElement>("[data-li]")!;
    const panels = [...stage.querySelectorAll<HTMLElement>(".li-panel")];
    const items = [...p.querySelectorAll<HTMLButtonElement>("[data-li-item]")];
    const cards = [...p.querySelectorAll<HTMLElement>("[data-li-card]")];
    const pos = p.querySelector<HTMLElement>("[data-li-pos]")!, count = p.querySelector<HTMLElement>("[data-li-count]")!;
    const meter = p.querySelector<HTMLElement>("[data-li-meter]")!;
    // Per arrangement: x %, y %, z px, rotationY per panel (list, detail, status).
    const LAYOUT: Record<string, [number, number, number, number][]> = {
      stack: [[0, 0, 0, 0], [0, 0, 60, 0], [0, 0, 120, 0]],
      fan: [[-8, -4, -40, 18], [6, -6, 40, -10], [4, 30, 140, -18]],
      focus: [[-16, 0, -160, 24], [-12, -10, 140, 0], [16, 40, 40, -8]],
    };
    let mode = "stack", sel = 0;
    const tilt = { x: 0, y: 0 };
    // Arrangement changes tween position; the pointer tilt runs through one reused quickTo per panel and axis.
    const rotY = panels.map(el => gsap.quickTo(el, "rotationY", { duration: 0.6, ease: "power3" }));
    const rotX = panels.map(el => gsap.quickTo(el, "rotationX", { duration: 0.6, ease: "power3" }));
    const lean = () => LAYOUT[mode].forEach(([, , , ry], i) => { rotY[i](ry + tilt.x * (i + 1) * 4); rotX[i](-tilt.y * (i + 1) * 3); });
    const place = (dur: number) => {
      LAYOUT[mode].forEach(([x, y, z], i) => gsap.to(panels[i], { xPercent: x, yPercent: y, z, duration: dur, ease: "expo.out", overwrite: "auto" }));
      lean();
    };
    pressGroup([...p.querySelectorAll<HTMLButtonElement>("[data-li-mode]")], b => { mode = b.dataset.liMode!; place(d(0.9)); });
    stage.addEventListener("pointermove", e => {
      if (reduce()) return;
      const r = stage.getBoundingClientRect();
      tilt.x = (e.clientX - r.left) / r.width - 0.5; tilt.y = (e.clientY - r.top) / r.height - 0.5;
      lean();
    });
    stage.addEventListener("pointerleave", () => { tilt.x = tilt.y = 0; lean(); });
    pressGroup(items, (_, i) => {
      if (i === sel) return;
      const from = cards[sel], to = cards[i];
      sel = i;
      gsap.timeline()
        .to(from, { autoAlpha: 0, yPercent: -20, duration: d(0.25), ease: "power2.in" })
        .add(() => { from.hidden = true; to.hidden = false; gsap.set(from, { clearProps: "all" }); })
        .fromTo(to.children, { autoAlpha: 0, yPercent: 40 }, { autoAlpha: 1, yPercent: 0, stagger: 0.05, duration: d(0.6), ease: "expo.out" });
      const tools = to.dataset.tools;
      pos.textContent = `${String(i + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}`;
      count.textContent = `${tools} tools`;
      gsap.to(meter, { scaleX: (i + 1) / items.length, duration: d(0.6), ease: "expo.out" });
      gsap.fromTo(panels[2], { z: "+=40" }, { z: LAYOUT[mode][2][2], duration: d(0.7), ease: "expo.out" });
    });
    gsap.set(meter, { scaleX: 1 / Math.max(1, items.length), transformOrigin: "0 50%" });
    let shown = false;
    return {
      on() {
        if (shown) return;
        shown = true;
        if (reduce()) { place(0); return; }
        gsap.set(panels, { xPercent: 0, yPercent: 0, z: -300, rotationY: 30, autoAlpha: 0 });
        gsap.to(panels, { autoAlpha: 1, duration: 0.5, stagger: 0.1 });
        place(1.2);
      },
      off() {},
    };
  },

  /** 02 Interactive typography: weight and lift per letter from a focus point (pointer, wave or ripple). */
  interaction(p) {
    const field = p.querySelector<HTMLElement>("[data-ty]")!;
    const letters = [...field.querySelectorAll<HTMLElement>("span")];
    const rx = p.querySelector<HTMLElement>("[data-ty-x]")!, rw = p.querySelector<HTMLElement>("[data-ty-w]")!;
    // Fixed boxes at the heaviest weight: letters change weight inside their own width, so the word never reflows.
    // Measured only once the panel shows (a hidden panel measures 0); again if the stage width changes.
    let fixed = 0;
    const fix = () => {
      if (!field.offsetWidth || fixed === field.offsetWidth) return;
      fixed = field.offsetWidth;
      gsap.set(letters, { fontWeight: 900, width: "auto" });
      const w = letters.map(l => l.offsetWidth);
      letters.forEach((l, i) => gsap.set(l, { width: w[i], fontWeight: 300 }));
    };
    new ResizeObserver(() => document.fonts.ready.then(fix)).observe(field);
    const wt = letters.map(l => gsap.quickTo(l, "fontWeight", { duration: 0.5, ease: "power3" }));
    const lift = letters.map(l => gsap.quickTo(l, "yPercent", { duration: 0.6, ease: "power3" }));
    let mode = "follow", fx = 0.5, raf = 0, on = false;
    const shape = (k: (i: number) => number) => {
      let peak = 300;
      letters.forEach((_, i) => {
        const v = clamp01(k(i)), w = Math.round(300 + 600 * v);
        peak = Math.max(peak, w);
        wt[i](w); lift[i](-v * 14);
      });
      rw.textContent = String(peak);
    };
    const follow = () => { rx.textContent = fx.toFixed(2); shape(i => 1 - Math.abs((i + 0.5) / letters.length - fx) / 0.28); };
    const rest = () => shape(() => 0);
    const wave = (t: number) => {
      shape(i => 0.5 + 0.5 * Math.sin(t / 380 - i * 0.7));
      rx.textContent = "wave";
      raf = requestAnimationFrame(wave);
    };
    const rip = { r: 0 };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; gsap.killTweensOf(rip); };
    const setMode = (m: string) => {
      mode = m; stop();
      if (m === "wave" && on && !reduce()) raf = requestAnimationFrame(wave);
      else if (m === "follow") follow(); else rest();
    };
    pressGroup([...p.querySelectorAll<HTMLButtonElement>("[data-ty-mode]")], b => setMode(b.dataset.tyMode!));
    field.addEventListener("pointermove", e => {
      if (mode !== "follow") return;
      const r = field.getBoundingClientRect();
      fx = clamp01((e.clientX - r.left) / r.width); follow();
    });
    field.addEventListener("pointerleave", () => { if (mode === "follow") rest(); });
    field.addEventListener("pointerdown", e => {
      if (mode !== "ripple") return;
      const r = field.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
      ripple(x);
    });
    const ripple = (x: number) => {
      rx.textContent = x.toFixed(2);
      rip.r = 0;
      gsap.to(rip, { r: 1.4, duration: d(1.4), ease: "power2.out", overwrite: true,
        onUpdate: () => shape(i => (1 - Math.abs(Math.abs((i + 0.5) / letters.length - x) - rip.r * 0.7) / 0.16) * (1 - rip.r / 1.4)),
        onComplete: rest });
    };
    field.addEventListener("keydown", e => {
      const m = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (m) { e.preventDefault(); fx = clamp01(fx + m / letters.length); if (mode === "ripple") ripple(fx); else if (mode === "follow") follow(); }
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ripple(fx); }
    });
    return { on() { on = true; setMode(mode); }, off() { on = false; stop(); } };
  },

  /** 03 SVG motion: drawn connectors, a morphing core, and a signal that travels the path you choose. */
  motion(p) {
    const svg = p.querySelector<SVGSVGElement>("[data-sv]")!;
    const links = [...svg.querySelectorAll<SVGPathElement>("[data-sv-link]")];
    const core = svg.querySelector<SVGPathElement>("[data-sv-core]")!, fill = svg.querySelector<SVGPathElement>("[data-sv-core-fill]")!;
    const pulse = svg.querySelector<SVGCircleElement>("[data-sv-pulse]")!;
    const nodes = [...svg.querySelectorAll<SVGGElement>("[data-sv-node]")];
    const draw = () => {
      const tl = gsap.timeline();
      tl.fromTo(links, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: d(1.1), stagger: 0.12, ease: "power2.inOut" }, 0)
        .fromTo(core, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: d(1.2), ease: "power3.inOut" }, 0.2)
        .fromTo(fill, { scale: 0, svgOrigin: "300 120" }, { scale: 0.62, duration: d(0.9), ease: "back.out(1.6)" }, 0.7)
        .fromTo(nodes, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: d(0.6), stagger: 0.08, ease: "back.out(2)" }, 0);
      return tl;
    };
    gsap.set([...links, core], { strokeDasharray: 1 });
    gsap.set(fill, { scale: 0.62, svgOrigin: "300 120" });
    let drawn = false;
    pressGroup([...p.querySelectorAll<HTMLButtonElement>("[data-sv-shape]")], b => {
      const to = svg.dataset[b.dataset.svShape as "circle"]!;
      gsap.to([core, fill], { attr: { d: to }, duration: d(0.9), ease: "expo.inOut", overwrite: "auto" });
      gsap.fromTo(fill, { rotation: -45, svgOrigin: "300 120" }, { rotation: 0, duration: d(0.9), ease: "expo.out" });
    });
    p.querySelector("[data-sv-replay]")!.addEventListener("click", () => draw());
    const o = { t: 0 };
    const send = (id: string) => {
      const link = links.find(l => l.dataset.svLink === id)!, len = link.getTotalLength();
      links.forEach(l => l.classList.toggle("is-on", l === link));
      nodes.forEach(n => n.classList.toggle("is-on", n.dataset.svNode === id));
      o.t = 0; // one shared object, so a new signal replaces the running one (focus then click fires twice)
      gsap.to(o, { t: 1, duration: d(0.9), ease: "power2.inOut", overwrite: true,
        onUpdate: () => { const pt = link.getPointAtLength(o.t * len); pulse.setAttribute("cx", String(pt.x)); pulse.setAttribute("cy", String(pt.y)); },
        onComplete: () => gsap.fromTo(fill, { scale: 0.8, svgOrigin: "300 120" }, { scale: 0.62, duration: d(0.6), ease: "elastic.out(1, 0.4)" }) });
    };
    nodes.forEach(n => {
      n.addEventListener("pointerenter", () => send(n.dataset.svNode!));
      n.addEventListener("focus", () => send(n.dataset.svNode!));
      n.addEventListener("click", () => send(n.dataset.svNode!));
      n.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); send(n.dataset.svNode!); } });
    });
    return { on() { if (!drawn) { drawn = true; draw(); } }, off() {} };
  },

  /** 04 Creative geometry: layered polygons turned and pulled by the pointer. */
  creative(p) {
    const svg = p.querySelector<SVGSVGElement>("[data-cg]")!;
    const layers = [...svg.querySelectorAll<SVGPolygonElement>("[data-cg-layer]")];
    const sides = p.querySelector<HTMLInputElement>("[data-cg-sides]")!, twist = p.querySelector<HTMLInputElement>("[data-cg-twist]")!;
    const sOut = p.querySelector<HTMLElement>("[data-cg-sides-out]")!, tOut = p.querySelector<HTMLElement>("[data-cg-twist-out]")!;
    const build = () => {
      const n = Number(sides.value);
      sOut.textContent = String(n);
      layers.forEach((l, i) => {
        const r = 158 - i * 20;
        l.setAttribute("points", Array.from({ length: n }, (_, k) => {
          const a = (k / n) * Math.PI * 2 - Math.PI / 2;
          return `${(200 + Math.cos(a) * r).toFixed(1)},${(200 + Math.sin(a) * r).toFixed(1)}`;
        }).join(" "));
      });
    };
    gsap.set(layers, { svgOrigin: "200 200" });
    const rot = layers.map(l => gsap.quickTo(l, "rotation", { duration: 0.9, ease: "power3" }));
    const sc = layers.map(l => gsap.quickTo(l, "scale", { duration: 0.9, ease: "power3" }));
    let angle = 0, dist = 0;
    const apply = () => {
      const tw = Number(twist.value);
      layers.forEach((_, i) => { rot[i](angle * (i + 1) * tw * 0.35); sc[i](1 + dist * (i - 3) * 0.06 * tw); });
    };
    svg.addEventListener("pointermove", e => {
      const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      angle = (Math.atan2(y, x) * 180) / Math.PI; dist = Math.min(1, Math.hypot(x, y) * 2);
      apply();
    });
    const align = () => {
      angle = 0; dist = 0;
      gsap.to(layers, { rotation: 0, scale: 1, duration: d(1.1), ease: "expo.inOut", stagger: 0.04, overwrite: true });
    };
    svg.addEventListener("click", align);
    svg.addEventListener("keydown", e => {
      const m = { ArrowLeft: -15, ArrowRight: 15, ArrowUp: 0, ArrowDown: 0 }[e.key];
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); align(); return; }
      if (m === undefined) return;
      e.preventDefault();
      angle += m; if (e.key === "ArrowUp") dist = Math.min(1, dist + 0.1); if (e.key === "ArrowDown") dist = Math.max(0, dist - 0.1);
      apply();
    });
    sides.addEventListener("input", () => {
      build();
      gsap.fromTo(layers, { scale: 0.9 }, { scale: 1, duration: d(0.6), stagger: 0.03, ease: "back.out(2)" });
    });
    twist.addEventListener("input", () => { tOut.textContent = Number(twist.value).toFixed(2); apply(); });
    build();
    let shown = false;
    return {
      on() {
        if (shown || reduce()) return;
        shown = true;
        gsap.from(layers, { rotation: (i: number) => (i % 2 ? 90 : -90), scale: 0.4, opacity: 0, duration: 1.2, stagger: 0.07, ease: "expo.out" });
      },
      off() {},
    };
  },

  /** 05 Scroll animation: a contained scroller drives one paused timeline; the readout is live frame timing. */
  performance(p) {
    const view = p.querySelector<HTMLElement>("[data-sc]")!;
    const mask = p.querySelector<HTMLElement>("[data-sc-mask]")!, word = p.querySelector<HTMLElement>("[data-sc-word]")!;
    const shp = p.querySelector<HTMLElement>("[data-sc-shape]")!;
    const steps = [...p.querySelectorAll<HTMLElement>("[data-sc-step]")];
    const [rp, rs, rf, rfps] = ["p", "s", "f", "fps"].map(k => p.querySelector<HTMLElement>(`[data-sc-${k}]`)!);
    const tl = gsap.timeline({ paused: true, defaults: { ease: "none" } })
      .addLabel("mask").fromTo(mask, { clipPath: "circle(6% at 50% 50%)" }, { clipPath: "circle(75% at 50% 50%)", duration: 1 })
      .fromTo(word, { scale: 0.6, fontWeight: 300 }, { scale: 1, fontWeight: 500, duration: 1 }, "<")
      .addLabel("shape").fromTo(shp, { borderRadius: "0%", rotation: 0, scale: 0.4, xPercent: -180 }, { borderRadius: "50%", rotation: 225, scale: 1, xPercent: 0, duration: 1 })
      .addLabel("type").to(word, { fontWeight: 900, letterSpacing: "-0.06em", xPercent: -8, duration: 1 })
      .to(shp, { xPercent: 140, scale: 0.7, duration: 1 }, "<")
      .addLabel("exit").to(mask, { clipPath: "circle(0% at 50% 50%)", duration: 1 }) // same shape: the numbers match
      .to(shp, { yPercent: -260, rotation: 405, duration: 1 }, "<");
    const labels = ["mask", "shape", "type", "exit"].map(l => tl.labels[l] / tl.duration());
    const set = gsap.quickTo(tl, "progress", { duration: 0.35, ease: "power3" });
    let stage = -1;
    const onScroll = () => {
      const prog = view.scrollTop / Math.max(1, view.scrollHeight - view.clientHeight);
      if (reduce()) tl.progress(prog); else set(prog);
      rp.textContent = `${Math.round(prog * 100)}%`;
      const s = labels.filter(l => prog >= l - 0.001).length - 1;
      if (s !== stage) { stage = s; steps.forEach((el, i) => el.classList.toggle("is-on", i === s)); rs.textContent = steps[s]?.textContent?.slice(3) ?? "—"; }
      sample();
    };
    view.addEventListener("scroll", onScroll, { passive: true });
    // Frame timing while scrolling: averaged over the last 30 frames, shown twice a second.
    const frames: number[] = [];
    let raf = 0, prev = 0, idle = 0, last = 0;
    const tick = (t: number) => {
      if (prev) { frames.push(t - prev); if (frames.length > 30) frames.shift(); }
      prev = t;
      if (t - last > 500 && frames.length) {
        last = t;
        const avg = frames.reduce((a, f) => a + f, 0) / frames.length;
        rf.textContent = `${avg.toFixed(1)} ms`; rfps.textContent = String(Math.round(1000 / avg));
      }
      raf = t < idle ? requestAnimationFrame(tick) : 0;
    };
    const sample = () => { idle = performance.now() + 1200; if (!raf) { prev = 0; raf = requestAnimationFrame(tick); } };
    onScroll();
    return { on() {}, off() { cancelAnimationFrame(raf); raf = 0; } };
  },
};
