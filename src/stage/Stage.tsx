import { useEffect, useRef } from 'react';
import { DESKTOP, FINE_POINTER, STACKED, ScrollTrigger, gsap, prefersReducedMotion } from '../lib/motion';
import type { Kind, Node } from './path';
import type { Frame, Tier, ThreadView } from './thread';

/** A box in document pixels from the layout itself, ignoring transforms: reveals move some nodes' ancestors. */
function docBox(el: HTMLElement) {
  let x = 0;
  let y = 0;
  for (let e: HTMLElement | null = el; e; e = e.offsetParent as HTMLElement | null) {
    x += e.offsetLeft;
    y += e.offsetTop;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

/** Every `[data-thread]` box in reading order: the thread passes through or forms round each one (see path.ts). Nodes
 *  hidden at this breakpoint (no offsetParent) are skipped. */
function measure(): Node[] {
  return Array.from(document.querySelectorAll<HTMLElement>('[data-thread]')).flatMap((el) =>
    el.offsetParent ? [{ kind: el.dataset.thread as Kind, ...docBox(el), z: Number(el.dataset.z ?? 0), phase: Number(el.dataset.phase ?? 0.6) }] : [],
  );
}

/**
 * The fixed canvas behind the page, where the thread is drawn. Where it is expected (not stacked, no reduced motion;
 * set early by the script in index.html as `html.thread-3d`), the 2D rail and drawings stay hidden; the live thread is
 * imported after load and draws itself in. If it cannot run (Save-Data, no WebGL, a failed chunk, a lost context),
 * `thread-3d` comes off and the 2D spine takes over. Every word on the page is HTML either way.
 */
export function Stage() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const root = document.documentElement;
    const stacked = matchMedia(STACKED);
    const fine = matchMedia(FINE_POINTER);
    const saveData = !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const wantsWebGL = () => !stacked.matches && !prefersReducedMotion() && !saveData;

    let view: ThreadView | null = null;
    let booting = false;
    let failed = false;
    let cancelled = false;
    const state: Frame = { scroll: window.scrollY, px: 0, py: 0, intro: 0, time: 0 };
    const pointer = { x: 0, y: 0 };

    const sync = () => {
      root.classList.toggle('thread-live', !!view && !stacked.matches);
      root.classList.toggle('thread-3d', !failed && wantsWebGL());
    };

    const tick = (time: number) => {
      if (!view || stacked.matches) return;
      state.scroll = window.scrollY;
      state.px += (pointer.x - state.px) * 0.05;
      state.py += (pointer.y - state.py) * 0.05;
      state.time = time;
      view.render(state);
    };

    const onRefresh = () => view?.setNodes(measure());
    ScrollTrigger.addEventListener('refresh', onRefresh);

    const onPointer = (e: PointerEvent) => {
      if (!fine.matches || e.pointerType !== 'mouse') return;
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    let intro: gsap.core.Tween | null = null;
    const boot = async () => {
      if (cancelled || view || booting) return;
      if (!wantsWebGL()) return sync();
      booting = true;
      const tier: Tier = matchMedia(DESKTOP).matches && (navigator.hardwareConcurrency ?? 8) > 4 ? 'high' : 'balanced';
      try {
        const { createThread } = await import('./thread');
        if (cancelled) return;
        const created = await createThread(canvas, tier, measure());
        if (cancelled) return created.dispose();
        view = created;
        failed = false;
        if (import.meta.env.DEV) Object.assign(window, { __thread: view, __threadState: state });
        sync();
        // Rendered on GSAP's ticker after Lenis has moved the page (Lenis takes the ticker's first slot), so the line
        // and the text it threads through are always drawn for the same scroll position.
        gsap.ticker.add(tick);
        performance.mark('thread:live');
        // The first time, the tip draws the hero coil in from its free end down to where it becomes the page's line.
        intro ??= gsap.to(state, { intro: 1, duration: 3.4, ease: 'power2.inOut', delay: 0.15 });
      } catch (error) {
        failed = true;
        sync();
        if (import.meta.env.DEV) console.warn('Thread unavailable, keeping the 2D spine.', error);
      } finally {
        booting = false;
      }
    };

    // Rotating a tablet moves between the stacked layout (2D spine) and the live thread.
    const onStacked = () => {
      sync();
      if (!stacked.matches) void boot();
    };
    stacked.addEventListener('change', onStacked);

    // A GPU reset drops back to the 2D spine; the thread is rebuilt once the context returns.
    const onLost = (e: Event) => {
      e.preventDefault();
      gsap.ticker.remove(tick);
      view?.dispose();
      view = null;
      failed = true;
      sync();
    };
    const onRestored = () => {
      failed = false;
      void boot();
    };
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);

    sync();
    let idle = 0;
    const start = () => {
      idle = typeof requestIdleCallback === 'function' ? requestIdleCallback(() => void boot(), { timeout: 600 }) : window.setTimeout(() => void boot(), 200);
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
      gsap.ticker.remove(tick);
      intro?.kill();
      view?.dispose();
      view = null;
      root.classList.remove('thread-live');
    };
  }, []);

  return <canvas className="stage" ref={ref} aria-hidden="true" />;
}
