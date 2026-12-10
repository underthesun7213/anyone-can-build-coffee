// Turns the cafe tables (ADR-0009) into what the pages show. No Astro imports (ADR-0005).
// Reading the tables from Supabase is in site-data.ts; this file is pure.

import { isEspresso, methodOrder, type MethodCode, type SourceCode, type StatusCode } from './codes.ts';
import { distanceMeters } from './geo.ts';

/** A row as the database's REST API returns it: text, numbers or null. */
export type Row = Record<string, string | number | null | undefined>;

export interface Tables {
  cafes: Row[];
  chains: Row[];
  methods: Row[];
  stations: Row[];
}

const str = (v: Row[string]): string => (v === null || v === undefined ? '' : String(v));

export interface Method {
  code: MethodCode;
  source: SourceCode;
  sourceUrl: string;
  sourceUrl2: string;
  checkedAt: string;
}

export interface Station {
  id: string;
  name: { en: string; ja: string };
  lat: number;
  lng: number;
}

export interface Chain {
  id: string;
  name: { en: string; ja: string };
  siteUrl: string;
  note: { en: string; ja: string };
  methods: Method[];
}

export interface Cafe {
  id: string;
  name: { en: string; ja: string };
  address: { en: string; ja: string };
  lat: number;
  lng: number;
  stationId: string;
  status: StatusCode;
  movedTo: string;
  chainId: string;
  cafeUrl: string;
  socialUrl: string;
  /** Own methods, or the chain's for a chain store (PRD v0.6 §8 F3). Espresso first. */
  methods: Method[];
}

export interface SiteData {
  cafes: Cafe[];
  chains: Chain[];
  stations: Station[];
  /** Latest checked_at across all methods. */
  lastUpdated: string;
}

function sortMethods(methods: Method[]): Method[] {
  return [...methods].sort((a, b) => methodOrder(a.code) - methodOrder(b.code));
}

export function nearestStationId(lat: number, lng: number, stations: Station[]): string {
  let best = '';
  let bestDist = Infinity;
  for (const s of stations) {
    const d = distanceMeters(lat, lng, s.lat, s.lng);
    if (d < bestDist) {
      bestDist = d;
      best = s.id;
    }
  }
  return best;
}

export function buildSiteData(tables: Tables): SiteData {
  const toMethod = (m: Row): Method => ({
    code: str(m.method) as MethodCode,
    source: str(m.source_type) as SourceCode,
    sourceUrl: str(m.source_url),
    sourceUrl2: str(m.source_url_2),
    checkedAt: str(m.checked_at),
  });

  const stations: Station[] = tables.stations.map((s) => ({
    id: str(s.id),
    name: { en: str(s.name_en), ja: str(s.name_ja) },
    lat: Number(s.lat),
    lng: Number(s.lng),
  }));

  const chains: Chain[] = tables.chains.map((c) => ({
    id: str(c.id),
    name: { en: str(c.name_en), ja: str(c.name_ja) },
    siteUrl: str(c.site_url),
    note: { en: str(c.note_en), ja: str(c.note_ja) },
    methods: sortMethods(tables.methods.filter((m) => m.chain_id === c.id).map(toMethod)),
  }));
  const chainById = new Map(chains.map((c) => [c.id, c]));

  const cafes: Cafe[] = tables.cafes.map((c) => {
    const lat = Number(c.lat);
    const lng = Number(c.lng);
    const chainId = str(c.chain_id);
    const own = tables.methods.filter((m) => m.cafe_id === c.id).map(toMethod);
    return {
      id: str(c.id),
      name: { en: str(c.name_en), ja: str(c.name_ja) },
      address: { en: str(c.address_en), ja: str(c.address_ja) },
      lat,
      lng,
      // Computed from the coordinates is the source of truth (data-validation.md Q2).
      stationId: nearestStationId(lat, lng, stations),
      status: str(c.status) as StatusCode,
      movedTo: str(c.moved_to),
      chainId,
      cafeUrl: str(c.cafe_url),
      socialUrl: str(c.social_url),
      methods: chainId ? (chainById.get(chainId)?.methods ?? []) : sortMethods(own),
    };
  });

  const lastUpdated = tables.methods.map((m) => str(m.checked_at)).filter(Boolean).sort().at(-1) ?? '';

  return { cafes, chains, stations, lastUpdated };
}

export function espressoMethods(cafe: Cafe): Method[] {
  return cafe.methods.filter((m) => isEspresso(m.code));
}

export function otherMethods(cafe: Cafe): Method[] {
  return cafe.methods.filter((m) => !isEspresso(m.code));
}

/** Methods that share one source: the same kind, link and checked date. */
export interface SourceGroup {
  methods: Method[];
  source: Method['source'];
  sourceUrl: string;
  checkedAt: string;
}

/**
 * The sources behind a list of methods, one entry per distinct source (founder, 2026-12-11:
 * every method on the cafe page shows where it came from and when). Order follows the methods.
 */
export function sourceGroups(methods: Method[]): SourceGroup[] {
  const groups = new Map<string, SourceGroup>();
  for (const m of methods) {
    const key = `${m.source}|${m.sourceUrl}|${m.checkedAt}`;
    const group = groups.get(key);
    if (group) group.methods.push(m);
    else groups.set(key, { methods: [m], source: m.source, sourceUrl: m.sourceUrl, checkedAt: m.checkedAt });
  }
  return [...groups.values()];
}
