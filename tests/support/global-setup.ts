// Before the page tests (plan 06): build the site, run it in the local Workers
// runtime (`astro preview`) against the stand-in Supabase, and save every page's
// HTML and status under tests/.site/, so the tests can read pages like files.
//
// Set SKIP_SITE_BUILD=1 to reuse an existing dist/ (faster while editing tests).

import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { readFixture, startFakeSupabase } from './fake-supabase.ts';

const SUPABASE_PORT = 54399;
const SITE_PORT = 4329;
const OUT = join(process.cwd(), 'tests', '.site');
const env = {
  ...process.env,
  PUBLIC_SUPABASE_URL: `http://127.0.0.1:${SUPABASE_PORT}`,
  PUBLIC_SUPABASE_ANON_KEY: 'test-anon-key',
};

/** Every path the tests read. Unknown ones check the 404 handling. */
function pathsToCrawl(): string[] {
  const ids = readFixture().cafes.map((c) => String(c.id));
  const perLang = ['', 'about/', 'account/', 'my-list/', 'submit/', ...ids.map((id) => `cafe/${id}/`)];
  return ['/', '/404/', '/en/cafe/no-such-cafe/', '/xx/', ...['en', 'ja'].flatMap((l) => perLang.map((p) => `/${l}/${p}`))];
}

/** "/en/cafe/x/" -> "en/cafe/x/index.html", "/" -> "index.html", "/404/" -> "404.html". */
export function fileFor(path: string): string {
  if (path === '/404/') return '404.html';
  return `${path.replace(/^\//, '')}index.html`;
}

async function waitFor(url: string, child: ChildProcess, ms = 60_000): Promise<void> {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    if (child.exitCode !== null) throw new Error(`astro preview exited with code ${child.exitCode}`);
    try {
      await fetch(url);
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 300));
    }
  }
  throw new Error(`${url} did not answer within ${ms / 1000}s`);
}

export default async function setup() {
  if (!process.env.SKIP_SITE_BUILD) {
    const build = spawnSync('npx', ['astro', 'build'], { env, stdio: 'inherit', shell: true });
    if (build.status !== 0) throw new Error('astro build failed');
  }
  const fake = await startFakeSupabase(SUPABASE_PORT);
  const preview = spawn('npx', ['astro', 'preview', '--port', String(SITE_PORT), '--host', '127.0.0.1'], {
    env,
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: true,
  });
  let log = '';
  preview.stdout?.on('data', (d) => (log += d));
  preview.stderr?.on('data', (d) => (log += d));
  try {
    const origin = `http://127.0.0.1:${SITE_PORT}`;
    await waitFor(`${origin}/`, preview);
    rmSync(OUT, { recursive: true, force: true });
    const status: Record<string, number> = {};
    for (const path of pathsToCrawl()) {
      const res = await fetch(origin + path, { redirect: 'manual' });
      status[path] = res.status;
      const file = join(OUT, fileFor(path));
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, await res.text());
      if (res.status >= 500) throw new Error(`${path} answered ${res.status}\n${log.slice(-3000)}`);
    }
    writeFileSync(join(OUT, 'status.json'), JSON.stringify(status, null, 2));
  } finally {
    fake.close();
    killTree(preview);
  }
}

function killTree(child: ChildProcess) {
  if (child.pid === undefined || child.exitCode !== null) return;
  if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
  else child.kill('SIGTERM');
}
