import { defineConfig } from 'vitest/config';

// Only scripts/ukur-tapak.sh uses this config: it talks to a real Jira site, so it is never part of the test suite.
export default defineConfig({
  test: {
    include: ['scripts/ukur-tapak/*.ukur.ts'],
    allowOnly: false,
    testTimeout: 180_000,
  },
});
