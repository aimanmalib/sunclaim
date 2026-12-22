import { expect, test, type Page } from "@playwright/test";
import { config, en, expectFloor, fill, HOLDING, ms, PREVIEW_TOKEN, PUBLIC, site, watch } from "./helpers";

// One address, two pages. Before publicAt: the holding page (no product detail, noindex) unless the visitor opened the
// preview link. After publicAt: the full site for everyone, indexable. Same build; only the injected clock differs.

const SECTIONS_MIN = 4; // the house visual floor counts h2 sections

async function expectHolding(page: Page) {
  await expect(page.locator("[data-mode=holding]")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(en.holding.title);
  await expect(page.getByTestId("status")).toContainText(/\d/);
  // no product detail: none of the four answers, not the product question
  for (const id of site.outcomes) await expect(page.getByText(en.outcome[id], { exact: true })).toHaveCount(0);
  await expect(page.getByText(en.hero.title)).toHaveCount(0);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
}

async function expectFull(page: Page) {
  await expect(page.locator("[data-mode=full]")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(en.hero.title);
  await expect(page.getByText(fill(en.hero.lead))).toBeVisible();
  const answers = page.locator("main [data-mode=full] li");
  await expect(answers).toHaveCount(site.outcomes.length);
  for (const id of site.outcomes) await expect(answers.filter({ hasText: en.outcome[id] })).toHaveCount(1);
  await expect(page.getByTestId("fact-how").locator("li")).toHaveCount(3);
  const judges = page.getByTestId("fact-judges");
  await expect(judges.getByRole("heading", { level: 2 })).toHaveText(en.judges.title);
  await expect(judges.locator("li")).toHaveCount(4);
  await expect(judges).toContainText(site.judgeTry.serial);
}

test.describe("before publicAt", () => {
  test.use({ baseURL: HOLDING });

  test("holding page: who it is for, when it opens, the drawing, four sections, noindex", async ({ page }) => {
    const log = watch(page);
    await page.goto("/");
    await expectHolding(page);
    const scene = page.getByRole("img", { name: en.scene.label });
    await expect(scene).toBeVisible();
    expect(await page.locator("main h2").count()).toBeGreaterThanOrEqual(SECTIONS_MIN);
    await expect(page.getByRole("heading", { level: 2, name: en.about.forgeTitle })).toBeVisible();
    await expect(page.locator("header img")).toHaveCount(1); // the brand mark in the header
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.+/);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
    log.expectClean();
  });

  test("Malay holding page has the same sections", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "BM" }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "ms");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(ms.holding.title);
    await expect(page.getByRole("heading", { level: 2, name: ms.about.whoTitle })).toBeVisible();
  });

  test("a wrong preview token changes nothing and leaves no token in the address", async ({ page }) => {
    await page.goto("/?preview=not-the-token-at-all-0000000000");
    expect(new URL(page.url()).search).toBe("");
    await expectHolding(page);
  });

  test("the preview link opens the full site, still noindex, and the token leaves the address", async ({ page, context }) => {
    const log = watch(page);
    await page.goto(`/?preview=${PREVIEW_TOKEN}`);
    expect(new URL(page.url()).search).toBe("");
    await expectFull(page);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    const cookie = (await context.cookies()).find((c) => c.name === "sunclaim_preview");
    expect(cookie?.httpOnly).toBe(true);
    expect(cookie?.value).not.toContain(PREVIEW_TOKEN);
    await page.reload();
    await expectFull(page);
    await expectFloor(page);
    log.expectClean();
  });
});

test.describe("after publicAt", () => {
  test.use({ baseURL: PUBLIC });

  test("full site for everyone, indexable, no preview needed", async ({ page }) => {
    const log = watch(page);
    await page.goto("/");
    await expectFull(page);
    const robots = await page.locator('meta[name="robots"]').evaluateAll((els) => els.map((e) => e.getAttribute("content")).join(" "));
    expect(robots).not.toMatch(/noindex/);
    expect(await page.locator("main h2").count()).toBeGreaterThanOrEqual(SECTIONS_MIN);
    await expect(page.getByTestId("notice").getByRole("link", { name: en.notice.video })).toHaveAttribute("href", config.video);
    log.expectClean();
  });

  test("Malay full site", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "BM" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(ms.hero.title);
    for (const id of site.outcomes) await expect(page.locator("main li").filter({ hasText: ms.outcome[id] })).toHaveCount(1);
  });
});

test("share card, favicon and robots work in both modes", async ({ request }) => {
  for (const base of [HOLDING, PUBLIC]) {
    const html = await (await request.get(`${base}/`)).text();
    expect(html).toMatch(/<meta property="og:image" content="https:\/\/[^"]+\/og\.png"/);
    expect(html).toMatch(/<meta property="og:title"/);
    expect(html).toMatch(/<meta name="description"/);
    expect((await request.get(`${base}/og.png`)).status()).toBe(200);
    expect((await request.get(`${base}/icon.svg`)).status()).toBe(200);
    const robots = await (await request.get(`${base}/robots.txt`)).text();
    expect(robots).not.toMatch(/Disallow: \/\s*$/m);
  }
  expect(config.url).toMatch(/^https:\/\//);
});

test("unknown page: honest 404 that fits a small phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const response = await page.goto("/a-page-that-does-not-exist");
  expect(response!.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(en.notFound.title);
  await expectFloor(page);
});
