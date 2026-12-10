// Shared set-up for the browser tests (playwright.config.ts).

import type { Page } from '@playwright/test';

// A 1 × 1 transparent PNG: map tiles are answered with this, so no test ever calls
// OpenStreetMap's servers (OSM tile policy) and the tests don't depend on the network.
const BLANK_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
);

export async function blockTiles(page: Page) {
  await page.route('https://tile.openstreetmap.org/**', (route) =>
    route.fulfill({ status: 200, contentType: 'image/png', body: BLANK_PNG }),
  );
}

/** Cafes in tests/fixtures/sample-data.json that the list shows (they have a machine). */
export const LISTED = ['sample-espresso-bar', 'sample-roastery', 'sample-tullys-shibuya', 'sample-doutor-harajuku', 'sample-coffee-stand'];

const b64url = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');

/**
 * A made-up Supabase session in localStorage, as if the visitor had signed in with Google.
 * Never a real token: the stand-in Supabase only reads the user id ("sub") from it.
 * The storage key is supabase-js's default for the 127.0.0.1 project URL.
 */
export async function signIn(page: Page, userId: string) {
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const access = `${b64url({ alg: 'HS256', typ: 'JWT' })}.${b64url({ sub: userId, exp, role: 'authenticated', aud: 'authenticated' })}.test`;
  const session = {
    access_token: access,
    token_type: 'bearer',
    expires_in: 3600,
    expires_at: exp,
    refresh_token: 'test-refresh',
    user: { id: userId, aud: 'authenticated', role: 'authenticated', email: `${userId}@example.test`, app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString() },
  };
  await page.addInitScript((value) => localStorage.setItem('sb-127-auth-token', value), JSON.stringify(session));
}
