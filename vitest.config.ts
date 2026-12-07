import { defineConfig } from 'vitest/config';

// `npm test`: unit and build tests. The database tests in tests/db need a local
// Supabase (Docker) and run with `npm run test:db` (vitest.db.config.ts).
export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts', 'tests/build/**/*.test.ts'],
  },
});
