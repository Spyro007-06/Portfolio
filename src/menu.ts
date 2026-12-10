/** Menu: a full-screen sheet on every size. Escape closes it, focus stays inside while open and returns to the button. */
export function initMenu() {
  const btn = document.querySelector<HTMLButtonElement>(".menu-btn");
  const menu = document.getElementById("menu");
  if (!btn || !menu) return;
  const root = document.documentElement;
  const links = () => [btn, ...menu.querySelectorAll<HTMLElement>("a")];

  const set = (open: boolean, returnFocus = true) => {
    if (open === !menu.hidden) return;
    menu.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
    root.classList.toggle("menu-open", open);
    document.dispatchEvent(new CustomEvent("menu:toggle", { detail: open }));
    if (open) menu.querySelector("a")?.focus();
    else if (returnFocus) btn.focus();
  };

  btn.addEventListener("click", () => set(menu.hidden !== false));
  document.addEventListener("menu:close", () => set(false, false));
  document.addEventListener("keydown", e => {
    if (menu.hidden) return;
    if (e.key === "Escape") { set(false); return; }
    if (e.key !== "Tab") return;
    const items = links(), first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
}
