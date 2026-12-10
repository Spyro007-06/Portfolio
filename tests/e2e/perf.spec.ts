import { test, expect } from "./fixtures";

// Mobile profile from the budgets table: Pixel 7, 150 ms RTT, 1.6 Mbps down, 750 Kbps up, 4× CPU.
test("LCP, CLS and first-screen transfer on the mobile profile @perf @lcp", async ({ page }, info) => {
  test.skip(info.project.name !== "pixel7", "mobile profile only");
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8,
  });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.goto("/", { waitUntil: "load" });
  await page.waitForTimeout(1500);
  const m = await page.evaluate(() => new Promise<{ lcp: number; cls: number; bytes: number }>(resolve => {
    let lcp = 0, cls = 0;
    new PerformanceObserver(l => { for (const e of l.getEntries()) lcp = e.startTime; }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver(l => {
      for (const e of l.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!e.hadRecentInput) cls += e.value;
    }).observe({ type: "layout-shift", buffered: true });
    setTimeout(() => {
      const res = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
      const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;
      resolve({ lcp, cls, bytes: res.reduce((n, r) => n + r.transferSize, nav.transferSize) });
    }, 500);
  }));
  console.log(`LCP ${m.lcp.toFixed(0)} ms, CLS ${m.cls.toFixed(3)}, transfer ${(m.bytes / 1000).toFixed(0)} KB`);
  expect(m.lcp).toBeLessThanOrEqual(2500);
  expect(m.cls).toBeLessThanOrEqual(0.1);
  expect(m.bytes).toBeLessThanOrEqual(400_000);
});

async function frameP95(page: import("@playwright/test").Page) {
  return page.evaluate(async () => {
    const deltas: number[] = [];
    let last = performance.now();
    const until = last + 6000;
    await new Promise<void>(done => {
      const tick = (t: number) => {
        deltas.push(t - last); last = t;
        window.scrollBy(0, 24);
        if (t < until) requestAnimationFrame(tick); else done();
      };
      requestAnimationFrame(tick);
    });
    deltas.sort((a, b) => a - b);
    return deltas[Math.floor(deltas.length * 0.95)];
  });
}

test("scroll frame time p95 ≤ 17.5 ms, phone at 4× CPU throttle @perf", async ({ page }, info) => {
  test.skip(info.project.name !== "pixel7", "mobile profile");
  const cdp = await page.context().newCDPSession(page);
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/motion-live/);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const p95 = await frameP95(page);
  console.log(`phone p95 frame ${p95.toFixed(1)} ms`);
  expect(p95).toBeLessThanOrEqual(17.5);
});

test("scroll frame time p95 ≤ 17.5 ms on desktop @perf", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "desktop");
  await page.goto("/");
  await page.waitForTimeout(2500);
  const p95 = await frameP95(page);
  console.log(`desktop p95 frame ${p95.toFixed(1)} ms`);
  expect(p95).toBeLessThanOrEqual(17.5);
});
