import { ScrollTrigger } from "gsap/ScrollTrigger";

/** ScrollProgress: one page-wide trigger feeds the bar's ruler (--p) and percentage; one trigger per chapter puts its
 *  number and name ("03 · Selected work") in the bar's readout. */
export function scrollProgress() {
  const bar = document.querySelector<HTMLElement>(".bar");
  const n = bar?.querySelector<HTMLElement>(".bar-n"), label = bar?.querySelector<HTMLElement>(".bar-label");
  const pct = bar?.querySelector<HTMLElement>(".bar-pct");
  if (!bar || !n || !label) return;
  ScrollTrigger.create({ start: 0, end: "max", onUpdate: self => {
    bar.style.setProperty("--p", self.progress.toFixed(4));
    if (pct) pct.textContent = `${String(Math.round(self.progress * 100)).padStart(3, "0")}%`;
  } });
  for (const sec of document.querySelectorAll<HTMLElement>("[data-chapter]")) {
    const [num, name] = sec.dataset.chapter!.includes("·") ? sec.dataset.chapter!.split(" · ") : ["", sec.dataset.chapter!];
    ScrollTrigger.create({
      trigger: sec, start: "top 50%", end: "bottom 50%",
      onToggle: self => { if (self.isActive) { n.textContent = num || "—"; label.textContent = name; } },
    });
  }
}
