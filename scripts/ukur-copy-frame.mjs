#!/usr/bin/env node
// Local measurement for ADR 0025: when does the Copy button appear, and when does the draft text reach the frame?
// Loads resources/copy-frame/index.html with a stand-in bridge (scripts/ukur-copy-frame/stub.js) in Chromium and WebKit.
// Usage: node scripts/ukur-copy-frame.mjs <bundle.js> [more bundles…]   (Playwright from site/node_modules)
// Prints JSON: for each bundle, browser and case, ms from page start to button visible and to text received.
import { createRequire } from 'node:module';
import { mkdtempSync, copyFileSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { chromium, webkit } = createRequire(join(root, 'site/package.json'))('playwright');
const bundles = process.argv.slice(2);
if (bundles.length === 0) { console.error('usage: ukur-copy-frame.mjs <bundle.js>…'); process.exit(2); }
const cases = {
  'panel answers at once': '?panelFrom=0&answer=300',
  'first ask lost (panel listens from 3 s)': '?panelFrom=3000&answer=300',
};
const results = [];
for (const [name, launcher] of [['chromium', chromium], ['webkit', webkit]]) {
  const browser = await launcher.launch();
  for (const bundle of bundles) {
    const dir = mkdtempSync(join(tmpdir(), 'copy-frame-'));
    try {
      const html = readFileSync(join(root, 'resources/copy-frame/index.html'), 'utf8')
        .replace('<script src="copy.js"></script>', '<script src="stub.js"></script><script src="copy.js"></script>');
      writeFileSync(join(dir, 'index.html'), html);
      copyFileSync(join(root, 'resources/copy-frame/copy.css'), join(dir, 'copy.css'));
      copyFileSync(join(root, 'scripts/ukur-copy-frame/stub.js'), join(dir, 'stub.js'));
      copyFileSync(resolve(bundle), join(dir, 'copy.js'));
      for (const [label, query] of Object.entries(cases)) {
        const page = await browser.newPage();
        await page.goto(`file://${join(dir, 'index.html')}${query}`);
        const got = await page.evaluate(() => new Promise((done) => {
          const out = { button: null, text: null };
          const t0 = performance.now();
          const poll = () => {
            const b = document.getElementById('copy');
            if (out.button === null && b && !b.hidden) out.button = Math.round(performance.now());
            const timing = document.body.dataset.timing ? JSON.parse(document.body.dataset.timing) : {};
            if (out.text === null && timing.text !== undefined) out.text = timing.text;
            // The old bundle has no timing marks: text arrival = button shown (it waited for the text).
            if (out.text === null && out.button !== null && timing.button === undefined) out.text = out.button;
            if ((out.button !== null && out.text !== null) || performance.now() - t0 > 15000) return done({ ...out, asks: window.__asks });
            setTimeout(poll, 20);
          };
          poll();
        }));
        results.push({ bundle, browser: name, case: label, buttonMs: got.button, textMs: got.text, asks: got.asks });
        await page.close();
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }
  await browser.close();
}
console.log(JSON.stringify(results, null, 2));
