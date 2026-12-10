import { test as base, expect, type Page } from "@playwright/test";

// count.js stub: records every goatcounter.count() path in a Node-side list, so events survive reloads.
const STUB = "window.goatcounter={count:function(v){window.__gcLog(v.path)}};";

export const test = base.extend<{ gc: string[] }>({
  // eslint-disable-next-line no-empty-pattern -- Playwright requires a destructured first argument
  gc: async ({}, use) => { await use([]); },
  page: async ({ page, gc }, use) => {
    await page.exposeFunction("__gcLog", (path: string) => { gc.push(path); });
    await page.route("https://gc.zgo.at/count.js", r => r.fulfill({ contentType: "text/javascript", body: STUB }));
    await use(page);
  },
});
export { expect };

export const isDesktop = (page: Page) => page.viewportSize()!.width >= 1024;
export const ROUTES = ["/", "/work/hh-goa-2026/", "/work/musify/", "/work/voice-rag/", "/work/financial-agent/"];

/** Largest horizontal overflow seen while stepping through the whole page. */
export async function maxOverflow(page: Page) {
  return page.evaluate(async () => {
    let worst = 0;
    const H = document.documentElement.scrollHeight;
    for (let y = 0; y <= H; y += Math.round(innerHeight * 0.8)) {
      window.scrollTo(0, y);
      await new Promise(r => setTimeout(r, 120));
      worst = Math.max(worst, document.documentElement.scrollWidth - document.documentElement.clientWidth);
    }
    return worst;
  });
}
