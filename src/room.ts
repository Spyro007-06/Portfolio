import { initField } from "./field";
import { initRing } from "./ring";

/**
 * The room (src/components/Room.tsx), after tovmach.com's hero. Fits every [data-fit] line to its box; with motion
 * allowed it walks the camera in on scroll, docks the bar into the back wall at the wall's projected scale, leans the
 * view toward a mouse, turns the name ladder's words on their prisms, runs the glyph field, and, after the walk-in,
 * turns the card ring (src/ring.ts) around the ladder.
 */
export function initRoom() {
  const room = document.querySelector<HTMLElement>(".room");
  if (!room) return;
  const stage = room.querySelector<HTMLElement>(".room-stage")!;
  const scene = room.querySelector<HTMLElement>(".room-scene")!;
  const wall = room.querySelector<HTMLElement>(".room-wall--back")!;
  const bar = document.querySelector<HTMLElement>(".bar");
  const root = document.documentElement;
  const words = [...room.querySelectorAll<HTMLElement>(".ladder li")].map(li => ({ out: li.querySelector("b")!, inc: li.querySelector("i")!, r: 0 }));

  // Layout sizes (offset/client), not getBoundingClientRect: the walls are transformed in 3D.
  const fit = () => {
    for (const el of room.querySelectorAll<HTMLElement>("[data-fit]")) {
      const span = el.firstElementChild as HTMLElement;
      const cs = getComputedStyle(el);
      const pl = parseFloat(cs.paddingLeft), pt = parseFloat(cs.paddingTop);
      const w = el.clientWidth - pl - parseFloat(cs.paddingRight), h = el.clientHeight - pt - parseFloat(cs.paddingBottom);
      if (!span.offsetWidth || !span.offsetHeight || w <= 0 || h <= 0) continue;
      span.style.transform = `translate(${pl}px, ${pt}px) scale(${w / span.offsetWidth}, ${h / span.offsetHeight})`;
    }
    // Each word turns on a prism as deep as half its width (never thinner than 21 of the ladder's 720 units).
    const unit = (room.querySelector<HTMLElement>(".ladder")?.offsetWidth ?? 720) / 720;
    for (const w of words) w.r = Math.max(21 * unit, w.out.offsetWidth / 2);
  };
  document.fonts.ready.then(fit);
  new ResizeObserver(fit).observe(stage);

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const field = room.querySelector<HTMLCanvasElement>(".room-field");
  if (field && initField(field, wall, { still })) room.toggleAttribute("data-field", true);
  if (still) return;
  room.toggleAttribute("data-motion", true);

  const ring = initRing(room.querySelector<HTMLElement>(".room-art")!);
  if (ring) room.toggleAttribute("data-ring", true);
  let ringShown: number | null = null; // the ring eases toward the scroll, like tovmach's (0.11 s)

  // Scroll distances: the walk-in is 106svh (a probe measures it), the ring gets the rest.
  const probe = document.createElement("div");
  probe.className = "room-probe";
  probe.setAttribute("aria-hidden", "true");
  room.append(probe);

  const n = { x: 0, y: 0 }, c = { x: 0, y: 0 };
  let zoom: number | null = null, last = 0, raf = 0, inView = true, spin = 0;
  const clamp = (v: number) => Math.min(1, Math.max(0, v));

  // tovmach's per-row turn: in each 2 s cycle a quarter turn that speeds up, then one that slows down; lower rows
  // start their second turn a little later, so the turns cascade down the ladder.
  const turn = (t: number, row: number) => {
    const R = (t * 30) % 60, D = 24 + row * 0.73, N = R / D;
    return ((R < D ? 0.3 * N + 0.7 * N ** 3.5 : 2 - ((60 - R) / (60 - D)) ** 3) % 1) * Math.PI / 2;
  };
  const face = (el: HTMLElement, a: number, r: number) => {
    const cs = Math.cos(a);
    if (cs <= 0.015) { el.style.visibility = "hidden"; return; }
    el.style.visibility = "visible";
    el.style.transform = `translateX(${(r * Math.sin(a)).toFixed(2)}px) scaleX(${cs.toFixed(4)})`; // rotateY, seen flat on
  };

  const tick = (now: number) => {
    raf = 0;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60;
    last = now;
    c.x += (n.x - c.x) * 0.085; c.y += (n.y - c.y) * 0.085;
    if (Math.abs(n.x - c.x) < 5e-4) c.x = n.x;
    if (Math.abs(n.y - c.y) < 5e-4) c.y = n.y;

    const W = stage.clientWidth, H = stage.clientHeight;
    const P = parseFloat(getComputedStyle(scene).perspective);
    const s0 = parseFloat(getComputedStyle(room).getPropertyValue("--s")) || 0.43; // the opening scale (room.css)
    const D = P * (1 / s0 - 1);
    const total = Math.max(0, room.offsetHeight - stage.offsetHeight);
    const zd = Math.min(total, probe.offsetHeight || total), rd = total - zd;
    const y = -room.getBoundingClientRect().top;
    const g = zd > 0 ? clamp(y / zd) : 1;
    zoom = zoom === null ? g : zoom + (g - zoom) * (1 - Math.exp(-dt / 0.12));
    if (Math.abs(g - zoom) < 0.001) zoom = g;
    const o = zoom;
    const ringP = rd > 1 ? clamp((y - zd) / rd) : g === 1 ? 1 : 0;

    // The back wall's projected scale grows from the opening scale to 1 (tovmach's curve), and the camera sits
    // where that scale is exact: P / (P + D - cam) = a.
    const X = o * (0.88 + 0.12 * o), Q = clamp((o - 0.8) / 0.2);
    const a = s0 + (1 - s0) * (X + (1 - X) * Q * Q);
    room.style.setProperty("--cam", `${(D - P * (1 / a - 1)).toFixed(2)}px`);
    const ox = W / 2 + c.x * W * 0.07, oy = H / 2 + c.y * H * 0.07;
    room.style.setProperty("--ox", `${ox.toFixed(2)}px`);
    room.style.setProperty("--oy", `${oy.toFixed(2)}px`);
    room.toggleAttribute("data-filled", o === 1);
    const k = o === 1 ? 1 : a;
    if (bar) bar.style.transform = k >= 0.999 || root.classList.contains("menu-open") ? "" : `translate(${(1 - k) * ox}px, ${(1 - k) * oy}px) scale(${k})`;

    if (inView && !document.hidden) {
      spin += dt;
      words.forEach((w, i) => { const th = turn(spin, i); face(w.out, -th, w.r); face(w.inc, Math.PI / 2 - th, w.r); });
    }
    ringShown = ringShown === null ? ringP : ringShown + (ringP - ringShown) * (1 - Math.exp(-dt / 0.11));
    if (Math.abs(ringP - ringShown) < 1e-4) ringShown = ringP;
    ring?.set(ringShown, c.x, c.y);

    // The ladder turns for as long as the room is on screen; otherwise only unsettled values keep the loop alive.
    if (inView && !document.hidden) raf = requestAnimationFrame(tick);
    else if (c.x !== n.x || c.y !== n.y || zoom !== g || ringShown !== ringP) raf = requestAnimationFrame(tick);
    else last = 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  if (bar) bar.style.transformOrigin = "0 0";
  addEventListener("scroll", kick, { passive: true });
  addEventListener("resize", () => { ring?.measure(); kick(); });
  addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse" || !inView) return;
    n.x = Math.max(-1, Math.min(1, e.clientX / innerWidth * 2 - 1));
    n.y = Math.max(-1, Math.min(1, e.clientY / innerHeight * 2 - 1));
    kick();
  }, { passive: true });
  root.addEventListener("mouseleave", () => { n.x = n.y = 0; kick(); });
  new IntersectionObserver(([en]) => { inView = en.isIntersecting; if (!inView) n.x = n.y = 0; kick(); }).observe(stage);
  document.addEventListener("visibilitychange", kick);
  kick();
}
