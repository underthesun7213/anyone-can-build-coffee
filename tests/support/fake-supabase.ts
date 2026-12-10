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

/** Tables a signed-in visitor writes to. Kept in memory, only for the browser tests. */
const WRITABLE = ['saved_cafes', 'submissions'] as const;
type Row = Record<string, unknown>;

/** PostgREST-style "col=eq.value" filters from the query string. */
function filtersOf(url: URL): [string, string][] {
  return [...url.searchParams.entries()]
    .filter(([k, v]) => !['select', 'order', 'limit'].includes(k) && v.startsWith('eq.'))
    .map(([k, v]) => [k, v.slice(3)]);
}
const matches = (row: Row, filters: [string, string][]) => filters.every(([k, v]) => String(row[k]) === v);

/** The user id ("sub") in a request's bearer token, or null for the anon key. Stands in for auth.uid(). */
function userOf(req: import('node:http').IncomingMessage): string | null {
  const token = (req.headers.authorization ?? '').replace(/^Bearer /, '');
  try {
    return JSON.parse(Buffer.from(token.split('.')[1] ?? '', 'base64url').toString()).sub ?? null;
  } catch {
    return null;
  }
}

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': '*',
  'access-control-allow-methods': 'GET, POST, PATCH, DELETE, OPTIONS',
};

/**
 * Starts the stand-in. With `writable`, saved_cafes and submissions accept insert, update
 * and delete in memory, each person seeing only their own rows (like the real RLS, which is
 * tested in tests/db). The browser tests use it to drive the signed-in pages with a made-up session.
 */
export function startFakeSupabase(port: number, fixture: Fixture = readFixture(), { writable = false } = {}): Promise<Server> {
  const store: Record<string, Row[]> = Object.fromEntries(WRITABLE.map((t) => [t, []]));
  let nextId = 1;
  const send = (res: import('node:http').ServerResponse, status: number, body?: unknown) =>
    res.writeHead(status, { 'content-type': 'application/json', ...CORS }).end(body === undefined ? '' : JSON.stringify(body));

  const server = createServer((req, res) => {
    const url = new URL(req.url ?? '/', `http://127.0.0.1:${port}`);
    if (req.method === 'OPTIONS') {
      res.writeHead(204, CORS).end();
      return;
    }
    const match = url.pathname.match(/^\/rest\/v1\/([a-z_]+)$/);
    const table = match?.[1] ?? '';
    const isStore = writable && (WRITABLE as readonly string[]).includes(table);
    const rows: Row[] | undefined = isStore ? store[table] : fixture[table as keyof Fixture];
    if (!rows) return send(res, 404, { message: 'not found' });

    const user = userOf(req);
    // Like RLS: a signed-in person sees and changes only their own rows; nobody else sees any.
    const filters: [string, string][] = isStore ? [...filtersOf(url), ['user_id', String(user)]] : filtersOf(url);
    if (isStore && !user) return send(res, 401, { message: 'not signed in' });
    if (req.method === 'GET') {
      const select = url.searchParams.get('select');
      const columns = select && select !== '*' ? select.split(',').map((c) => c.trim()) : undefined;
      const body = rows
        .filter((r) => matches(r, filters))
        .map((row) => (columns ? Object.fromEntries(columns.map((c) => [c, row[c] ?? null])) : row));
      return send(res, 200, body);
    }
    if (!isStore) return send(res, 405, { message: 'read only' });

    let raw = '';
    req.on('data', (d) => (raw += d));
    req.on('end', () => {
      const input = raw ? JSON.parse(raw) : {};
      if (req.method === 'POST') {
        for (const r of Array.isArray(input) ? input : [input]) {
          rows.push({ id: nextId++, status: 'pending', created_at: new Date().toISOString(), ...r, user_id: user });
        }
        return send(res, 201);
      }
      if (req.method === 'PATCH') {
        rows.filter((r) => matches(r, filters)).forEach((r) => Object.assign(r, input));
        return send(res, 204);
      }
      if (req.method === 'DELETE') {
        store[table] = rows.filter((r) => !matches(r, filters));
        return send(res, 204);
      }
      send(res, 405, { message: 'method not allowed' });
    });
  });
  return new Promise((resolve) => server.listen(port, '127.0.0.1', () => resolve(server)));
}
