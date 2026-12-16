import { defineConfig, devices } from "@playwright/test";

// The two views a judge uses: a phone (WebKit, iPhone 13) and a laptop (Chromium, 1440 wide).
// Tests run against the production build: `npm run build && npm run e2e`.
// Two servers from the same build, the clock injected (KIT_NOW): one before kit.config.json publicAt (holding page,
// preview by token), one after it (the public site). tests/e2e/helpers.ts names them.
const PORT = Number(process.env.E2E_PORT ?? 4317);
const PUBLIC_PORT = PORT + 1;
const BASE = `http://127.0.0.1:${PORT}`;
const server = (port: number, env: Record<string, string>) => ({
  command: `npm run start -- -p ${port} -H 127.0.0.1`,
  url: `http://127.0.0.1:${port}`,
  reuseExistingServer: false,
  timeout: 120_000,
  env,
});

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 90_000,
  expect: { timeout: 20_000 },
  workers: 1,
  reporter: [["list"]],
  use: { baseURL: BASE, trace: "retain-on-failure" },
  projects: [
    { name: "webkit-iphone13", use: { ...devices["iPhone 13"] } },
    { name: "chromium-1440", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
  ],
  webServer: [
    server(PORT, { KIT_NOW: "2026-12-01T00:00:00Z", PREVIEW_TOKEN: "e2e-preview-token-0123456789abcdef" }),
    server(PUBLIC_PORT, { KIT_NOW: "2027-01-01T00:00:00Z" }),
  ],
});
