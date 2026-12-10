import AxeBuilder from "@axe-core/playwright";
import { test, expect, maxOverflow } from "./fixtures";

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  for (const route of ["/", "/work/voice-rag/"]) {
    test(`axe: ${route} (${reducedMotion}) has no violations`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion });
      await page.goto(route);
      await maxOverflow(page); // scroll through so every reveal has played
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(1500);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(" ")).join(", ")}`)).toEqual([]);
    });
  }
}

test("Tab reaches the skip link first, with a visible focus ring", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip")).toBeFocused();
  const outline = await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle);
  expect(outline).not.toBe("none");
});

test("one h1 per page and no skipped heading levels", async ({ page }) => {
  for (const route of ["/", "/work/musify/"]) {
    await page.goto(route);
    const levels = await page.evaluate(() => [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].map(h => +h.tagName[1]));
    expect(levels.filter(l => l === 1)).toHaveLength(1);
    for (let i = 1; i < levels.length; i++) expect(levels[i] - levels[i - 1], route).toBeLessThanOrEqual(1);
  }
});

test("keyboard alone reaches every project, the email and the social links", async ({ page }) => {
  await page.goto("/");
  await page.waitForTimeout(1000);
  const reached = new Set<string>();
  for (let i = 0; i < 90; i++) {
    await page.keyboard.press("Tab");
    const href = await page.evaluate(() => (document.activeElement as HTMLAnchorElement | null)?.getAttribute("href") ?? "");
    if (href) reached.add(href);
  }
  for (const slug of ["hh-goa-2026", "musify", "voice-rag", "financial-agent"]) expect([...reached]).toContain(`/work/${slug}/`);
  expect([...reached].some(h => h.startsWith("mailto:"))).toBe(true);
  expect([...reached]).toContain("https://github.com/Spyro007-06");
});
