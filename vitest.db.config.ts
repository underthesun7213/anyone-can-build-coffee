import { defineConfig } from 'vitest/config';

// Database tests against a local Supabase: `npx supabase start`, then `npm run test:db`.
export default defineConfig({
  test: {
    include: ['tests/db/**/*.test.ts'],
    testTimeout: 30_000,
    hookTimeout: 60_000,
    fileParallelism: false,
  },
});
