import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    // A focused test (.only) silently skips the rest of the suite; CI rejects it.
    allowOnly: false,
    passWithNoTests: false,
  },
});
