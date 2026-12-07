// Helpers for the database tests (docs/plans/05-accounts.md, Done when 4–7).
// They run against a LOCAL Supabase started with `npx supabase start` (Docker), never
// against the hosted project. Keys come from `supabase status`, not from the repository.

import { execSync } from 'node:child_process';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

interface LocalStack {
  url: string;
  anonKey: string;
  serviceKey: string;
}

let stack: LocalStack | undefined;

export function localStack(): LocalStack {
  if (stack) return stack;
  const fromEnv = process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY && process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (fromEnv) {
    stack = {
      url: process.env.SUPABASE_URL!,
      anonKey: process.env.SUPABASE_ANON_KEY!,
      serviceKey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
    };
    return stack;
  }
  const status = JSON.parse(execSync('npx supabase status -o json', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }));
  stack = {
    url: status.API_URL,
    anonKey: status.ANON_KEY ?? status.PUBLISHABLE_KEY,
    serviceKey: status.SERVICE_ROLE_KEY ?? status.SECRET_KEY,
  };
  if (!stack.url || !stack.anonKey || !stack.serviceKey) throw new Error('Local Supabase is not running: run `npx supabase start`.');
  if (!/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(stack.url)) throw new Error(`Refusing to test against a non-local Supabase: ${stack.url}`);
  return stack;
}

const noSession = { auth: { persistSession: false, autoRefreshToken: false } };

/** Service-role client: test setup only (creating users, making an admin). Bypasses RLS. */
export function serviceClient(): SupabaseClient {
  const { url, serviceKey } = localStack();
  return createClient(url, serviceKey, noSession);
}

/** A signed-out visitor, as the browser is before signing in. */
export function anonClient(): SupabaseClient {
  const { url, anonKey } = localStack();
  return createClient(url, anonKey, noSession);
}

export interface TestUser {
  id: string;
  client: SupabaseClient;
}

/** A new confirmed user, signed in with the public key, as the browser would be. */
export async function newUser(label: string): Promise<TestUser> {
  const email = `${label}-${crypto.randomUUID()}@example.test`;
  const password = `pw-${crypto.randomUUID()}`;
  const { data, error } = await serviceClient().auth.admin.createUser({ email, password, email_confirm: true });
  if (error || !data.user) throw error ?? new Error('createUser failed');
  const client = anonClient();
  const signIn = await client.auth.signInWithPassword({ email, password });
  if (signIn.error) throw signIn.error;
  return { id: data.user.id, client };
}

export async function makeAdmin(user: TestUser) {
  const { error } = await serviceClient().from('admins').insert({ user_id: user.id });
  if (error) throw error;
}

export const validSubmission = {
  kind: 'new_cafe',
  cafe_name: 'Test Cafe',
  location: 'Shibuya',
  espresso: 'espresso_semi',
  details: 'La Marzocco on the counter',
  source_url: 'https://example.com/test-cafe',
};
