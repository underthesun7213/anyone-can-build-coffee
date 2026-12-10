// Done when 5 (docs/plans/05-accounts.md): the form's input checks match the database's.
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { checkSubmission, ESPRESSO_VALUES, LIMITS, SEEN_VALUES, sentOn, toSubmissionRow } from '../../src/lib/submission.ts';

const ok = {
  kind: 'new_cafe',
  cafe_name: 'Test Cafe',
  location: 'Shibuya',
  espresso: 'espresso_semi',
  details: '',
  seen: 'online',
  source_url: 'https://example.com/cafe',
};

describe('submission checks', () => {
  it('accepts a complete new cafe and a correction with its cafe', () => {
    expect(checkSubmission(ok)).toEqual({});
    expect(checkSubmission({ ...ok, kind: 'correction', cafe_id: 'sample-roastery', espresso: '' })).toEqual({});
  });

  it('names each missing, too long or invalid field', () => {
    expect(checkSubmission({ ...ok, cafe_name: '  ', location: '', source_url: '' })).toEqual({
      cafe_name: 'required',
      location: 'required',
      source_url: 'required',
    });
    expect(checkSubmission({ ...ok, kind: 'correction' })).toEqual({ cafe_id: 'required' });
    expect(checkSubmission({ ...ok, cafe_name: 'x'.repeat(LIMITS.cafeName + 1) })).toEqual({ cafe_name: 'too_long' });
    expect(checkSubmission({ ...ok, details: 'x'.repeat(LIMITS.details + 1) })).toEqual({ details: 'too_long' });
    expect(checkSubmission({ ...ok, kind: 'spam', espresso: 'lever', cafe_id: 'Not A Slug' })).toEqual({
      kind: 'invalid',
      espresso: 'invalid',
      cafe_id: 'invalid',
    });
  });

  // Founder, 2026-12-11: someone who saw it at the cafe has no link; online needs the page they saw.
  it('asks how they know: at the cafe needs no link, online needs one', () => {
    expect(checkSubmission({ ...ok, seen: '' })).toEqual({ seen: 'required' });
    expect(checkSubmission({ ...ok, seen: 'heard it' })).toEqual({ seen: 'invalid' });
    expect(checkSubmission({ ...ok, seen: 'in_person', source_url: '' })).toEqual({});
    expect(checkSubmission({ ...ok, seen: 'online', source_url: '' })).toEqual({ source_url: 'required' });
    // A link left in the hidden field is dropped, not sent.
    expect(toSubmissionRow({ ...ok, seen: 'in_person', source_url: 'https://example.com/x' }).source_url).toBe('');
  });

  it('shows the day it was sent in Japan, not in UTC (2026-12-11)', () => {
    expect(sentOn('2026-12-10T20:30:00+00:00')).toBe('2026-12-11'); // 05:30 in Japan
    expect(sentOn('2026-12-11T14:59:59Z')).toBe('2026-12-11'); // 23:59 in Japan
    expect(sentOn('2026-12-11T15:00:00Z')).toBe('2026-12-12');
  });

  it('only takes http(s) source links', () => {
    for (const url of ['javascript:alert(1)', 'ftp://example.com/', 'https://exa mple.com', 'example.com']) {
      expect(checkSubmission({ ...ok, source_url: url }).source_url, url).toBe('invalid');
    }
    expect(checkSubmission({ ...ok, source_url: 'http://example.com/a?b=1' })).toEqual({});
  });

  it('trims the row it sends and turns empty optional fields into null', () => {
    expect(toSubmissionRow({ ...ok, cafe_name: '  Test Cafe ', cafe_id: ' ', espresso: '' })).toEqual({
      kind: 'new_cafe',
      cafe_id: null,
      cafe_name: 'Test Cafe',
      location: 'Shibuya',
      espresso: null,
      details: '',
      seen: 'online',
      source_url: 'https://example.com/cafe',
    });
  });

  it('uses the same limits and codes as the database checks', () => {
    const dir = 'supabase/migrations';
    const sql = readdirSync(dir).map((f) => readFileSync(`${dir}/${f}`, 'utf8')).join('\n');
    expect(sql).toContain(`between 1 and ${LIMITS.cafeName}`);
    expect(sql).toContain(`between 1 and ${LIMITS.location}`);
    expect(sql).toContain(`char_length(details) <= ${LIMITS.details}`);
    expect(sql).toContain(`char_length(source_url) <= ${LIMITS.sourceUrl}`);
    expect(sql).toContain(`kind in ('new_cafe', 'correction')`);
    expect(sql).toContain(`seen in (${SEEN_VALUES.map((v) => `'${v}'`).join(', ')})`);
    expect(sql).toContain(`espresso in (${ESPRESSO_VALUES.map((v) => `'${v}'`).join(', ')})`);
    // Every table the site writes to has RLS on.
    for (const table of ['admins', 'saved_cafes', 'submissions']) {
      expect(sql).toContain(`alter table public.${table} enable row level security;`);
    }
  });
});
