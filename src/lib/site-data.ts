// Reads the cafe tables from Supabase on the server (ADR-0009). Runs in the
// Cloudflare Worker for each page request, with the public key: the tables are
// readable by anyone, and RLS refuses writes.
//
// The result is kept in the Worker's memory for a minute, so a busy page doesn't
// query the database on every visit, and an admin's change shows within a minute
// or two (plan 06 Done when 2).

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { buildSiteData, type SiteData, type Tables } from './load-data.ts';

const TTL_MS = 60_000;

const COLUMNS = {
  stations: 'id, name_en, name_ja, lat, lng',
  chains: 'id, name_en, name_ja, site_url, note_en, note_ja',
  cafes: 'id, name_en, name_ja, address_en, address_ja, lat, lng, status, moved_to, chain_id, cafe_url, social_url',
  methods: 'id, cafe_id, chain_id, method, source_type, source_url, source_url_2, checked_at',
} as const;

let client: SupabaseClient | undefined;
let cached: { at: number; data: SiteData } | undefined;

function serverClient(): SupabaseClient {
  const url = import.meta.env.PUBLIC_SUPABASE_URL as string | undefined;
  const key = import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string | undefined;
  if (!url || !key) throw new Error('PUBLIC_SUPABASE_URL and PUBLIC_SUPABASE_ANON_KEY must be set to read the cafe data.');
  client ??= createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
  return client;
}

async function readTables(db: SupabaseClient): Promise<Tables> {
  const read = async (table: keyof typeof COLUMNS) => {
    const { data, error } = await db.from(table).select(COLUMNS[table]).order('id');
    if (error) throw new Error(`Reading ${table} failed: ${error.message}`);
    return (data ?? []) as unknown as Tables[typeof table];
  };
  const [stations, chains, cafes, methods] = await Promise.all([read('stations'), read('chains'), read('cafes'), read('methods')]);
  return { stations, chains, cafes, methods };
}

/** The cafe data for a page. Throws if the database can't be read, so the page fails instead of showing an empty list. */
export async function getSiteData(now = Date.now()): Promise<SiteData> {
  if (cached && now - cached.at < TTL_MS) return cached.data;
  // Each request reads on its own: a Worker must not await a promise started by another request.
  const data = buildSiteData(await readTables(serverClient()));
  cached = { at: Date.now(), data };
  return data;
}
