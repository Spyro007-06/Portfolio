import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import type { Conditions } from "./index";

/** Selected work: each exhibit gets the motion its material suggests. Returns cleanup for anything outside GSAP. */
export function showcases(c: Conditions) {
  const cleanups: (() => void)[] = [];
  for (const show of document.querySelectorAll<HTMLElement>(".show")) {
    const stage = show.querySelector<HTMLElement>(".show-stage")!;
    // The exhibit opens out of a rounded inset as it arrives (not on phones: clip-path repaints every frame).
    if (!c.mobile) gsap.fromTo(stage, { clipPath: "inset(9% 7% 9% 7% round 14px)" }, {
      clipPath: "inset(-15% -15% -15% -15% round 0px)", ease: "none", // ends past the edges: depth layers and shadows aren't cut
      scrollTrigger: { trigger: stage, start: "top bottom", end: "top 30%", scrub: true },
    });
    const title = show.querySelector<HTMLElement>("[data-split]");
    if (title) {
      const chars = SplitText.create(title, { type: "lines,chars", mask: "lines", linesClass: "tl", aria: "none" }).chars;
      gsap.from(chars, { yPercent: 110, stagger: 0.018, duration: 1, ease: "expo.out", scrollTrigger: { trigger: title, start: "top 88%", once: true } });
    }
    // Each exhibit assembles in its own way as it arrives (scrubbed, so it reads at the visitor's pace).
    if (!c.mobile) assemble(show, stage);
    // Metadata: index, context and year rise in after the title.
    gsap.from(show.querySelectorAll(".show-meta span, .show-facts > div"), {
      yPercent: 60, opacity: 0, stagger: 0.06, duration: 0.8, ease: "power3.out",
      scrollTrigger: { trigger: show.querySelector(".show-info"), start: "top 80%", once: true },
    });
    if (c.fine && !c.mobile) cleanups.push(hoverDepth(stage));
    // Depth: layers of the exhibit move at different rates.
    if (!c.mobile) for (const el of show.querySelectorAll<HTMLElement>("[data-depth]")) {
      const d = Number(el.dataset.depth);
      gsap.fromTo(el, { y: 60 * d }, { y: -60 * d, ease: "none", scrollTrigger: { trigger: stage, start: "top bottom", end: "bottom top", scrub: true } });
    }
    // Steps light one by one as they reach the reading line.
    for (const li of show.querySelectorAll<HTMLElement>("[data-step]")) {
      ScrollTrigger.create({
        trigger: li, start: "top 72%",
        onEnter: () => li.classList.add("is-lit"), onLeaveBack: () => li.classList.remove("is-lit"),
      });
    }
  }
  return () => {
    cleanups.forEach(f => f());
    document.querySelectorAll(".is-lit").forEach(el => el.classList.remove("is-lit"));
  };
}

/** The reveal follows the material: Musify's screens tip up out of perspective with the crop and phone arriving
 *  from either side; the Financial Agent's window swings in and its pipeline stages follow. */
function assemble(show: HTMLElement, stage: HTMLElement) {
  const st = { trigger: stage, start: "top bottom", end: "top 25%", scrub: true };
  const q = (s: string) => show.querySelector<HTMLElement>(s);
  const tl = gsap.timeline({ scrollTrigger: st, defaults: { ease: "power2.out" } });
  if (q(".screens")) {
    tl.from(q(".screen-desk"), { rotationX: 24, scale: 0.9, transformOrigin: "50% 100%" }, 0)
      .from(q(".screen-crop"), { xPercent: -60, rotationY: 28, opacity: 0 }, 0.25);
    if (q(".screen-phone")) tl.from(q(".screen-phone"), { xPercent: 70, rotationY: -24, opacity: 0 }, 0.35);
  } else if (q(".layers")) {
    tl.from(q(".fa-win"), { xPercent: -14, rotationY: 16, transformOrigin: "0% 50%" }, 0)
      .from(show.querySelectorAll(".layer-flow li"), { xPercent: 12, opacity: 0, stagger: 0.05 }, 0.2);
  } else if (q(".steps")) {
    tl.from(show.querySelectorAll(".step-num"), { xPercent: -40, opacity: 0, stagger: 0.08 }, 0);
  } else if (q(".voice")) {
    tl.from(q(".voice"), { y: 90 }, 0); // y only: hover owns the rotation; full opacity keeps its text at contrast
  }
}

/** Hover: the stage tilts toward the pointer and each depth layer shifts by its own depth. */
function hoverDepth(stage: HTMLElement) {
  // Tilt only pure imagery: an exhibit with controls must hold still under the pointer, or a press that starts on
  // a button ends beside it. Musify tilts its screens only; Voice RAG and the Financial Agent don't tilt.
  const host = stage.querySelector<HTMLElement>(".screens-stage") ?? (stage.querySelector("[data-exhibit]") ? null : stage);
  const body = host === stage ? stage.firstElementChild as HTMLElement | null : host;
  if (!host || !body) return () => {};
  const rx = gsap.quickTo(body, "rotationX", { duration: 0.8, ease: "power3" });
  const ry = gsap.quickTo(body, "rotationY", { duration: 0.8, ease: "power3" });
  const layers = [...host.querySelectorAll<HTMLElement>("[data-depth]")].map(el => ({ d: Number(el.dataset.depth), x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3" }) }));
  let r: DOMRect | null = null; // measured once per hover, dropped on scroll
  const move = (e: PointerEvent) => {
    r ??= host.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
    rx(-py * 5); ry(px * 7);
    layers.forEach(l => l.x(px * 18 * l.d));
  };
  const leave = () => { r = null; rx(0); ry(0); layers.forEach(l => l.x(0)); };
  const drop = () => { r = null; };
  addEventListener("scroll", drop, { passive: true });
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerleave", leave);
  return () => { host.removeEventListener("pointermove", move); host.removeEventListener("pointerleave", leave); removeEventListener("scroll", drop); };
}

/** Contextual label: a small tag follows the pointer over elements with data-cursor. The native cursor stays. */
export function contextualCursor() {
  const tag = document.querySelector<HTMLElement>(".cursor-label");
  if (!tag) return () => {};
  const x = gsap.quickTo(tag, "x", { duration: 0.35, ease: "power3" });
  const y = gsap.quickTo(tag, "y", { duration: 0.35, ease: "power3" });
  const move = (e: PointerEvent) => {
    x(e.clientX + 18); y(e.clientY + 18);
    const host = (e.target as Element).closest<HTMLElement>("[data-cursor]");
    if (host) tag.textContent = host.dataset.cursor!;
    tag.classList.toggle("is-on", !!host);
  };
  const off = () => tag.classList.remove("is-on");
  addEventListener("pointermove", move, { passive: true });
  document.addEventListener("pointerleave", off);
  return () => { removeEventListener("pointermove", move); document.removeEventListener("pointerleave", off); off(); };
}
