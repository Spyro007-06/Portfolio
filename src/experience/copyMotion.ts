import { gsap } from '../lib/motion';

/**
 * AETHER only: each chapter's intro paragraph arrives word by word.
 *
 * The scenes already scrub every intro paragraph's opacity from 0 to 1 with the scroll. This reads that value each
 * frame and hands it to CSS as --p, which staggers the words inside the paragraph (see aether.css). It owns no
 * timeline of its own, so the words follow the scroll forwards, backwards, at any scrub speed and after a mid-page
 * refresh, and a paragraph is whole whenever its scene has finished revealing it. The full sentence stays in the
 * DOM for assistive technology; the split copy is aria-hidden.
 */
const TARGETS = '.scene :is(.body, .closing)';

export function revealWords() {
  const items = Array.from(document.querySelectorAll<HTMLElement>(TARGETS)).map((element) => {
    const text = element.textContent ?? '';
    const parts = text.split(/(\s+)/);
    const count = parts.filter((part) => part.trim()).length;
    const visual = document.createElement('span');
    visual.setAttribute('aria-hidden', 'true');
    let index = 0;
    for (const part of parts) {
      if (!part.trim()) {
        visual.append(part);
        continue;
      }
      const word = document.createElement('span');
      word.className = 'aether-word';
      word.textContent = part;
      word.style.setProperty('--w', (count > 1 ? index / (count - 1) : 0).toFixed(3));
      visual.append(word);
      index += 1;
    }
    const label = Object.assign(document.createElement('span'), { className: 'sr-only', textContent: text });
    // Each target is a React <p> with a single string child, which React writes as textContent and never
    // reconciles node by node, so swapping the children and restoring the text on cleanup is safe.
    element.replaceChildren(label, visual);
    element.classList.add('is-split');
    return { element, text, last: -1 };
  });

  const update = () => {
    for (const item of items) {
      const opacity = item.element.style.opacity === '' ? 1 : Number(item.element.style.opacity);
      if (Math.abs(opacity - item.last) < 0.002) continue;
      item.last = opacity;
      item.element.style.setProperty('--p', opacity.toFixed(3));
    }
  };
  gsap.ticker.add(update);
  update();

  return () => {
    gsap.ticker.remove(update);
    for (const { element, text } of items) {
      element.textContent = text;
      element.classList.remove('is-split');
      element.style.removeProperty('--p');
    }
  };
}
