import { test, expect, isDesktop, maxOverflow, ROUTES } from "./fixtures";

const motionModes = [["motion", "no-preference"], ["reduced", "reduce"]] as const;

for (const [mode, reducedMotion] of motionModes) {
  test.describe(mode, () => {
    test.use({ reducedMotion });

    test("no horizontal overflow and no console errors on any page", async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", e => errors.push(e.message));
      page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
      for (const route of ROUTES) {
        await page.goto(route);
        await page.waitForTimeout(400);
        expect(await maxOverflow(page), route).toBeLessThanOrEqual(0);
      }
      expect(errors).toEqual([]);
    });

    test("primary navigation scrolls to each chapter and moves focus", async ({ page }) => {
      await page.goto("/");
      for (const [name, id] of [["Capabilities", "capabilities"], ["Approach", "approach"], ["Proof", "proof"], ["Contact", "contact"], ["Work", "work"]]) {
        await page.locator(".menu-btn").click(); // the menu is the navigation on every size
        await page.locator("#menu").getByRole("link", { name, exact: true }).click();
        await expect(page.locator(`#${id}`)).toBeFocused();
        await expect.poll(() => page.locator(`#${id}`).evaluate(el => Math.abs(el.getBoundingClientRect().top)), { timeout: 4000 }).toBeLessThan(80);
        await expect(page).toHaveURL(new RegExp(`#${id}$`));
      }
    });

    test("project title opens its case study; the crumb returns to the work chapter", async ({ page }) => {
      await page.goto("/");
      await page.locator("#work-financial-agent-title a").click();
      await expect(page).toHaveURL(/\/work\/financial-agent\/$/);
      await expect(page.locator("h1")).toHaveText("Financial Agent");
      await page.locator(".foot a[href='#top']").click(); // stays on the case study
    await expect(page).toHaveURL(/\/work\/financial-agent\/$/);
    await page.locator(".case-crumb a").click();
      await expect(page).toHaveURL(/\/#work$/);
      await expect.poll(() => page.locator("#work").evaluate(el => Math.abs(el.getBoundingClientRect().top)), { timeout: 4000 }).toBeLessThan(80);
    });

    test("every element is visible once scrolled past (nothing left mid-reveal)", async ({ page }) => {
      await page.goto("/");
      await maxOverflow(page); // steps through the whole page, firing every reveal
      await page.evaluate(() => window.scrollTo(0, 0)); // the statement fades as you leave it, by design
      await page.waitForTimeout(1500);
      const hidden = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>("[data-fade], .jy, .pr, .tl")]
          // inactive tab panels and the Voice RAG languages not on show are hidden by design
          .filter(el => !el.closest("[hidden], .ex-live [data-voice-item]") && (getComputedStyle(el).opacity === "0" || getComputedStyle(el).visibility === "hidden"))
          .map(el => el.className || el.tagName));
      expect(hidden).toEqual([]);
    });
  });
}

test("menu: Escape closes it and focus returns to the button; Tab stays inside", async ({ page }) => {
  await page.goto("/");
  const btn = page.locator(".menu-btn");
  await btn.click();
  await expect(btn).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#menu a").first()).toBeFocused();
  for (let i = 0; i < 6; i++) await page.keyboard.press("Tab");
  expect(await page.evaluate(() => !!document.activeElement?.closest("#menu, .menu-btn"))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(page.locator("#menu")).toBeHidden();
  await expect(btn).toBeFocused();
});

test.describe("desktop motion", () => {
  test.beforeEach(({ page }) => { test.skip(!isDesktop(page), "desktop only"); });

  test("the room walks in on scroll and the bar docks back to full size", async ({ page }) => {
    await page.goto("/");
    const room = page.locator(".room");
    await expect(room).toHaveAttribute("data-motion", "");
    await expect(page.locator(".bar")).toHaveCSS("transform", /matrix\(0\.4/); // docked in the back wall
    await page.evaluate(() => window.scrollTo(0, document.querySelector<HTMLElement>(".room")!.offsetHeight));
    await expect(room).toHaveAttribute("data-filled", "");
    await expect(page.locator(".bar")).toHaveCSS("transform", "none");
  });

  test("Voice RAG: choose a language, ask, and a weak match is declined at the pre-guard", async ({ page }) => {
    await page.goto("/");
    const ex = page.locator("[data-exhibit=voice]");
    await ex.scrollIntoViewIfNeeded();
    await ex.locator("[data-lang='2']").click();
    await expect(ex.locator("[data-voice-item='2']")).toBeVisible();
    await ex.locator("[data-weak]").click();
    await expect(ex.locator("[data-weak]")).toHaveAttribute("aria-pressed", "true");
    await ex.locator("[data-run]").click();
    await expect(ex.locator("[data-status]")).toContainText("Pre-guard", { timeout: 5000 });
    await expect(ex.locator(".voice-pipe li.is-declined")).toHaveCount(1);
    await expect(ex.locator(".voice-pipe li.is-skipped")).toHaveCount(2);
  });

  test("Musify and Financial Agent exhibits answer their controls", async ({ page }) => {
    await page.goto("/");
    const mu = page.locator("[data-exhibit=screens]");
    await mu.scrollIntoViewIfNeeded();
    await mu.locator("[data-view=phone]").click();
    await expect(mu).toHaveAttribute("data-view", "phone");
    const fa = page.locator("[data-exhibit=layers]");
    await fa.scrollIntoViewIfNeeded();
    for (let k = 0; k < 3; k++) await fa.locator("[data-step]").click();
    await expect(fa.locator(".layer-flow li.is-now")).toHaveClass(/is-gate/);
    await fa.getByRole("tab", { name: "Repository" }).click();
    await expect(fa.locator("#fa-code")).toBeVisible();
    await page.waitForTimeout(800); // the view's 0.55 s entrance: a press and release must land on the same file
    await fa.locator("[data-file]").nth(5).click();
    await expect(fa.locator("[data-detail-path]")).toHaveText("agent/forecast.py");
  });

  test("a mouse click on a project exhibit opens its case study, with a contextual label on hover", async ({ page }) => {
    await page.goto("/");
    const stage = page.locator("#work-musify .screens-stage");
    await stage.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    await stage.hover();
    await expect(page.locator(".cursor-label")).toHaveClass(/is-on/);
    await expect(page.locator(".cursor-label")).toHaveText("View case");
    await stage.click();
    await expect(page).toHaveURL(/\/work\/musify\/$/);
  });

  test("case-study navigation runs a view transition", async ({ page }) => {
    await page.goto("/");
    await page.addInitScript(() => {
      addEventListener("pagereveal", e => {
        const vt = (e as Event & { viewTransition?: ViewTransition }).viewTransition;
        (window as unknown as { __vt: string }).__vt = vt ? "started" : "none";
        vt?.finished.then(() => { (window as unknown as { __vt: string }).__vt = "finished"; }, err => { (window as unknown as { __vt: string }).__vt = String(err); });
      });
    });
    await page.locator("#work-hh-goa-2026-title a").click();
    await expect(page).toHaveURL(/\/work\/hh-goa-2026\/$/);
    await expect.poll(() => page.evaluate(() => (window as unknown as { __vt?: string }).__vt)).toBe("finished");
  });
});

test("reduced motion: no motion code runs and nothing is pre-hidden", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveClass(/motion/);
  await expect(page.locator(".ladder")).toBeVisible();
  await expect(page.locator(".room")).not.toHaveAttribute("data-motion", ""); // the room stays at its opening view
});

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`capabilities: tabs work by mouse and keyboard, and each demo is live (${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto("/");
    await page.locator("#capabilities").scrollIntoViewIfNeeded();
    const tabs = page.locator("#capabilities").getByRole("tab");
    await expect(tabs).toHaveCount(5);
    await expect(page.locator("#cap-panel-0")).toBeVisible();
    await expect(page.locator("#cap-panel-1")).toBeHidden();

    // 01 layered interface: the list drives the detail layer
    await page.locator("[data-li-item='2']").click();
    await expect(page.locator("[data-li-card='2']")).toBeVisible();
    await expect(page.locator("[data-li-card='0']")).toBeHidden();

    await tabs.nth(0).focus();
    await page.keyboard.press("ArrowDown");
    await expect(tabs.nth(1)).toBeFocused();
    await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
    // 02 typography: the letters get real widths once shown, and the arrow keys move the focus point
    await expect.poll(() => page.locator(".ty-word span").first().evaluate(el => el.getBoundingClientRect().width)).toBeGreaterThan(10);
    await page.locator("[data-ty]").focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("[data-ty-x]")).not.toHaveText("0.50");

    // 03 SVG motion: a shape choice morphs the core's path
    await tabs.nth(2).click();
    const before = await page.locator("[data-sv-core]").getAttribute("d");
    await page.locator("[data-sv-shape=square]").click();
    await expect.poll(() => page.locator("[data-sv-core]").getAttribute("d")).not.toBe(before);

    // 04 geometry: changing the sides rebuilds every layer
    await tabs.nth(3).click();
    await page.locator("[data-cg-sides]").fill("3");
    await expect.poll(() => page.locator("[data-cg-layer='0']").evaluate(el => el.getAttribute("points")!.split(" ").length)).toBe(3);

    // 05 scroll: scrolling the frame drives the stages and the frame readout
    await tabs.nth(4).click();
    const view = page.locator("[data-sc]");
    await view.evaluate(el => el.scrollTo({ top: el.scrollHeight }));
    await expect(page.locator("[data-sc-p]")).toHaveText("100%");
    await expect(page.locator("[data-sc-s]")).toHaveText("Exit");
  });
}

test("the brief posts to Netlify Forms and says whether it was sent", async ({ page }) => {
  const posts: string[] = [];
  let ok = true;
  await page.route("**/", (route, req) => {
    if (req.method() !== "POST") return route.continue();
    posts.push(req.postData() ?? "");
    return route.fulfill({ status: ok ? 200 : 500, body: "" });
  });
  await page.goto("/#contact");
  const brief = page.locator("form.brief");
  await brief.getByPlaceholder("Your name").fill("Ada");
  await brief.getByPlaceholder("Your email").fill("ada@example.com");
  await brief.getByPlaceholder("Your idea, product or problem").fill("A dashboard");
  await brief.getByRole("button", { name: /send the brief/i }).click();
  await expect(brief.getByRole("status")).toContainText("Sent ✓");
  expect(posts[0]).toContain("form-name=brief");
  expect(posts[0]).toContain("email=ada%40example.com");
  await expect(brief.getByPlaceholder("Your name")).toHaveValue(""); // cleared once sent

  ok = false;
  await brief.getByPlaceholder("Your email").fill("ada@example.com");
  await brief.getByPlaceholder("Your idea, product or problem").fill("Again");
  await brief.getByRole("button", { name: /send the brief/i }).click();
  await expect(brief.getByRole("status")).toContainText("Couldn’t send");
  await expect(brief.getByPlaceholder("Your idea, product or problem")).toHaveValue("Again"); // nothing lost
});
