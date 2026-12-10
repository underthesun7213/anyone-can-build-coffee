// List-page logic (docs/plans/04-ui.md): Near me sort, dates.
import { describe, expect, it } from 'vitest';
import { formatDate, formatDistance, sortByDistance } from '../../src/lib/list.ts';

describe('list logic', () => {
  it('sorts cafes nearest first and shows rounded distances', () => {
    const here = { lat: 35.658, lng: 139.7016 }; // Shibuya station
    const sorted = sortByDistance(
      [
        { id: 'far', lat: 35.6702, lng: 139.7027 }, // Harajuku, ~1.4 km
        { id: 'near', lat: 35.6585, lng: 139.702 },
        { id: 'mid', lat: 35.665, lng: 139.712 },
      ],
      here,
    );
    expect(sorted.map((s) => s.id)).toEqual(['near', 'mid', 'far']);
    expect(formatDistance(3)).toBe('10 m');
    expect(formatDistance(347)).toBe('350 m');
    expect(formatDistance(1449)).toBe('1.4 km');
  });

  it('writes checked dates for each language', () => {
    expect(formatDate('2026-11-27', 'en')).toBe('27 Nov 2026');
    expect(formatDate('2026-01-05', 'ja')).toBe('2026年1月5日');
    expect(formatDate('not a date', 'en')).toBe('not a date');
  });
});

describe('sources of the other methods (cafe page)', () => {
  it('groups methods that share a source, kind and date, in their order', async () => {
    const { sourceGroups } = await import('../../src/lib/load-data.ts');
    const m = (code: string, sourceUrl: string, checkedAt = '2026-12-01') =>
      ({ code, source: 'cafe_site', sourceUrl, sourceUrl2: '', checkedAt }) as never;
    const groups = sourceGroups([m('hand_drip', 'https://a.test/'), m('siphon', 'https://b.test/'), m('french_press', 'https://a.test/')]);
    expect(groups.map((g) => [g.sourceUrl, g.methods.map((x: { code: string }) => x.code)])).toEqual([
      ['https://a.test/', ['hand_drip', 'french_press']],
      ['https://b.test/', ['siphon']],
    ]);
    // Same link, checked on another day: a separate line.
    expect(sourceGroups([m('hand_drip', 'https://a.test/'), m('siphon', 'https://a.test/', '2026-12-05')])).toHaveLength(2);
  });
});
