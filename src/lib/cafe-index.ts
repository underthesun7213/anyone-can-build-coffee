// A small index of the listed cafes, embedded as JSON in the account pages
// (My list, submit), so the browser can show names, status and links for saved
// cafe ids without another request. Built from the same CSVs as the list page.

import type { Lang } from './codes.ts';
import { STATUS_SHORT, type EspressoStatus } from './icons.ts';
import { withBase } from './lang.ts';
import { loadSiteData } from './load-data.ts';
import { markerStatus } from './map.ts';

export interface CafeIndexEntry {
  id: string;
  name: string;
  status: EspressoStatus;
  statusText: string;
  station: string;
  href: string;
}

export function cafeIndex(lang: Lang, base: string): CafeIndexEntry[] {
  const { cafes, stations } = loadSiteData();
  const stationName = new Map(stations.map((s) => [s.id, s.name[lang]]));
  return cafes
    .filter((c) => c.status === 'active')
    .sort((a, b) => a.name[lang].localeCompare(b.name[lang], lang))
    .map((c) => {
      const status = markerStatus(c);
      return {
        id: c.id,
        name: c.name[lang],
        status,
        statusText: STATUS_SHORT[status][lang],
        station: stationName.get(c.stationId) ?? '',
        href: withBase(base, `${lang}/cafe/${c.id}/`),
      };
    });
}
