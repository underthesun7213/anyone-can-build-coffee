// A stand-in for Supabase's REST API, for the page tests (plan 06). It answers
// GET /rest/v1/<table> with the rows in tests/fixtures/sample-data.json, the way
// PostgREST does, so the real Worker can render pages with no database or Docker.
// The database rules themselves are tested against a real local Supabase in tests/db.

import { createServer, type Server } from 'node:http';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export type Fixture = Record<'stations' | 'chains' | 'cafes' | 'methods', Record<string, unknown>[]>;

export function readFixture(): Fixture {
  return JSON.parse(readFileSync(join(process.cwd(), 'tests', 'fixtures', 'sample-data.json'), 'utf8'));
}

export function startFakeSupabase(port: number, fixture: Fixture = readFixture()): Promise<Server> {
  const server = createServer((req, res) => {
    const url = new URL(req.url ?? '/', `http://127.0.0.1:${port}`);
    const match = url.pathname.match(/^\/rest\/v1\/([a-z_]+)$/);
    const rows = match ? fixture[match[1] as keyof Fixture] : undefined;
    if (req.method === 'OPTIONS') {
      res.writeHead(204, { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }).end();
      return;
    }
    if (req.method !== 'GET' || !rows) {
      res.writeHead(404, { 'content-type': 'application/json' }).end(JSON.stringify({ message: 'not found' }));
      return;
    }
    const select = url.searchParams.get('select');
    const columns = select && select !== '*' ? select.split(',').map((c) => c.trim()) : undefined;
    const body = rows.map((row) => (columns ? Object.fromEntries(columns.map((c) => [c, row[c] ?? null])) : row));
    res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(body));
  });
  return new Promise((resolve) => server.listen(port, '127.0.0.1', () => resolve(server)));
}
