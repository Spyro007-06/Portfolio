import { useEffect, useRef } from 'react';
import { DESKTOP, FINE_POINTER, STACKED, ScrollTrigger, gsap, prefersReducedMotion } from '../lib/motion';
import { CHAPTER, type Slot } from './choreography';
import type { Paper, StageInput, Studio, Tier } from './studio';

const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

/** The display’s frame period: the lower quartile of 16 rAF intervals (about a quarter second), so a few slow boot frames don’t count. */
const framePeriod = () =>
  new Promise<number>((resolve) => {
    const gaps: number[] = [];
    let prev = 0;
    const tick = (now: number) => {
      if (prev) gaps.push(now - prev);
      prev = now;
      if (gaps.length < 16) requestAnimationFrame(tick);
      else resolve(gaps.sort((a, b) => a - b)[4]);
    };
    requestAnimationFrame(tick);
  });

/** The sculpture's negative space in one section, measured off the page. See `Slot` in choreography.ts. */
/** The right edge of the glyphs in `el`: a block's own box spans the column, however short its lines. */
function inkRight(el: HTMLElement) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let right = 0;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    range.selectNodeContents(node);
    for (const rect of range.getClientRects()) right = Math.max(right, rect.right);
  }
  return right;
}

function measureSlot(el: HTMLElement, vh: number): Slot | null {
  const r = el.getBoundingClientRect();
  if (!r.width || !r.height) return null; // not laid out at this breakpoint
  const d = el.dataset;
  // `data-core-beside`: the space starts right of that sibling's words, wherever this width wraps them.
  const beside = d.coreBeside ? el.parentElement?.querySelector<HTMLElement>(d.coreBeside) : null;
  const left = beside ? Math.max(r.left, inkRight(beside) + 48) : r.left;
  const width = r.right - left;
  if (width < 120) return null;
  let top = r.top + window.scrollY;
  const bottom = r.bottom + window.scrollY;
  // `data-core-after`: the space starts below that sibling. Beside a sticky column (Journey) the sculpture also keeps
  // to the part of the screen below where that column sticks.
  let above = 0;
  const after = d.coreAfter ? el.parentElement?.querySelector<HTMLElement>(d.coreAfter) : null;
  if (after) {
    const gap = 32;
    const style = getComputedStyle(after);
    if (style.position === 'sticky') {
      // Where it is stuck depends on the scroll; unstuck it starts level with the slot, at the top of their grid row.
      top += after.offsetHeight + gap;
      above = (parseFloat(style.top) || 0) + after.offsetHeight + gap;
    } else top = after.getBoundingClientRect().bottom + window.scrollY + gap;
  }
  const size = Number(d.coreFit ?? 0.86) * Math.min(width, bottom - top, vh - above);
  // Too little room (a short screen under a tall sticky column): no slot, and the sculpture stays receded here.
  if (size < 140) return null;
  return {
    top,
    bottom,
    x: left + width * Number(d.coreX ?? 0.5),
    rest: above + (vh - above) * Number(d.coreY ?? 0.5),
    size,
    ceiling: above || -Infinity,
    stage: Number(d.core),
    variant: Number(d.coreVariant ?? 0),
  };
}

/**
 * The fixed layer of the page's 3D. It always shows a still render (the poster) behind the hero and Contact; on
 * screens that can afford it, the live studio is imported after load and fades in over it, and the Living Core then
 * travels the whole page. Phones, reduced motion, Save-Data and WebGL failures all keep the stills, and every word on
 * the page stays HTML either way.
 */
export function Stage() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = ref.current!;
    const canvas = stage.querySelector('canvas')!;
    const byId = (id: string) => document.getElementById(id)!;
    const hero = byId('top');
    const about = byId('about');
    const work = byId('work');
    const journey = byId('journey');
    const contact = byId('contact');
    const contactPoster = stage.querySelector<HTMLImageElement>('.stage__poster--contact')!;
    const plates = Array.from(work.querySelectorAll<HTMLElement>('.project__plate'));
    const slots = Array.from(document.querySelectorAll<HTMLElement>('[data-core]'));
    const papers = Array.from(document.querySelectorAll<HTMLElement>('[data-paper]'));

    const input: StageInput = { chapter: CHAPTER.hero, hero: 0, work: 0, contact: 0, px: 0, py: 0, exhibits: [], slots: [], papers: [] };
    let studio: Studio | null = null;
    let booting = false;
    const stacked = matchMedia(STACKED);
    // The sculpture is on every screen of the page, so the studio runs whenever the page is visible (it pauses itself
    // in a background tab) and the layout is not stacked.
    const sync = () => {
      stage.classList.toggle('is-contact', input.chapter === CHAPTER.finale);
      studio?.setActive(!stacked.matches);
    };

    // Set cuts sit at the middles of About and Journey, where paper covers the screen.
    const marks = { aboutMid: 0, journeyMid: 0, workTop: 0 };
    const docTop = (el: Element) => el.getBoundingClientRect().top + window.scrollY;
    const measure = () => {
      const vh = window.innerHeight;
      const vw = window.innerWidth;
      marks.aboutMid = docTop(about) + about.offsetHeight / 2 - vh / 2;
      marks.journeyMid = docTop(journey) + journey.offsetHeight / 2 - vh / 2;
      marks.workTop = docTop(work);
      // Layout boxes, not the plates' animated transforms: offsetWidth/Height ignore transforms, and plates are only
      // ever clipped, never moved.
      input.exhibits = plates.map((plate) => {
        const r = plate.getBoundingClientRect();
        const top = r.top + window.scrollY;
        return {
          id: plate.closest('.project')!.id.replace('work-', ''),
          at: (top + plate.offsetHeight / 2 - vh / 2 - marks.workTop) / vh,
          x: ((r.left + plate.offsetWidth / 2) / vw) * 2 - 1,
          w: plate.offsetWidth / vw,
          h: plate.offsetHeight / vh,
        };
      });
      input.slots = slots.map((el) => measureSlot(el, vh)).filter((s): s is Slot => s !== null).sort((a, b) => a.top - b.top);
      // Paper boxes from their sections (the paper itself is scaled by GSAP; the live scale is read every frame).
      input.papers = papers.map((el): Paper => {
        const r = el.parentElement!.getBoundingClientRect();
        return {
          top: r.top + window.scrollY,
          bottom: r.bottom + window.scrollY,
          left: r.left,
          right: r.right,
          radius: parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0,
          scale: () => Number(gsap.getProperty(el, 'scaleX')) || 1,
        };
      });
    };
    const sample = (y: number) => {
      const chapter = y >= marks.journeyMid ? CHAPTER.finale : y >= marks.aboutMid ? CHAPTER.gallery : CHAPTER.hero;
      input.work = (y - marks.workTop) / window.innerHeight;
      if (chapter !== input.chapter) {
        input.chapter = chapter;
        sync();
      }
    };
    const onRefresh = () => {
      measure();
      sample(window.scrollY);
    };
    ScrollTrigger.addEventListener('refresh', onRefresh);
    onRefresh();

    const triggers = [
      ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => sample(s.scroll()) }),
      ScrollTrigger.create({ trigger: hero, start: 'top top', end: 'bottom top', onUpdate: (s) => (input.hero = s.progress) }),
      ScrollTrigger.create({ trigger: contact, start: 'top bottom', end: 'bottom bottom', onUpdate: (s) => (input.contact = s.progress) }),
      // The contact still is only fetched once someone is heading that way: two screens before it arrives.
      ScrollTrigger.create({
        trigger: contact,
        start: () => `top bottom+=${window.innerHeight * 2}`,
        once: true,
        onEnter: () => (contactPoster.src = contactPoster.dataset.src!),
      }),
    ];

    const fine = matchMedia(FINE_POINTER);
    const onPointer = (e: PointerEvent) => {
      if (!fine.matches || e.pointerType !== 'mouse') return;
      input.px = (e.clientX / window.innerWidth) * 2 - 1;
      input.py = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    let cancelled = false;
    const wantsWebGL = () =>
      !stacked.matches && !prefersReducedMotion() && !(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

    const boot = async () => {
      if (cancelled || studio || booting || !wantsWebGL()) return;
      booting = true;
      const tier: Tier = matchMedia(DESKTOP).matches && (navigator.hardwareConcurrency ?? 8) > 4 ? 'high' : 'balanced';
      try {
        const [{ createStudio }, period] = await Promise.all([import('./studio'), framePeriod()]);
        if (cancelled) return;
        if (import.meta.env.DEV) console.info(`Studio: display frame period ${period.toFixed(1)} ms`);
        const created = await createStudio(canvas, input, tier, period);
        if (cancelled) return created.dispose();
        studio = created;
        if (import.meta.env.DEV) Object.assign(window, { __studio: studio, __stage: input });
        stage.classList.add('is-live');
        performance.mark('studio:live'); // boot time, readable in DevTools' timings
        sync();
      } catch (error) {
        // No WebGL, a blocked context or a failed chunk: the poster simply stays.
        if (import.meta.env.DEV) console.warn('Studio unavailable, keeping the still render.', error);
      } finally {
        booting = false;
      }
    };

    // Rotating a tablet moves between the stacked layout (stills in the flow) and the stage.
    const onStacked = () => {
      sync();
      if (!stacked.matches) void boot();
    };
    stacked.addEventListener('change', onStacked);

    // A GPU reset drops the live layer back to the poster, and the studio is rebuilt once the context returns.
    const onLost = (e: Event) => {
      e.preventDefault();
      stage.classList.remove('is-live');
      studio?.dispose();
      studio = null;
    };
    const onRestored = () => void boot();
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);

    let idle = 0;
    const start = () => {
      idle = typeof requestIdleCallback === 'function' ? requestIdleCallback(() => void boot(), { timeout: 1500 }) : window.setTimeout(() => void boot(), 300);
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });

    return () => {
      cancelled = true;
      if (typeof cancelIdleCallback === 'function') cancelIdleCallback(idle);
      window.clearTimeout(idle);
      window.removeEventListener('load', start);
      window.removeEventListener('pointermove', onPointer);
      stacked.removeEventListener('change', onStacked);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      ScrollTrigger.removeEventListener('refresh', onRefresh);
      triggers.forEach((t) => t.kill());
      studio?.dispose();
      studio = null;
      stage.classList.remove('is-live');
    };
  }, []);

  return (
    <div className="stage" ref={ref} aria-hidden="true">
      {/* The stage is hidden in stacked layouts; the blank source keeps those screens from fetching its stills. */}
      <picture>
        <source media={STACKED} srcSet={BLANK} />
        <img className="stage__poster stage__poster--hero" src="/renders/hero-wide.webp" alt="" width={1920} height={1080} decoding="async" fetchPriority="high" />
      </picture>
      <picture>
        <source media={STACKED} srcSet={BLANK} />
        <img className="stage__poster stage__poster--contact" data-src="/renders/contact-wide.webp" alt="" width={1920} height={1080} decoding="async" />
      </picture>
      <canvas />
    </div>
  );
}
