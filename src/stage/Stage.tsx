import { useEffect, useRef } from 'react';
import { DESKTOP, FINE_POINTER, STACKED, ScrollTrigger, prefersReducedMotion } from '../lib/motion';
import type { StageInput, Studio, Tier } from './studio';

const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

/**
 * The fixed layer behind the hero and contact sections. It always shows a still render (the poster); on screens
 * that can afford it, the live studio is imported after load and fades in over it. Phones, reduced motion,
 * Save-Data and WebGL failures all keep the poster, and every word on the page stays HTML either way.
 */
export function Stage() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = ref.current!;
    const canvas = stage.querySelector('canvas')!;
    const hero = document.getElementById('top')!;
    const contact = document.getElementById('contact')!;
    const contactPoster = stage.querySelector<HTMLImageElement>('.stage__poster--contact')!;

    const input: StageInput = { hero: 0, contact: 0, inContact: false, px: 0, py: 0 };
    let studio: Studio | null = null;
    let booting = false;
    let heroOn = true;
    let contactOn = false;
    const stacked = matchMedia(STACKED);
    const sync = () => {
      stage.classList.toggle('is-contact', contactOn);
      input.inContact = contactOn;
      studio?.setActive((heroOn || contactOn) && !stacked.matches);
    };

    const triggers = [
      ScrollTrigger.create({ trigger: hero, start: 'top top', end: 'bottom top', onUpdate: (s) => (input.hero = s.progress) }),
      ScrollTrigger.create({ trigger: contact, start: 'top bottom', end: 'bottom bottom', onUpdate: (s) => (input.contact = s.progress) }),
      ScrollTrigger.create({ trigger: hero, start: 'top bottom', end: 'bottom top', onToggle: (s) => ((heroOn = s.isActive), sync()) }),
      ScrollTrigger.create({
        trigger: contact,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (s) => ((contactOn = s.isActive), sync()),
      }),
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
        const { createStudio } = await import('./studio');
        if (cancelled) return;
        const created = await createStudio(canvas, input, tier);
        if (cancelled) return created.dispose();
        studio = created;
        if (import.meta.env.DEV) Object.assign(window, { __studio: studio });
        stage.classList.add('is-live');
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
