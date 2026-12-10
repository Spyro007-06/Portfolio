import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { scrollProgress } from "./progress";
import { showcases, contextualCursor } from "./showcase";

gsap.registerPlugin(ScrollTrigger, SplitText);

export interface Conditions { desktop: boolean; tablet: boolean; mobile: boolean; fine: boolean }

/**
 * Native scroll throughout (no smooth-scroll library, no hijacking). Everything is built inside one
 * gsap.matchMedia context, in page order, so a breakpoint change reverts and rebuilds it cleanly.
 */
export function initMotion() {
  const root = document.documentElement;
  root.classList.add("motion-live");
  const mm = gsap.matchMedia();
  mm.add({
    desktop: "(min-width: 1024px)",
    tablet: "(min-width: 768px) and (max-width: 1023px)",
    mobile: "(max-width: 767px)",
    fine: "(pointer: fine) and (hover: hover)",
  }, ctx => {
    const c = ctx.conditions as unknown as Conditions;
    const cleanups: (() => void)[] = [];
    kinetic();
    fades();
    drift(c);
    cleanups.push(showcases(c));
    scrollProgress();
    if (c.fine && !c.mobile) cleanups.push(contextualCursor());
    ScrollTrigger.sort(); // the Voice RAG pin adds spacing: measure in page order, with it in place
    ScrollTrigger.refresh();
    return () => cleanups.forEach(f => f());
  });
  // Late layout changes (fonts, the capability tabs collapsing their panels, images) move every trigger below
  // them: measure again whenever the page's height settles at a new value.
  let height = 0, t = 0;
  new ResizeObserver(([en]) => {
    const h = Math.round(en.contentRect.height);
    if (height && h !== height) { clearTimeout(t); t = window.setTimeout(() => ScrollTrigger.refresh(), 120); }
    height = h;
  }).observe(document.querySelector("main")!);
}

/** Kinetic headlines: each word block rises through its own mask as the heading enters. */
function kinetic() {
  for (const h of document.querySelectorAll<HTMLElement>("[data-kinetic]")) {
    const lines = [...h.querySelectorAll<HTMLElement>(".kw")].flatMap(kw =>
      SplitText.create(kw, { type: "lines", mask: "lines", linesClass: "tl", aria: "none" }).lines);
    gsap.from(lines, {
      yPercent: 110, rotate: 2, transformOrigin: "0% 100%", duration: 1.2, ease: "expo.out", stagger: 0.09,
      scrollTrigger: { trigger: h, start: "top 85%", once: true },
    });
  }
}

/** Body copy and small items fade up in batches as they arrive. Opacity only, never visibility: links inside stay
 *  focusable, and focusing one scrolls it in, which reveals it. */
function fades() {
  const items = gsap.utils.toArray<HTMLElement>("[data-fade], .jy, .also li");
  gsap.set(items, { opacity: 0, y: 24 });
  ScrollTrigger.batch(items, {
    start: "top 90%", once: true,
    onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.07, overwrite: true }),
  });
}

/** Large numerals and principle titles drift sideways against the scroll. */
function drift(c: Conditions) {
  for (const el of document.querySelectorAll<HTMLElement>("[data-drift]")) {
    const dir = Number(el.dataset.drift) || 1;
    gsap.fromTo(el, { xPercent: -6 * dir }, {
      xPercent: 6 * dir * (c.mobile ? 0.5 : 1), ease: "none",
      scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
    });
  }
}
