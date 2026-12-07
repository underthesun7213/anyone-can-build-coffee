import { defineConfig } from 'vitest/config';

// `npm test`: unit tests and page tests. The page tests read the site as the
// Worker serves it against a stand-in Supabase (tests/support/global-setup.ts).
// The database tests in tests/db need a local Supabase (Docker) and run with
// `npm run test:db` (vitest.db.config.ts).
export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts', 'tests/site/**/*.test.ts'],
    globalSetup: ['tests/support/global-setup.ts'],
  },
});
