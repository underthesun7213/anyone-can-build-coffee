// The site for the browser tests (tests/browser, Playwright): builds it, then runs it in
// the local Workers runtime (`astro preview`) against the stand-in Supabase, the same way
// tests/support/global-setup.ts does for the page tests. Here the stand-in also keeps
// saved cafes and submissions in memory, so the signed-in pages can be driven.
// Playwright starts this as its webServer and stops it when the tests end.
//
// Set SKIP_SITE_BUILD=1 to reuse an existing dist/ (faster while editing tests).

import { spawn, spawnSync } from 'node:child_process';
import { startFakeSupabase } from './fake-supabase.ts';

export const BROWSER_SUPABASE_PORT = 54391;
export const BROWSER_SITE_PORT = 4330;

const env = {
  ...process.env,
  PUBLIC_SUPABASE_URL: `http://127.0.0.1:${BROWSER_SUPABASE_PORT}`,
  PUBLIC_SUPABASE_ANON_KEY: 'test-anon-key',
};

if (!process.env.SKIP_SITE_BUILD) {
  const build = spawnSync('npx', ['astro', 'build'], { env, stdio: 'inherit', shell: true });
  if (build.status !== 0) process.exit(1);
}
await startFakeSupabase(BROWSER_SUPABASE_PORT, undefined, { writable: true });
const preview = spawn('npx', ['astro', 'preview', '--port', String(BROWSER_SITE_PORT), '--host', '127.0.0.1'], {
  env,
  stdio: 'inherit',
  shell: true,
});
const stop = () => {
  if (process.platform === 'win32' && preview.pid) spawnSync('taskkill', ['/pid', String(preview.pid), '/T', '/F'], { stdio: 'ignore' });
  else preview.kill('SIGTERM');
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
preview.on('exit', (code) => process.exit(code ?? 0));
