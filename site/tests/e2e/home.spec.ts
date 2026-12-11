import { expect, test } from "@playwright/test";
import { config, en, expectFloor, fill, ms, site, watch } from "./helpers";

// The holding page: the question, what the product is, the four answers, an honest status, and no search indexing yet.
test("first screen: the question, the drawing, the four answers, coming soon", async ({ page }) => {
  const log = watch(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(en.hero.title);
  await expect(page.getByText(fill(en.hero.lead))).toBeVisible();
  await expect(page.getByTestId("status")).toHaveText(en.hero.status);
  const scene = page.getByRole("img", { name: en.scene.label });
  await expect(scene).toBeVisible();
  expect((await scene.boundingBox())!.y, "the drawing starts on the first screen on a laptop").toBeLessThan(page.viewportSize()!.height);
  const answers = page.locator("main li");
  await expect(answers).toHaveCount(site.outcomes.length);
  for (const id of site.outcomes) await expect(answers.filter({ hasText: en.outcome[id] })).toHaveCount(1);
  await expect(page.getByTestId("notice")).toContainText(fill(en.notice.text));
  log.expectClean();
});

test("Malay has the same page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "BM" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "ms");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(ms.hero.title);
  for (const id of site.outcomes) await expect(page.locator("main li").filter({ hasText: ms.outcome[id] })).toHaveCount(1);
});

test("indexing follows data/site.json; previews still see the share card", async ({ page, request }) => {
  await page.goto("/");
  const robotsMeta = page.locator('meta[name="robots"]');
  if (site.indexable) await expect(robotsMeta).toHaveCount(0);
  else await expect(robotsMeta).toHaveAttribute("content", /noindex/);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/og\.png$/);
  expect((await request.get("/og.png")).status()).toBe(200);
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).not.toMatch(/Disallow: \/\s*$/m);
  expect(config.url).toMatch(/^https:\/\//);
});

test("unknown page: honest 404 that fits a small phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const response = await page.goto("/a-page-that-does-not-exist");
  expect(response!.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(en.notFound.title);
  await expectFloor(page);
});
