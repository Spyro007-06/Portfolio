import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

/** Every reveal, scrub and smooth-scroll lives behind this query; without it the page is static and complete. */
export const MOTION = '(prefers-reduced-motion: no-preference)';
/** Cursor and magnetic targets: a real mouse or trackpad only, never touch. */
export const FINE_POINTER = '(hover: hover) and (pointer: fine)';
export const DESKTOP = '(min-width: 1024px)';
/** Phones and portrait tablets: copy and image stack, so there is no fixed 3D stage (mirrored in the CSS). */
export const STACKED = '(max-width: 767.98px), (max-aspect-ratio: 23/20)';

export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let lenis: Lenis | null = null;

/** Smooth wheel scrolling on GSAP's ticker, so Lenis and ScrollTrigger share one clock. Touch keeps native scrolling. */
export function startSmoothScroll() {
  if (prefersReducedMotion()) return () => {};
  lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95 });
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (time: number) => lenis?.raf(time * 1000);
  // First in the ticker: the page has moved before anything (the live thread) draws for this frame.
  gsap.ticker.add(tick, false, true);
  gsap.ticker.lagSmoothing(0);
  if (import.meta.env.DEV) Object.assign(window, { __lenis: lenis, __st: ScrollTrigger });
  return () => {
    gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
  };
}

export function lockScroll(locked: boolean) {
  if (locked) lenis?.stop();
  else lenis?.start();
}

/** Scroll to a section and give it keyboard focus, so in-page links behave like real navigation. */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return false;
  const top = id === 'top' ? 0 : el.getBoundingClientRect().top + window.scrollY;
  if (lenis) lenis.scrollTo(top, { duration: 1.4, easing: (t) => 1 - Math.pow(1 - t, 4) });
  else window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
  history.replaceState(null, '', id === 'top' ? location.pathname : `#${id}`);
  return true;
}

/** One delegated handler for every in-page link. Without JavaScript the same links still jump natively. */
export function handleAnchorClicks() {
  const onClick = (event: MouseEvent) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const link = (event.target as Element | null)?.closest?.('a[href^="#"]');
    const id = link?.getAttribute('href')?.slice(1);
    if (id && scrollToId(id)) event.preventDefault();
  };
  document.addEventListener('click', onClick);
  return () => document.removeEventListener('click', onClick);
}

/**
 * Masked line reveal for a heading, played once when it scrolls in. SplitText re-splits on resize and font load and
 * carries the animation's progress over, so lines never re-break mid-animation.
 */
export function revealLines(target: Element, vars: { start?: string; delay?: number; stagger?: number } = {}) {
  return SplitText.create(target, {
    type: 'lines',
    mask: 'lines',
    autoSplit: true,
    linesClass: 'line',
    onSplit: (self) =>
      gsap.from(self.lines, {
        yPercent: 110,
        duration: 1.15,
        ease: 'expo.out',
        stagger: vars.stagger ?? 0.09,
        delay: vars.delay ?? 0,
        scrollTrigger: { trigger: target, start: vars.start ?? 'top 86%', once: true },
      }),
  });
}

/** Fade-and-rise for a group of elements, staggered, once. */
export function revealUp(targets: gsap.TweenTarget, trigger: Element, vars: { start?: string; stagger?: number; y?: number; delay?: number } = {}) {
  return gsap.from(targets, {
    y: vars.y ?? 28,
    // Opacity, not autoAlpha: visibility:hidden would make unrevealed links unfocusable and hide them from screen readers.
    opacity: 0,
    duration: 1,
    ease: 'expo.out',
    stagger: vars.stagger ?? 0.07,
    delay: vars.delay ?? 0,
    scrollTrigger: { trigger, start: vars.start ?? 'top 86%', once: true },
  });
}

/** Keyboard focus that lands inside content still waiting for its entrance finishes that entrance at once. */
export function revealOnFocus() {
  const onFocus = (event: FocusEvent) => {
    const target = event.target as Node;
    for (const st of ScrollTrigger.getAll()) {
      if (st.vars.once && st.animation && st.trigger instanceof Element && st.trigger.contains(target)) st.animation.progress(1);
    }
  };
  document.addEventListener('focusin', onFocus);
  return () => document.removeEventListener('focusin', onFocus);
}

/** The reading line, as a percentage of the viewport's height from the top. The live thread is drawn down to it
 *  (READ in src/stage/thread.ts); the 2D spine fills to it and its nodes light as it passes them. */
export const READ_LINE = '60%';

/**
 * The 2D spine, everywhere the live thread is not drawn (and the node labels everywhere): each spined section's rail
 * fills down to the reading line, and every thread node lights once the reading line has passed it, going out again
 * if the reader goes back above it. With reduced motion the rail is simply full and every node lit (CSS).
 */
export function drawSpine() {
  const mm = gsap.matchMedia();
  mm.add(MOTION, () => {
    document.querySelectorAll('.spined').forEach((section) =>
      gsap.fromTo(
        section,
        { '--fill': 0 },
        { '--fill': 1, ease: 'none', scrollTrigger: { trigger: section, start: `top ${READ_LINE}`, end: `bottom ${READ_LINE}`, scrub: true } },
      ),
    );
    document.querySelectorAll<HTMLElement>('[data-thread]').forEach((node) =>
      ScrollTrigger.create({
        trigger: node,
        start: `center ${READ_LINE}`,
        onEnter: () => node.classList.add('is-lit'),
        onLeaveBack: () => node.classList.remove('is-lit'),
      }),
    );
  });
  return () => mm.revert();
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
