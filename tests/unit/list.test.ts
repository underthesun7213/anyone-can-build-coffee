// List-page logic (docs/plans/04-ui.md): Near me sort, filter, dates.
import { describe, expect, it } from 'vitest';
import { formatDate, formatDistance, matchesFilter, sortByDistance } from '../../src/lib/list.ts';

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

  it('filters by espresso setup and by every chosen method', () => {
    const semi = { status: 'espresso_semi' as const, methods: ['espresso_semi', 'pour_over'] };
    const auto = { status: 'espresso_auto' as const, methods: ['espresso_auto'] };
    const none = { status: 'espresso_none' as const, methods: ['espresso_none', 'pour_over', 'siphon'] };
    expect([semi, auto, none].filter((r) => matchesFilter(r, 'all', []))).toHaveLength(3);
    expect([semi, auto, none].filter((r) => matchesFilter(r, 'any', []))).toEqual([semi, auto]);
    expect([semi, auto, none].filter((r) => matchesFilter(r, 'semi', []))).toEqual([semi]);
    expect([semi, auto, none].filter((r) => matchesFilter(r, 'all', ['pour_over']))).toEqual([semi, none]);
    expect([semi, auto, none].filter((r) => matchesFilter(r, 'all', ['pour_over', 'siphon']))).toEqual([none]);
  });

  it('writes checked dates for each language', () => {
    expect(formatDate('2026-11-27', 'en')).toBe('27 Nov 2026');
    expect(formatDate('2026-01-05', 'ja')).toBe('2026年1月5日');
    expect(formatDate('not a date', 'en')).toBe('not a date');
  });
});
