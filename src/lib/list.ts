// List-page logic with no DOM, so it can be unit-tested (docs/plans/04-ui.md).
// src/client/list.ts wires it to the page.

import type { Lang } from './codes.ts';
import { distanceMeters } from './geo.ts';
import type { EspressoStatus } from './icons.ts';

/** "Near me" shows cafes within this distance first (list-map-detail.md §3-A). */
export const NEARBY_METERS = 1500;

/** The desktop split view (list left, map right) starts at this width. */
export const SPLIT_MIN_WIDTH = 1100;

export interface Place {
  id: string;
  lat: number;
  lng: number;
}

/** Cafes nearest first, each with its straight-line distance in metres. */
export function sortByDistance(places: Place[], here: { lat: number; lng: number }): { id: string; meters: number }[] {
  return places
    .map((p) => ({ id: p.id, meters: distanceMeters(here.lat, here.lng, p.lat, p.lng) }))
    .sort((a, b) => a.meters - b.meters || a.id.localeCompare(b.id));
}

/** "350 m" under a kilometre, "1.2 km" above. Rounded to 10 m so it doesn't look more exact than it is. */
export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.max(10, Math.round(meters / 10) * 10)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

export type EspressoFilter = 'all' | 'any' | 'semi';

export interface FilterRow {
  status: EspressoStatus;
  methods: string[];
}

/**
 * Espresso filter: all cafes, any espresso machine, or semi-automatic only.
 * Method chips: the cafe must have every chosen method.
 */
export function matchesFilter(row: FilterRow, espresso: EspressoFilter, methods: string[]): boolean {
  if (espresso === 'any' && row.status === 'espresso_none') return false;
  if (espresso === 'semi' && row.status !== 'espresso_semi') return false;
  return methods.every((m) => row.methods.includes(m));
}

const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** A checked-on date: "27 Nov 2026" or "2026年11月27日". The input is YYYY-MM-DD. */
export function formatDate(iso: string, lang: Lang): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return iso;
  const [, y, mo, d] = m;
  if (lang === 'ja') return `${y}年${Number(mo)}月${Number(d)}日`;
  return `${Number(d)} ${MONTHS_EN[Number(mo) - 1]} ${y}`;
}
