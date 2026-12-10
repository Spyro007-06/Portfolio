// GoatCounter, cookie-free. Set PUBLIC_GOATCOUNTER to the site code at build time
// and add https://gc.zgo.at to script-src, https://CODE.goatcounter.com to connect-src and img-src in netlify.toml's
// CSP. Unset (as now): nothing is loaded or sent.
const CODE: string = import.meta.env.PUBLIC_GOATCOUNTER ?? "";

interface GoatCounter { count(vars: { path: string; event?: boolean }): void }
declare global { interface Window { goatcounter?: GoatCounter } }

let resolveLoaded: () => void;
let started = false;
const loaded = new Promise<void>(r => { resolveLoaded = r; });

export function initAnalytics() {
  if (!CODE || started) return;
  started = true;
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://gc.zgo.at/count.js";
  s.dataset.goatcounter = `https://${CODE}.goatcounter.com/count`;
  s.addEventListener("load", () => resolveLoaded());
  document.head.append(s);
  addEventListener("error", () => count("js_error"));
  addEventListener("unhandledrejection", () => count("js_error"));
}

/** Sends an event once the script has loaded; values are encoded in the path. */
export function count(path: string) {
  if (!CODE) return;
  loaded.then(() => window.goatcounter?.count({ path: `event/${path}`, event: true }));
}

/** Pageview for pushState navigations (GoatCounter counts the first load itself). */
export function pageview() {
  if (!CODE) return;
  loaded.then(() => window.goatcounter?.count({ path: location.pathname }));
}

/** Loads the script now if needed and waits for it (at most ms), so an event can leave before a reload. */
export function flush(ms: number): Promise<void> {
  initAnalytics();
  return Promise.race([loaded, new Promise<void>(r => setTimeout(r, ms))]);
}
