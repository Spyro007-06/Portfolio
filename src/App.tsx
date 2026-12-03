import { lazy, Suspense, useEffect, useSyncExternalStore } from 'react';
import { Story } from './story/Story';
import { ScrollTrigger, startSmoothScroll } from './lib/motion';
import { Nav } from './components/Nav';
import { Rail } from './components/Rail';
import { Hero } from './scenes/Hero';
import { Hall } from './scenes/Hall';
import { Forge } from './scenes/Forge';
import { Pantheon } from './scenes/Pantheon';
import { Ascent } from './scenes/Ascent';
import { Gates } from './scenes/Gates';
import { Footer } from './scenes/Footer';

// The 3D world (and three.js with it) only downloads for visitors who opt in with ?aether=1.
const AetherCanvas = lazy(() => import('./experience/AetherCanvas').then((module) => ({ default: module.AetherCanvas })));
const AETHER_FONTS = 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Inter:wght@400;500;600&display=swap';

// phones get the story cards; tablets and desktop keep the scrolling chapters
const PHONE = '(max-width: 767.98px)';
const onPhoneChange = (cb: () => void) => {
  const mq = matchMedia(PHONE);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
};

export default function App() {
  const phone = useSyncExternalStore(onPhoneChange, () => matchMedia(PHONE).matches);
  const aetherPreview = !phone
    && new URLSearchParams(window.location.search).get('aether') === '1'
    && !matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    const stop = startSmoothScroll();
    // measurements depend on fonts and painted images, so re-measure once they have arrived
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener('load', refresh);
    return () => {
      stop();
      window.removeEventListener('load', refresh);
    };
  }, []);

  // AETHER's own type system (see experience/aether.css); the chapters re-measure once its fonts have arrived.
  useEffect(() => {
    if (!aetherPreview) return;
    const root = document.documentElement;
    root.dataset.aether = '';
    const fonts = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: AETHER_FONTS });
    fonts.onload = () => document.fonts?.ready.then(() => ScrollTrigger.refresh());
    document.head.append(fonts);
    // Word-by-word intro paragraphs: a small chunk of its own, fetched only with the flag.
    let undoWords: (() => void) | undefined;
    let active = true;
    void import('./experience/copyMotion').then(({ revealWords }) => {
      if (active) undoWords = revealWords();
    });
    return () => {
      active = false;
      undoWords?.();
      delete root.dataset.aether;
      fonts.remove();
    };
  }, [aetherPreview]);

  if (phone) return <Story />;

  return (
    <>
      <a className="skip" href="#about">
        Skip to content
      </a>
      <Nav />
      <Rail />
      {aetherPreview && (
        <Suspense fallback={null}>
          <AetherCanvas />
        </Suspense>
      )}
      <main>
        <Hero />
        <Hall />
        <Forge />
        <Pantheon />
        <Ascent />
        <Gates />
      </main>
      <Footer />
    </>
  );
}
