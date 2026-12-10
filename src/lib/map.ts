// Map logic with no DOM or Leaflet imports, so it can be unit-tested
// (docs/plans/03-map.md, ADR-0007). src/client/map.ts wires it to Leaflet.

import { hasMachine, type Lang } from './codes.ts';
import { iconSvg, STATUS_SHORT, type EspressoStatus } from './icons.ts';
import type { Cafe } from './load-data.ts';

export interface MapPoint {
  id: string;
  name: string;
  lat: number;
  lng: number;
  status: EspressoStatus;
  href: string;
}

/** OpenStreetMap standard tiles (https://operations.osmfoundation.org/policies/tiles/). */
export const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
export const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

/**
 * Tile layer options. Only tiles in view are requested: no extra keepBuffer, no
 * prefetching, no offline download (OSM tile policy; ADR-0007 §2).
 */
export const TILE_OPTIONS = {
  attribution: ATTRIBUTION,
  maxZoom: 19,
  minZoom: 12,
} as const;

/**
 * Pin sizes (plan 13). The visible pin is 28 px so 40 pins in a small area don't pile up;
 * the tap area around it is 36 px: smaller than the 44 px used elsewhere so a tap doesn't
 * land on a neighbouring pin, and well above the 24 px WCAG 2.5.8 minimum.
 */
export const PIN_SIZE = 28;
export const MARKER_SIZE = 36;

/** The badge and marker status (plan 08): any machine code is "machine", otherwise "none". */
export function markerStatus(cafe: Cafe): EspressoStatus {
  return cafe.methods.some((m) => hasMachine(m.code)) ? 'espresso_machine' : 'espresso_none';
}

export function mapPoints(cafes: Cafe[], lang: Lang, hrefOf: (cafe: Cafe) => string): MapPoint[] {
  return cafes.map((cafe) => ({
    id: cafe.id,
    name: cafe.name[lang],
    lat: cafe.lat,
    lng: cafe.lng,
    status: markerStatus(cafe),
    href: hrefOf(cafe),
  }));
}

/**
 * JSON safe to put inside <script type="application/json">: "<", ">", "&" and the
 * U+2028/U+2029 line separators become \uXXXX escapes, so a value like "</script>"
 * can't end the tag. JSON.parse turns them back into the same characters.
 */
const BACKSLASH = String.fromCharCode(92);
const UNSAFE_IN_SCRIPT = new RegExp(`[<>&${String.fromCharCode(0x2028)}${String.fromCharCode(0x2029)}]`, 'g');

export function jsonForScript(value: unknown): string {
  return JSON.stringify(value).replace(
    UNSAFE_IN_SCRIPT,
    (c) => `${BACKSLASH}u${c.charCodeAt(0).toString(16).padStart(4, '0')}`,
  );
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Marker body: the status icon in a status-coloured circle, the same tokens as the badge. */
export function markerHtml(status: EspressoStatus): string {
  return `<span class="map-marker badge-${status}" data-status="${status}">${iconSvg(status, 16, 'marker-icon')}</span>`;
}

/**
 * Popup: one card that is the link to the cafe page in the same language, with the name, the
 * badge and a grey "→", like a list row (founder, 2026-12-11, after the Google and Apple Maps
 * pin cards: no separate "Details" link). Screen readers hear "Details" at the end. Text is escaped.
 */
export function popupHtml(point: MapPoint, lang: Lang, detailsLabel: string): string {
  return (
    `<a class="map-popup" data-cafe-id="${escapeHtml(point.id)}" href="${escapeHtml(point.href)}" hreflang="${lang}">` +
    `<strong class="map-popup-name">${escapeHtml(point.name)}</strong>` +
    `<span class="badge badge-${point.status}" data-status="${point.status}">` +
    `${iconSvg(point.status)}<span class="badge-text">${escapeHtml(STATUS_SHORT[point.status][lang])}</span></span>` +
    `<span class="map-popup-arrow" aria-hidden="true">→</span>` +
    `<span class="sr-only">${escapeHtml(detailsLabel)}</span>` +
    `</a>`
  );
}

/** South-west and north-east corners that contain every point, for the first view. */
export function boundsOf(points: Pick<MapPoint, 'lat' | 'lng'>[]): [[number, number], [number, number]] | null {
  if (points.length === 0) return null;
  const lats = points.map((p) => p.lat);
  const lngs = points.map((p) => p.lng);
  return [
    [Math.min(...lats), Math.min(...lngs)],
    [Math.max(...lats), Math.max(...lngs)],
  ];
}

/**
 * Leaflet map options. The map has its own part of the screen and the page doesn't
 * scroll (plan 13), so it behaves like a maps app: one finger or the mouse pans, the
 * wheel or a pinch zooms. Markers stay keyboard-reachable. With reduced motion, zoom
 * and pan have no animation or inertia.
 */
export function mapOptions(reduceMotion = false) {
  return {
    dragging: true,
    touchZoom: true,
    scrollWheelZoom: true,
    keyboard: true,
    zoomSnap: 0.5,
    zoomAnimation: !reduceMotion,
    fadeAnimation: !reduceMotion,
    markerZoomAnimation: !reduceMotion,
    inertia: !reduceMotion,
  };
}
