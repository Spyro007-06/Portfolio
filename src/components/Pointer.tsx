import { useEffect, useRef } from 'react';
import { FINE_POINTER, MOTION, gsap } from '../lib/motion';

const MAGNET = 0.32; // share of the pointer's offset from a target's centre that the target follows
const MAGNET_MAX = 14; // px

/**
 * Desktop pointer layer: a blend-mode dot that grows over links, a labelled disc over projects, and magnetic pull on
 * elements marked data-magnetic. Mounted only for a fine pointer with motion allowed; touch devices never see it.
 */
export function Pointer() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cursor = ref.current!;
    const query = matchMedia(`${FINE_POINTER} and ${MOTION}`);
    let teardown: (() => void) | null = null;

    const setup = () => {
      teardown?.();
      teardown = null;
      if (!query.matches) return;

      const root = document.documentElement;
      const label = cursor.querySelector('.cursor__label')!;
      const x = gsap.quickTo(cursor, 'x', { duration: 0.18, ease: 'power3' });
      const y = gsap.quickTo(cursor, 'y', { duration: 0.18, ease: 'power3' });
      let magnet: HTMLElement | null = null;
      let magnetX: ((v: number) => void) | null = null;
      let magnetY: ((v: number) => void) | null = null;

      const release = () => {
        if (!magnet) return;
        gsap.to(magnet, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.45)' });
        magnet = magnetX = magnetY = null;
      };

      const onMove = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') return;
        root.classList.add('has-cursor');
        cursor.classList.remove('is-hidden');
        x(event.clientX);
        y(event.clientY);

        const target = event.target as Element;
        const labelled = target.closest<HTMLElement>('[data-cursor]');
        cursor.classList.toggle('is-label', !!labelled);
        if (labelled && label.textContent !== labelled.dataset.cursor) label.textContent = labelled.dataset.cursor!;
        cursor.classList.toggle('is-link', !labelled && !!target.closest('a, button, [role="button"]'));

        const m = target.closest<HTMLElement>('[data-magnetic]');
        if (m !== magnet) {
          release();
          if (m) {
            magnet = m;
            magnetX = gsap.quickTo(m, 'x', { duration: 0.45, ease: 'power3' });
            magnetY = gsap.quickTo(m, 'y', { duration: 0.45, ease: 'power3' });
          }
        }
        if (magnet && magnetX && magnetY) {
          // Measure without the element's own pull, or it would chase itself.
          const r = magnet.getBoundingClientRect();
          const ox = Number(gsap.getProperty(magnet, 'x'));
          const oy = Number(gsap.getProperty(magnet, 'y'));
          const dx = event.clientX - (r.left - ox + r.width / 2);
          const dy = event.clientY - (r.top - oy + r.height / 2);
          magnetX(gsap.utils.clamp(-MAGNET_MAX, MAGNET_MAX, dx * MAGNET));
          magnetY(gsap.utils.clamp(-MAGNET_MAX, MAGNET_MAX, dy * MAGNET));
        }
      };
      const onDown = () => cursor.classList.add('is-down');
      const onUp = () => cursor.classList.remove('is-down');
      const onLeave = () => {
        cursor.classList.add('is-hidden');
        release();
      };

      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerdown', onDown, { passive: true });
      window.addEventListener('pointerup', onUp, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
      teardown = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointerup', onUp);
        document.documentElement.removeEventListener('pointerleave', onLeave);
        release();
        root.classList.remove('has-cursor');
        cursor.className = 'cursor is-hidden';
      };
    };

    setup();
    query.addEventListener('change', setup);
    return () => {
      query.removeEventListener('change', setup);
      teardown?.();
    };
  }, []);

  return (
    <div className="cursor is-hidden" ref={ref} aria-hidden="true">
      <span className="cursor__dot" />
      <span className="cursor__label" />
    </div>
  );
}
