import { expect, test } from "@playwright/test";
import { config, en, expectFloor, fill, guide, HOLDING, ms, PUBLIC, watch } from "./helpers";

// /judges: the guide of docs/JUDGES.md as a page of its own. It opens with the full site, not before.
const vars = { minutes: guide.minutes };

test("the header leads to the judge guide, with its own address and share card", async ({ page }) => {
  const log = watch(page);
  await page.goto(`${PUBLIC}/`);
  await expect(page.getByTestId("fact-judges").getByRole("link", { name: en.judges.guide })).toHaveAttribute("href", "/judges");
  const link = page.locator("header").getByRole("link", { name: en.nav.judges });
  await link.click();
  await expect(page).toHaveURL(`${PUBLIC}/judges`);
  await expect(link).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(fill(en.guide.title, vars));
  await expect(page).toHaveTitle(fill(en.guide.metaTitle));
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${config.url}/judges`);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", `${config.url}/judges`);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/og\.png$/);
  log.expectClean();
});

test("every section of the guide is there, reachable from the list, with nothing left as raw Markdown", async ({ page }) => {
  await page.goto(`${PUBLIC}/judges`);
  const headings = page.locator("main h2");
  await expect(headings).toHaveText(guide.sections.map((s: { title: string }) => s.title));
  expect(await page.locator("main").innerText()).not.toMatch(/\*\*|`|\]\(|<!--/);
  const table = page.getByRole("table");
  await expect(table.getByRole("row")).toHaveCount(6); // the head and the five sample reports
  await expect(table.getByRole("row").nth(3)).toContainText(en.outcome.out_of_warranty);
  const capture = page.locator("main figure img");
  await expect.poll(() => capture.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  const last = guide.sections.at(-1);
  await page.getByRole("link", { name: last.title }).click();
  await expect(page.locator(`#fact-${last.id}`)).toBeInViewport();
  await expectFloor(page);
});

test("in Malay the page says the steps are in English", async ({ page }) => {
  await page.goto(`${PUBLIC}/judges`);
  await expect(page.getByText(ms.guide.language)).toHaveCount(0);
  await page.getByRole("button", { name: "BM" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(fill(ms.guide.title, vars));
  await expect(page.getByText(ms.guide.language)).toBeVisible();
  await expect(page.getByTestId(`fact-${guide.sections[0].id}`)).toContainText("Open the install link");
  await expect(page.locator('main [lang="en"]').first()).toBeVisible();
});

test("before publicAt there is no guide and no link to it", async ({ page, request }) => {
  expect((await request.get(`${HOLDING}/judges`)).status()).toBe(404);
  await page.goto(`${HOLDING}/`);
  await expect(page.locator("header").getByRole("link", { name: en.nav.judges })).toHaveCount(0);
  const sitemap = await (await request.get(`${PUBLIC}/sitemap.xml`)).text();
  expect(sitemap).toContain(`${config.url}/judges</loc>`);
});
