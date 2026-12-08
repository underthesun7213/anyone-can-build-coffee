// Plan 06 Done when 3 and 4 (docs/plans/06-cafes-in-db.md): anyone can read the cafe
// tables, only an admin can change them, internal notes stay private, and the
// database refuses rows that break the data rules validate.ts used to check on the
// CSV files. Runs against a local Supabase (`npm run test:db`).

import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { anonClient, makeAdmin, newUser, serviceClient, type TestUser } from './helpers.ts';

const PUBLIC_COLUMNS = {
  stations: 'id, name_en, name_ja, lat, lng',
  chains: 'id, name_en, name_ja, site_url, note_en, note_ja',
  cafes: 'id, name_en, name_ja, address_en, address_ja, lat, lng, status, moved_to, chain_id, cafe_url, social_url',
  methods: 'id, cafe_id, chain_id, method, source_type, source_url, source_url_2, checked_at',
} as const;

const tag = crypto.randomUUID().slice(0, 8);
const id = (name: string) => `test-${name}-${tag}`;
const today = new Date().toISOString().slice(0, 10);

const cafe = (name: string, extra: Record<string, unknown> = {}) => ({
  id: id(name),
  name_en: 'Test Cafe',
  name_ja: 'テストカフェ',
  address_en: '1-1 Jinnan, Shibuya',
  lat: 35.66,
  lng: 139.7,
  coord_source: 'geocoded',
  ...extra,
});
const method = (owner: Record<string, string>, code: string, extra: Record<string, unknown> = {}) => ({
  ...owner,
  method: code,
  source_type: 'cafe_site',
  source_url: 'https://example.com/',
  checked_at: today,
  ...extra,
});

let member: TestUser;
let admin: TestUser;
const service = serviceClient();

beforeAll(async () => {
  [member, admin] = await Promise.all([newUser('member'), newUser('cafe-admin')]);
  await makeAdmin(admin);
});

afterAll(async () => {
  await service.from('cafes').delete().like('id', `test-%-${tag}`);
  await service.from('chains').delete().like('id', `test-%-${tag}`);
});

describe('reading', () => {
  it('lets anyone read the columns the site shows, with the imported cafe data', async () => {
    const anon = anonClient();
    for (const [table, columns] of Object.entries(PUBLIC_COLUMNS)) {
      const { data, error } = await anon.from(table).select(columns).limit(5);
      expect(error, table).toBeNull();
      expect(data?.length, table).toBeGreaterThan(0);
    }
    const chains = await anon.from('chains').select('id').in('id', ['tullys', 'doutor']);
    expect(chains.data?.map((c) => c.id).sort()).toEqual(['doutor', 'tullys']);
  });

  it('keeps who changed a row and the internal notes from everyone but the admin', async () => {
    const anon = anonClient();
    expect((await anon.from('cafes').select('updated_by').limit(1)).error).not.toBeNull();
    expect((await member.client.from('cafes').select('updated_by').limit(1)).error).not.toBeNull();
    for (const client of [anon, member.client]) {
      const notes = await client.from('cafe_notes').select('*');
      expect(notes.error ?? (notes.data ?? []).length === 0).toBeTruthy();
    }
    const adminNotes = await admin.client.from('cafe_notes').select('cafe_id, note').limit(1);
    expect(adminNotes.error).toBeNull();
    expect(adminNotes.data?.length).toBe(1);
  });
});

describe('writing', () => {
  it('refuses adding, changing or deleting cafe data for visitors and signed-in members', async () => {
    await service.from('cafes').insert(cafe('locked'));
    for (const client of [anonClient(), member.client]) {
      expect((await client.from('cafes').insert(cafe('intruder'))).error).not.toBeNull();
      expect((await client.from('stations').insert({ id: id('st'), name_en: 'X', name_ja: 'X', lat: 35.6, lng: 139.7, source: 'x' })).error).not.toBeNull();
      expect((await client.from('chains').insert({ id: id('ch'), name_en: 'X', name_ja: 'X', site_url: 'https://example.com/', checked_at: today })).error).not.toBeNull();
      expect((await client.from('methods').insert(method({ cafe_id: id('locked') }, 'espresso_semi'))).error).not.toBeNull();
      // An update or delete RLS hides from them changes no row.
      await client.from('cafes').update({ name_en: 'Hacked' }).eq('id', id('locked'));
      await client.from('cafes').delete().eq('id', id('locked'));
    }
    const row = await service.from('cafes').select('name_en').eq('id', id('locked')).single();
    expect(row.data?.name_en).toBe('Test Cafe');
  });

  it('lets an admin add, change and delete a cafe, and records who did it', async () => {
    expect((await admin.client.from('cafes').insert(cafe('by-admin'))).error).toBeNull();
    expect((await admin.client.from('methods').insert(method({ cafe_id: id('by-admin') }, 'espresso_semi'))).error).toBeNull();
    expect((await admin.client.from('cafes').update({ name_en: 'Renamed' }).eq('id', id('by-admin'))).error).toBeNull();
    const row = await service.from('cafes').select('name_en, updated_by').eq('id', id('by-admin')).single();
    expect(row.data).toEqual({ name_en: 'Renamed', updated_by: admin.id });
    expect((await admin.client.from('cafes').delete().eq('id', id('by-admin'))).error).toBeNull();
    const gone = await service.from('methods').select('id').eq('cafe_id', id('by-admin'));
    expect(gone.data).toEqual([]);
  });
});

describe('data rules', () => {
  const refused = async (table: string, row: Record<string, unknown>) => {
    const { error } = await service.from(table).insert(row);
    return error !== null;
  };

  it('refuses bad codes, ids, coordinates, links and missing fields', async () => {
    expect(await refused('cafes', cafe('bad-status', { status: 'open' }))).toBe(true);
    expect(await refused('cafes', cafe('x', { id: 'Not A Slug' }))).toBe(true);
    expect(await refused('cafes', cafe('swapped', { lat: 139.7, lng: 35.66 }))).toBe(true);
    expect(await refused('cafes', cafe('js-link', { cafe_url: 'javascript:alert(1)' }))).toBe(true);
    expect(await refused('cafes', cafe('no-address', { address_en: '', address_ja: '' }))).toBe(true);
    expect(await refused('cafes', cafe('moved-nowhere', { status: 'moved' }))).toBe(true);
    expect(await refused('cafes', cafe('no-chain', { chain_id: 'no-such-chain' }))).toBe(true);
    await service.from('cafes').insert(cafe('rules'));
    expect(await refused('methods', method({ cafe_id: id('rules') }, 'cold_brew'))).toBe(true);
    expect(await refused('methods', method({ cafe_id: id('rules') }, 'hand_drip', { source_type: 'blog' }))).toBe(true);
    expect(await refused('methods', method({ cafe_id: id('rules') }, 'hand_drip', { source_url: 'ftp://example.com/' }))).toBe(true);
    expect(await refused('methods', method({ cafe_id: id('rules'), chain_id: 'tullys' }, 'hand_drip'))).toBe(true);
    expect(await refused('methods', method({ cafe_id: id('rules') }, 'hand_drip', { checked_at: '2999-01-01' }))).toBe(true);
  });

  it('refuses the same method twice, "no machine" next to a machine, and a chain store with its own methods', async () => {
    await service.from('cafes').insert(cafe('espresso'));
    expect(await refused('methods', method({ cafe_id: id('espresso') }, 'espresso_semi'))).toBe(false);
    expect(await refused('methods', method({ cafe_id: id('espresso') }, 'espresso_semi'))).toBe(true);
    expect(await refused('methods', method({ cafe_id: id('espresso') }, 'espresso_none'))).toBe(true);
    expect(await refused('methods', method({ cafe_id: id('espresso') }, 'espresso_auto'))).toBe(false);

    await service.from('cafes').insert(cafe('store', { chain_id: 'tullys' }));
    expect(await refused('methods', method({ cafe_id: id('store') }, 'hand_drip'))).toBe(true);
    // ...and a cafe with its own methods can't become a chain store.
    const { error } = await service.from('cafes').update({ chain_id: 'tullys' }).eq('id', id('espresso'));
    expect(error).not.toBeNull();
  });

  it('takes "espresso machine, type not known", but not next to a known type or "no machine" (plan 08)', async () => {
    await service.from('cafes').insert(cafe('machine'));
    expect(await refused('methods', method({ cafe_id: id('machine') }, 'espresso_machine'))).toBe(false);
    expect(await refused('methods', method({ cafe_id: id('machine') }, 'espresso_semi'))).toBe(true);
    expect(await refused('methods', method({ cafe_id: id('machine') }, 'espresso_auto'))).toBe(true);
    expect(await refused('methods', method({ cafe_id: id('machine') }, 'espresso_none'))).toBe(true);
    expect(await refused('methods', method({ cafe_id: id('machine') }, 'hand_drip'))).toBe(false);
    // A submission can say "has a machine" too.
    const sent = await member.client.from('submissions').insert({
      kind: 'new_cafe', cafe_name: 'Test', location: 'Shibuya', espresso: 'espresso_machine', source_url: 'https://example.com/',
    });
    expect(sent.error).toBeNull();
  });

  it('refuses a move that loops back', async () => {
    await service.from('cafes').insert([cafe('loop-a'), cafe('loop-b')]);
    expect((await service.from('cafes').update({ status: 'moved', moved_to: id('loop-b') }).eq('id', id('loop-a'))).error).toBeNull();
    expect((await service.from('cafes').update({ status: 'moved', moved_to: id('loop-a') }).eq('id', id('loop-b'))).error).not.toBeNull();
    expect((await service.from('cafes').update({ moved_to: id('loop-a') }).eq('id', id('loop-a'))).error).not.toBeNull();
  });

  it('lists an active cafe with no espresso status for the admin', async () => {
    await service.from('cafes').insert(cafe('unknown'));
    const { data } = await admin.client.from('data_problems').select('kind, id, problem').eq('id', id('unknown'));
    expect(data).toEqual([{ kind: 'cafe', id: id('unknown'), problem: 'no espresso status' }]);
    const imported = await admin.client.from('data_problems').select('id').not('id', 'like', 'test-%');
    expect(imported.data).toEqual([]);
  });
});
