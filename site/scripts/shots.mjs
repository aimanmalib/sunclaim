// First-screen screenshots, the two sizes a judge uses: desktop 1440 (Chromium) and iPhone 13 (WebKit).
//   node scripts/shots.mjs <base-url> <out-dir> [prefix]
// Start the app first (npm run build && npm run start). Shots are viewport-sized on purpose: the first screen is the pitch.
import { chromium, webkit, devices } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const [base = "http://127.0.0.1:3000", out = "shots", prefix = "shot"] = process.argv.slice(2);
mkdirSync(out, { recursive: true });

const SETTLE_MS = 2000; // fonts settle and the answer dot has moved once
const targets = [
  { name: "desktop", launch: () => chromium.launch(), context: { viewport: { width: 1440, height: 900 } } },
  { name: "iphone", launch: () => webkit.launch(), context: { ...devices["iPhone 13"] } },
  { name: "narrow", launch: () => webkit.launch(), context: { viewport: { width: 320, height: 640 } } },
];
const pages = [
  { name: "home", path: "/", wait: SETTLE_MS },
  { name: "try", path: "/try", wait: SETTLE_MS },
  { name: "judges", path: "/judges", wait: SETTLE_MS },
];

for (const target of targets) {
  const browser = await target.launch();
  const context = await browser.newContext(target.context);
  for (const p of pages) {
    const page = await context.newPage();
    await page.goto(base + p.path, { waitUntil: "networkidle" });
    await page.waitForTimeout(p.wait);
    const file = join(out, `${prefix}-${p.name}-${target.name}.png`);
    await page.screenshot({ path: file });
    await page.screenshot({ path: file.replace(".png", "-full.png"), fullPage: true });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    console.log(file, `overflow=${overflow}`);
    await page.close();
  }
  await browser.close();
}
