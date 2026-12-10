/** In-page navigation: same-page hash links scroll natively (smoothly unless reduced motion is set) and move focus. */

/** The element a same-page link points at, or null when the link leaves this page. */
export function sameTarget(href: string, here: Location = location): HTMLElement | null {
  const url = new URL(href, here.href);
  if (url.origin !== here.origin || url.pathname !== here.pathname || !url.hash) return null;
  return document.getElementById(decodeURIComponent(url.hash.slice(1)));
}

let jump = 0; // the latest goTo; an older one stops resuming

export function goTo(target: HTMLElement) {
  const id = ++jump;
  const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  target.scrollIntoView({ behavior });
  // Motion re-measuring the page (it resets the scroll position) can cut a smooth scroll short without a
  // scrollend: if the page stalls short of the target, resume. Bounded, and the reader's wheel or touch wins.
  let n = 0, last = -1;
  const ac = new AbortController();
  for (const ev of ["wheel", "touchstart", "keydown", "pointerdown"]) addEventListener(ev, () => { n = 99; }, { passive: true, signal: ac.signal });
  const check = () => {
    const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    if (id !== jump || ++n > 12 || Math.abs(target.getBoundingClientRect().top - pad) <= 4) return ac.abort();
    if (scrollY === last) target.scrollIntoView({ behavior });
    last = scrollY;
    setTimeout(check, 250);
  };
  setTimeout(check, 250);
  // Focus follows the jump so keyboard and screen-reader users land where they asked to go.
  if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
  target.focus({ preventScroll: true });
}

export function initNav() {
  document.addEventListener("click", e => {
    const a = (e.target as Element).closest<HTMLAnchorElement>("a[data-nav]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const target = sameTarget(a.href);
    if (!target) return;
    e.preventDefault();
    document.dispatchEvent(new CustomEvent("menu:close"));
    history.pushState(null, "", a.hash === "#top" ? location.pathname : a.hash);
    goTo(target);
  });
}
