// Done when 4–7 (docs/plans/05-accounts.md): who can read and change which rows, and
// what the database itself refuses. Runs against a local Supabase (`npm run test:db`).

import { beforeAll, describe, expect, it } from 'vitest';
import { anonClient, serviceClient, makeAdmin, newUser, validSubmission, type TestUser } from './helpers.ts';

let a: TestUser;
let b: TestUser;
let admin: TestUser;

beforeAll(async () => {
  [a, b, admin] = await Promise.all([newUser('a'), newUser('b'), newUser('admin')]);
  await makeAdmin(admin);
});

async function submitAs(user: TestUser, row: Record<string, unknown> = validSubmission) {
  return user.client.from('submissions').insert(row).select().single();
}

describe('signed-out visitors', () => {
  it('can read and write nothing', async () => {
    const anon = anonClient();
    for (const table of ['saved_cafes', 'submissions', 'admins']) {
      const { data, error } = await anon.from(table).select('*');
      expect(error ?? (data ?? []).length === 0, table).toBeTruthy();
    }
    expect((await anon.from('saved_cafes').insert({ cafe_id: 'sample-roastery' })).error).not.toBeNull();
    expect((await anon.from('submissions').insert(validSubmission)).error).not.toBeNull();
    expect((await anon.rpc('delete_my_account')).error).not.toBeNull();
  });
});

describe('My list', () => {
  it("keeps each person's saved cafes to themselves", async () => {
    expect((await a.client.from('saved_cafes').insert({ cafe_id: 'sample-roastery' })).error).toBeNull();
    const mine = await a.client.from('saved_cafes').select('cafe_id');
    expect(mine.data?.map((r) => r.cafe_id)).toEqual(['sample-roastery']);
    const theirs = await b.client.from('saved_cafes').select('cafe_id');
    expect(theirs.data).toEqual([]);
  });

  it("won't let one person add to or remove from another's list", async () => {
    const forged = await b.client.from('saved_cafes').insert({ user_id: a.id, cafe_id: 'sample-drip-house' });
    expect(forged.error).not.toBeNull();
    await b.client.from('saved_cafes').delete().eq('user_id', a.id);
    const mine = await a.client.from('saved_cafes').select('cafe_id');
    expect(mine.data?.map((r) => r.cafe_id)).toEqual(['sample-roastery']);
  });

  it('rejects a cafe id that is not a slug', async () => {
    const bad = await a.client.from('saved_cafes').insert({ cafe_id: '<script>' });
    expect(bad.error?.message).toMatch(/saved_cafes_cafe_id_slug/);
  });
});

describe('submissions', () => {
  it('rejects bad input in the database, even without the form', async () => {
    const cases: [Record<string, unknown>, RegExp][] = [
      [{ ...validSubmission, source_url: 'javascript:alert(1)' }, /submissions_source_url/],
      [{ ...validSubmission, source_url: 'https://example.com/a b' }, /submissions_source_url/],
      [{ ...validSubmission, cafe_name: '   ' }, /submissions_cafe_name_length/],
      [{ ...validSubmission, location: '' }, /submissions_location_length/],
      [{ ...validSubmission, kind: 'spam' }, /submissions_kind/],
      [{ ...validSubmission, espresso: 'espresso_lever' }, /submissions_espresso/],
      [{ ...validSubmission, details: 'x'.repeat(2001) }, /submissions_details_length/],
      [{ ...validSubmission, kind: 'correction' }, /submissions_correction_needs_cafe/],
      // Online needs the link; at the cafe has none (2026-12-11).
      [{ ...validSubmission, seen: 'online', source_url: '' }, /submissions_source_url/],
      [{ ...validSubmission, seen: 'in_person', source_url: 'javascript:alert(1)' }, /submissions_source_url/],
      [{ ...validSubmission, seen: 'heard it' }, /submissions_seen/],
    ];
    for (const [row, constraint] of cases) {
      const { error } = await submitAs(a, row);
      expect(error?.message, JSON.stringify(row).slice(0, 60)).toMatch(constraint);
    }
  });

  it('takes a submission seen at the cafe with no link', async () => {
    const { error } = await submitAs(a, { ...validSubmission, seen: 'in_person', source_url: '' });
    expect(error).toBeNull();
  });

  it('only lets a person submit as themselves, as pending', async () => {
    expect((await submitAs(b, { ...validSubmission, user_id: a.id })).error).not.toBeNull();
    expect((await submitAs(a, { ...validSubmission, status: 'accepted' })).error).not.toBeNull();
    expect((await submitAs(a, { ...validSubmission, review_note: 'ok' })).error).not.toBeNull();
  });

  it("hides one person's submissions from another, but not from an admin", async () => {
    const { data: row } = await submitAs(a);
    expect((await b.client.from('submissions').select('id').eq('id', row!.id)).data).toEqual([]);
    expect((await admin.client.from('submissions').select('id').eq('id', row!.id)).data).toHaveLength(1);
  });

  it('lets the sender edit or delete only while pending, and never change the status', async () => {
    const { data: row } = await submitAs(a);
    const id = row!.id;

    // The sender edits their pending submission.
    expect((await a.client.from('submissions').update({ details: 'edited' }).eq('id', id)).error).toBeNull();
    // Another person's update touches nothing.
    await b.client.from('submissions').update({ details: 'hijacked' }).eq('id', id);
    // The sender can't accept their own submission or hand it to someone else.
    expect((await a.client.from('submissions').update({ status: 'accepted' }).eq('id', id)).error).not.toBeNull();
    await a.client.from('submissions').update({ user_id: b.id }).eq('id', id);

    let { data } = await admin.client.from('submissions').select('details, status, user_id').eq('id', id).single();
    expect(data).toEqual({ details: 'edited', status: 'pending', user_id: a.id });

    // Only an admin accepts it; then the sender can no longer change or delete it.
    expect((await admin.client.from('submissions').update({ status: 'accepted', review_note: 'Added' }).eq('id', id)).error).toBeNull();
    await a.client.from('submissions').update({ details: 'too late' }).eq('id', id);
    await a.client.from('submissions').delete().eq('id', id);
    ({ data } = await admin.client.from('submissions').select('details, status, user_id').eq('id', id).single());
    expect(data).toEqual({ details: 'edited', status: 'accepted', user_id: a.id });
  });

  it('lets the sender delete a pending submission, and nobody else', async () => {
    const { data: row } = await submitAs(a);
    await b.client.from('submissions').delete().eq('id', row!.id);
    expect((await a.client.from('submissions').select('id').eq('id', row!.id)).data).toHaveLength(1);
    await a.client.from('submissions').delete().eq('id', row!.id);
    expect((await a.client.from('submissions').select('id').eq('id', row!.id)).data).toEqual([]);
  });

  it("doesn't let a person make themselves an admin", async () => {
    expect((await a.client.from('admins').insert({ user_id: a.id })).error).not.toBeNull();
    expect((await a.client.rpc('is_admin')).data).toBe(false);
    expect((await admin.client.rpc('is_admin')).data).toBe(true);
  });
});

describe('deleting an account', () => {
  it("removes the person's saved cafes and submissions", async () => {
    const c = await newUser('c');
    await c.client.from('saved_cafes').insert({ cafe_id: 'sample-roastery' });
    const { data: row } = await submitAs(c);
    expect((await c.client.rpc('delete_my_account')).error).toBeNull();
    // Checked with the service role, which sees every row regardless of RLS.
    const service = serviceClient();
    expect((await service.from('submissions').select('id').eq('id', row!.id)).data).toEqual([]);
    expect((await service.from('saved_cafes').select('cafe_id').eq('user_id', c.id)).data).toEqual([]);
    expect((await service.auth.admin.getUserById(c.id)).data.user).toBeNull();
  });
});
