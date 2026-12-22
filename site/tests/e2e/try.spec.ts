import { expect, test, type Page } from "@playwright/test";
import { open, reports } from "../../lib/try-engine.mjs";
import { config, en, expectFloor, fill, HOLDING, ms, PUBLIC, site, watch } from "./helpers";

/** Every answer's words stay inside its box (a long word can run over the edge without widening the page). */
async function expectAnswersFit(page: Page) {
  const over = await page.getByTestId("answers").locator("li").evaluateAll((items) =>
    items
      .filter((item) => {
        const words = document.createRange();
        words.selectNodeContents(item.lastElementChild!);
        return words.getBoundingClientRect().right > item.getBoundingClientRect().right - 8;
      })
      .map((item) => item.textContent),
  );
  expect(over).toEqual([]);
}

// /try: the app's engine in the browser. The expected words come from the same engine; tests/judges.test.ts (repository
// root) holds that engine equal to the Jira panel.
const labelOf = (cause: string) => open("R4", "en").causes.find((c) => c.id === cause)!.label;

test("choosing the cause changes the answer at once, with the end dates, and nothing leaves the browser", async ({ page }) => {
  const log = watch(page);
  await page.goto(`${PUBLIC}/`);
  await page.locator("main").getByRole("link", { name: en.hero.try }).click();
  await expect(page).toHaveURL(`${PUBLIC}/try`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(en.try.title);
  await expect(page.locator("header").getByRole("link", { name: en.nav.try })).toHaveAttribute("aria-current", "page");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${config.url}/try`);
  await page.waitForLoadState("networkidle");
  const sent: string[] = [];
  page.on("request", (request) => sent.push(request.url()));

  const current = page.getByTestId("answers").locator('[aria-current="true"]');
  await expect(current).toHaveText(open(site.tryStart, "en").decisionLabel);
  for (const cause of ["product", "installation", "unknown"] as const) {
    const want = open("R4", "en", cause);
    await page.getByText(labelOf(cause), { exact: true }).click();
    await expect(current).toHaveText(want.decisionLabel);
    await expect(page.getByTestId("headline")).toContainText(want.headline);
    for (const warranty of want.timeline!.warranties) {
      const row = page.getByTestId(`warranty-${warranty.id}`);
      await expect(row).toContainText(warranty.value);
      await expect(row).toHaveAttribute("data-pays", String(warranty.pays));
    }
    await expect(page.getByTestId("reasons").locator("li")).toHaveText(want.reasons);
    await expect(page.getByTestId("missing").locator("li")).toHaveText(want.missing);
    await expectFloor(page);
  }
  expect(sent).toEqual([]);
  log.expectClean();
});

test("each report starts from its own text, by mouse and by keyboard, in both languages at 320 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(`${PUBLIC}/try`);
  const current = page.getByTestId("answers").locator('[aria-current="true"]');
  await page.getByText(labelOf("installation"), { exact: true }).click();
  for (const report of reports) {
    await page.locator("label", { hasText: report.en }).click();
    await expect(current).toHaveText(open(report.ref, "en").decisionLabel);
    await expect(page.getByTestId("report")).toContainText(report.en);
    await expectFloor(page);
    await expectAnswersFit(page);
  }
  await page.keyboard.press("ArrowUp");
  await expect(page.getByRole("radio", { name: reports.at(-2)!.en })).toBeChecked();

  await page.getByRole("button", { name: "BM" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(ms.try.title);
  for (const report of reports) {
    await page.locator("label", { hasText: report.ms }).click();
    await expect(current).toHaveText(open(report.ref, "ms").decisionLabel);
    await expectFloor(page);
    await expectAnswersFit(page);
  }
  await expect(page).toHaveTitle(fill(ms.try.metaTitle));
});

test("before publicAt there is no /try and no link to it", async ({ page, request }) => {
  expect((await request.get(`${HOLDING}/try`)).status()).toBe(404);
  await page.goto(`${HOLDING}/`);
  await expect(page.getByRole("link", { name: en.nav.try })).toHaveCount(0);
  expect(await (await request.get(`${PUBLIC}/sitemap.xml`)).text()).toContain(`${config.url}/try</loc>`);
});
