// The one Supabase client for the browser (ADR-0008, plan 05-accounts).
// The URL and the public key come from PUBLIC_ environment values at build time
// (repository secrets in deploy.yml). They are public by design: RLS in
// supabase/migrations decides what each person can read and change. The service
// role key is never used here.

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.PUBLIC_SUPABASE_URL as string | undefined;
const key = import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string | undefined;

let client: SupabaseClient | null | undefined;

/** null when the site was built without Supabase settings: account features say they're off. */
export function supabase(): SupabaseClient | null {
  if (client !== undefined) return client;
  client = url && key ? createClient(url, key, { auth: { flowType: 'pkce', persistSession: true, detectSessionInUrl: true } }) : null;
  return client;
}
