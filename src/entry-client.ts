import { initNav } from "@/nav";
import { initMenu } from "@/menu";
import { initAnalytics, count } from "@/analytics";
import { initRoom } from "@/room";
import { initSections } from "@/sections";
import { initDots } from "@/dots";

initNav();
initMenu();
initRoom();
initSections();
initDots();

// Copy button: shown only where the Clipboard API exists.
const copy = document.querySelector<HTMLButtonElement>("button.copy");
const status = document.querySelector<HTMLElement>(".copy-status");
if (copy && navigator.clipboard) {
  copy.hidden = false;
  let done = 0;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(copy.dataset.email ?? "");
      if (status) status.textContent = "Copied to the clipboard";
      copy.textContent = "Copied ✓"; copy.classList.add("is-done");
      clearTimeout(done);
      done = window.setTimeout(() => { copy.textContent = "Copy"; copy.classList.remove("is-done"); if (status) status.textContent = ""; }, 2400);
    } catch {
      if (status) status.textContent = "Couldn’t copy — use the link";
    }
  });
}

// Contact clicks, delegated.
document.addEventListener("click", e => {
  const el = (e.target as Element).closest<HTMLElement>("[data-contact]");
  if (el) count(`contact_click/${el.dataset.contact}`);
});

// act_reached: first time each chapter crosses the viewport's middle.
const io = new IntersectionObserver(entries => {
  for (const en of entries) {
    if (!en.isIntersecting) continue;
    count(`act_reached/${(en.target as HTMLElement).dataset.label}`);
    io.unobserve(en.target);
  }
}, { rootMargin: "-50% 0px -50% 0px", threshold: 0 });
document.querySelectorAll("[data-label]").forEach(el => io.observe(el));

// The bar and rail take the tone of whatever sits under them (html[data-top] / html[data-bottom]). The page is
// dark; light panels (approach, the Musify and Financial Agent exhibits, case-study bodies) switch them light.
const toned = [...document.querySelectorAll<HTMLElement>("main .ch, .show, .case-body, .case-pipe")]; // document order
const watchTone = (key: "top" | "bottom", rootMargin: string) => {
  const under = new Set<Element>();
  const obs = new IntersectionObserver(entries => {
    for (const en of entries) {
      if (en.isIntersecting) under.add(en.target); else under.delete(en.target);
    }
    const last = toned.filter(el => under.has(el)).pop(); // the later element is the one painted on top
    document.documentElement.dataset[key] = last?.matches(".light, .show--screens, .show--layers") ? "light" : "dark";
  }, { rootMargin });
  toned.forEach(el => obs.observe(el));
};
watchTone("top", "0px 0px -94% 0px");
watchTone("bottom", "-94% 0px 0px 0px");

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Capability demos work under reduced motion too (they only move when asked). Loaded once the page is idle,
// so the tab list collapses its panels long before a reader gets there.
// The project exhibits' controls (home and case studies) load the same way, in their own small chunk.
const idle = (f: () => void) => {
  if ("requestIdleCallback" in window) addEventListener("load", () => requestIdleCallback(f, { timeout: 2500 }), { once: true });
  else addEventListener("load", f, { once: true });
};
if (document.getElementById("capabilities")) idle(() => void import("./motion/demos").then(m => m.initDemos()).catch(() => {}));
if (document.querySelector("[data-exhibit]")) idle(() => void import("./motion/exhibits").then(m => m.initExhibits()).catch(() => {}));

// Motion is an enhancement: reduced motion gets the complete static page, with no motion code loaded.
// It waits for load, so it never competes with the room's fonts and fitted type.
if (!reduce) {
  const go = () => import("./motion").then(m => m.initMotion()).catch(() => {});
  if (document.readyState === "complete") go();
  else addEventListener("load", go, { once: true });
}

if ("requestIdleCallback" in window) requestIdleCallback(initAnalytics);
else addEventListener("load", () => setTimeout(initAnalytics, 2000));
