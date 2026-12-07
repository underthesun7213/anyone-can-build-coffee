// Reading the pages saved by tests/support/global-setup.ts (the site as the Worker
// served it, against tests/fixtures/sample-data.json) and the built browser assets.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { readFixture } from '../support/fake-supabase.ts';

export const SITE = join(process.cwd(), 'tests', '.site');
export const CLIENT = join(process.cwd(), 'dist', 'client');
export const page = (path: string) => readFileSync(join(SITE, path), 'utf8');
export const asset = (src: string) => readFileSync(join(CLIENT, src.replace(/^\//, '')), 'utf8');
export const statusOf = (path: string): number => JSON.parse(readFileSync(join(SITE, 'status.json'), 'utf8'))[path];
export const fixture = readFixture();
