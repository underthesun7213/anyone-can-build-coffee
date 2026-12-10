// `npm run dev:sample`: the dev server against the stand-in Supabase with the
// sample cafes (tests/fixtures/sample-data.json), for working on the pages without
// a database. Sign-in doesn't work in this mode.

import { spawn } from 'node:child_process';
import { startFakeSupabase } from './fake-supabase.ts';

const PORT = 54398;
await startFakeSupabase(PORT);
const dev = spawn('npx', ['astro', 'dev', ...process.argv.slice(2)], {
  env: { ...process.env, PUBLIC_SUPABASE_URL: `http://127.0.0.1:${PORT}`, PUBLIC_SUPABASE_ANON_KEY: 'sample-anon-key' },
  stdio: 'inherit',
  shell: true,
});
dev.on('exit', (code) => process.exit(code ?? 0));
