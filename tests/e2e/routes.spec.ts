import { test, expect, ROUTES } from "./fixtures";

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("home has all six chapters, four projects and real contact links", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Tharun B\.L/);
    await expect(page.locator("h1")).toHaveCount(1);
    for (const id of ["top", "about", "work", "capabilities", "approach", "contact"]) await expect(page.locator(`#${id}`)).toBeVisible();
    await expect(page.locator(".show")).toHaveCount(4);
    await expect(page.locator(".room-portrait")).toBeVisible();
    await expect(page.locator('a[href^="mailto:"]')).toHaveCount(1);
    await expect(page.locator('a[href="https://github.com/Spyro007-06"]')).toBeVisible();
  });

  for (const route of ROUTES.slice(1)) {
    test(`${route} is a complete case study`, async ({ page }) => {
      await page.goto(route);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator(".case-text")).toHaveCount(2);
      await expect(page.locator(".pipe-step").first()).toBeVisible();
      await expect(page.locator(".next-link")).toHaveAttribute("href", /^\/work\/[a-z0-9-]+\/$/);
    });
  }

  test("og:title differs per route", async ({ page }) => {
    const titles = new Set<string>();
    for (const route of ROUTES) {
      await page.goto(route);
      titles.add((await page.locator('meta[property="og:title"]').getAttribute("content"))!);
    }
    expect(titles.size).toBe(ROUTES.length);
  });
});

test("every internal link resolves; every external link is https", async ({ request }) => {
  const seen = new Set<string>();
  for (const route of ROUTES) {
    const html = await (await request.get(route)).text();
    for (const [, href] of html.matchAll(/<a [^>]*href="([^"]+)"/g)) {
      if (href.startsWith("mailto:")) continue;
      if (/^https?:/.test(href)) { expect(href, href).toMatch(/^https:\/\//); continue; }
      const [path, hash] = href.split("#");
      const target = path || route;
      if (!seen.has(target)) {
        expect((await request.get(target)).status(), target).toBe(200);
        seen.add(target);
      }
      if (hash) {
        const page = await (await request.get(target)).text();
        expect(page, `${href} target`).toContain(`id="${hash}"`);
      }
    }
  }
});

test("sitemap lists every page and each page carries JSON-LD", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap.match(/<loc>/g)).toHaveLength(ROUTES.length);
  for (const route of ROUTES) {
    expect(sitemap).toContain(`.app${route}</loc>`);
    const html = await (await request.get(route)).text();
    const json = /<script type="application\/ld\+json">(.*?)<\/script>/s.exec(html);
    expect(JSON.parse(json![1])["@context"]).toBe("https://schema.org");
  }
});

test("built HTML has no inline scripts or styles (CSP)", async ({ request }) => {
  for (const route of ROUTES) {
    const html = await (await request.get(route)).text();
    expect(html).not.toMatch(/<script(?![^>]*\bsrc=)(?! type="application\/ld\+json">)[^>]*>/); // JSON-LD is data, not script
    expect(html).not.toMatch(/<style[\s>]/);
    expect(html).not.toMatch(/\sstyle="/);
  }
});

test("unknown project path is a 404", async ({ request }) => {
  expect((await request.get("/work/x/")).status()).toBe(404);
});
