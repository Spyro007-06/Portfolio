import { test, expect } from "./fixtures";

test.use({ reducedMotion: "reduce" });

test("sends act_reached and contact clicks", async ({ page, context, gc }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect.poll(() => gc).toContain("event/act_reached/contact");

  await page.locator("button.copy").click();
  await expect(page.locator(".copy-status")).toHaveText("Copied to the clipboard");
  await expect.poll(() => gc).toContain("event/contact_click/copy");

  await page.evaluate(() => document.addEventListener("click", e => e.preventDefault()));
  await page.locator('a[href^="mailto:"]').click();
  await expect.poll(() => gc).toContain("event/contact_click/mailto");
});
