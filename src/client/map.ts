// Draws the list-page map with Leaflet (docs/plans/03-map.md, ADR-0007).
// Decisions live in src/lib/map.ts; this file only wires them to the DOM.
// Since plan 13 the map has its own part of the screen and the page doesn't scroll, so it
// pans with one finger and zooms with the wheel like a maps app: no gesture hints or toggle.

import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Lang } from '../lib/codes.ts';
import { boundsOf, MARKER_SIZE, mapOptions, markerHtml, popupHtml, TILE_OPTIONS, TILE_URL, type MapPoint } from '../lib/map.ts';

function showFailure(el: HTMLElement) {
  el.dataset.state = 'failed';
}

/** z-index offsets: the hovered or focused cafe on top, the picked one just below it. */
const Z_LIFTED = 1000;
const Z_PICKED = 500;

export function initMap(el: HTMLElement) {
  const dataEl = document.getElementById('map-data');
  if (!dataEl) return showFailure(el);
  const points = JSON.parse(dataEl.textContent ?? '[]') as MapPoint[];
  const lang = (el.dataset.lang ?? 'en') as Lang;
  const detailsLabel = el.dataset.details ?? 'Details';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const map = L.map(el, mapOptions(reduceMotion));
  const tiles = L.tileLayer(TILE_URL, TILE_OPTIONS).addTo(map);
  tiles.on('tileerror', () => showFailure(el));

  const markers = new Map<string, L.Marker>();
  let picked: L.Marker | undefined;
  let lifted: L.Marker | undefined;
  const restZ = (m: L.Marker) => m.setZIndexOffset(m === picked ? Z_PICKED : 0);

  for (const point of points) {
    const icon = L.divIcon({
      html: markerHtml(point.status),
      className: 'map-marker-wrap',
      iconSize: [MARKER_SIZE, MARKER_SIZE],
      iconAnchor: [MARKER_SIZE / 2, MARKER_SIZE / 2],
      popupAnchor: [0, -MARKER_SIZE / 2],
    });
    const marker = L.marker([point.lat, point.lng], { icon, keyboard: true, title: point.name, alt: point.name })
      .bindPopup(popupHtml(point, lang, detailsLabel))
      .addTo(map);
    marker.on('click', () => {
      // The picked pin stays marked until another one is picked.
      const previous = picked;
      picked = marker;
      if (previous && previous !== marker) {
        previous.getElement()?.classList.remove('is-picked');
        restZ(previous);
      }
      marker.getElement()?.classList.add('is-picked');
      if (marker !== lifted) restZ(marker);
      // Marker -> list: highlight the row and scroll it into view (src/client/list.ts).
      window.dispatchEvent(new CustomEvent('cafe:select', { detail: { id: point.id } }));
    });
    markers.set(point.id, marker);
  }

  // List -> marker: lift the hovered or focused cafe's marker.
  window.addEventListener('cafe:focus', (e) => {
    const id = (e as CustomEvent<{ id: string | null }>).detail.id;
    if (lifted) {
      lifted.getElement()?.classList.remove('is-active');
      restZ(lifted);
    }
    lifted = id ? markers.get(id) : undefined;
    lifted?.getElement()?.classList.add('is-active');
    lifted?.setZIndexOffset(Z_LIFTED);
  });
  // Filter: show only the markers of the cafes still in the list.
  window.addEventListener('cafe:filter', (e) => {
    const ids = new Set((e as CustomEvent<{ ids: string[] }>).detail.ids);
    for (const [id, marker] of markers) {
      if (ids.has(id)) marker.addTo(map);
      else marker.remove();
    }
  });

  const bounds = boundsOf(points);
  const fitAll = () => bounds && map.fitBounds(bounds, { padding: [24, 24], maxZoom: 16 });
  fitAll();

  // The map's box changes size with the window, on rotation and when the layout switches at
  // 900 px. Keep the tiles filling it, and keep every cafe in view until the visitor moves the map.
  let touched = false;
  for (const type of ['pointerdown', 'wheel', 'keydown']) el.addEventListener(type, () => (touched = true), { passive: true });
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      map.invalidateSize();
      if (!touched) fitAll();
    }).observe(el);
  }
  el.dataset.state = 'ready';
}

const el = document.querySelector<HTMLElement>('[data-map]');
if (el) {
  try {
    initMap(el);
  } catch {
    showFailure(el);
  }
}
