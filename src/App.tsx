import { useEffect } from 'react';
import { ScrollTrigger, drawSpine, handleAnchorClicks, revealOnFocus, startSmoothScroll } from './lib/motion';
import { Nav } from './components/Nav';
import { Pointer } from './components/Pointer';
import { Stage } from './stage/Stage';
import { Hero } from './sections/Hero';
import { About } from './sections/About';
import { Work } from './sections/Work';
import { Expertise } from './sections/Expertise';
import { Journey } from './sections/Journey';
import { Contact, Footer } from './sections/Contact';

export default function App() {
  useEffect(() => {
    const stopScroll = startSmoothScroll();
    const stopAnchors = handleAnchorClicks();
    const stopFocus = revealOnFocus();
    const stopSpine = drawSpine();
    // Positions depend on web fonts and late layout, so measure again once both have settled.
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener('load', refresh);
    return () => {
      stopScroll();
      stopAnchors();
      stopFocus();
      stopSpine();
      window.removeEventListener('load', refresh);
    };
  }, []);

  return (
    <>
      <a className="skip" href="#about">
        Skip to content
      </a>
      <Pointer />
      <Nav />
      <Stage />
      <main id="main">
        <Hero />
        <About />
        <Work />
        <Expertise />
        <Journey />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
