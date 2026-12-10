// Done when — map (docs/plans/03-map.md §3): the parts decided in src/lib/map.ts.

import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { buildSiteData } from '../../src/lib/load-data.ts';
import { readFixture } from '../support/fake-supabase.ts';
import { ICON_NAME } from '../../src/lib/icons.ts';
import {
  ATTRIBUTION,
  boundsOf,
  jsonForScript,
  MARKER_SIZE,
  PIN_SIZE,
  mapOptions,
  mapPoints,
  markerHtml,
  markerStatus,
  popupHtml,
  TILE_OPTIONS,
  TILE_URL,
} from '../../src/lib/map.ts';

const data = buildSiteData(readFixture() as never);
const listed = data.cafes.filter((c) => c.status === 'active');
const points = mapPoints(listed, 'en', (c) => `/en/cafe/${c.id}/`);

describe('map markers', () => {
  it("draws markers whose colour and icon match the cafe's espresso badge", () => {
    for (const status of ['espresso_machine', 'espresso_none'] as const) {
      const html = markerHtml(status);
      expect(html).toContain(`badge-${status}`); // same status class → same tokens as the badge
      expect(html).toContain(`data-icon="${ICON_NAME[status]}"`); // same icon as the badge
    }
    const css = readFileSync('src/styles/map.css', 'utf8');
    for (const s of ['machine', 'none']) {
      expect(css).toMatch(new RegExp(`\\.map-marker\\.badge-espresso_${s}\\s*\\{[^}]*var\\(--pin-${s}\\)`)); // solid pin fills (04-ui)
    }
    // Plan 08: any machine code (known type or not) is one "machine" marker.
    const status = (id: string) => markerStatus(listed.find((c) => c.id === id)!);
    expect(status('sample-roastery')).toBe('espresso_machine'); // semi + auto
    expect(status('sample-coffee-stand')).toBe('espresso_machine'); // type not known
    expect(status('sample-drip-house')).toBe('espresso_none');
  });

  it('opens a popup card that is itself the link to the cafe page in the same language', () => {
    const p = { ...points[0], name: 'Café <b>"Test"</b>' };
    const en = popupHtml(p, 'en', 'Details');
    expect(en).toContain('Café &lt;b&gt;&quot;Test&quot;&lt;/b&gt;'); // escaped, not injected
    expect(en).toContain(`badge-${p.status}`);
    // The card is the link (2026-12-11): no separate underlined "Details", a grey arrow instead.
    expect(en).toMatch(new RegExp(`^<a class="map-popup"[^>]*href="${p.href}"[^>]*hreflang="en"`));
    expect(en).toContain('class="map-popup-arrow" aria-hidden="true">→');
    expect(en).toContain('<span class="sr-only">Details</span>');
    expect(en).not.toContain('map-popup-link');
    const jaPoint = mapPoints(listed, 'ja', (c) => `/ja/cafe/${c.id}/`)[0];
    const ja = popupHtml(jaPoint, 'ja', '詳しく見る');
    expect(ja).toContain('/ja/cafe/');
    expect(ja).toContain('詳しく見る');
  });

  it('starts with every marker in view', () => {
    const b = boundsOf(points)!;
    for (const p of points) {
      expect(p.lat).toBeGreaterThanOrEqual(b[0][0]);
      expect(p.lat).toBeLessThanOrEqual(b[1][0]);
      expect(p.lng).toBeGreaterThanOrEqual(b[0][1]);
      expect(p.lng).toBeLessThanOrEqual(b[1][1]);
    }
    expect(boundsOf([])).toBeNull();
    const client = readFileSync('src/client/map.ts', 'utf8');
    expect(client).toMatch(/map\.fitBounds\(bounds/);
  });
});

// Added while building (security review): the map points are embedded in a script tag.
describe('embedded map data', () => {
  it('cannot be broken out of by a cafe name containing </script>', () => {
    const seps = String.fromCharCode(0x2028) + String.fromCharCode(0x2029);
    const evil = [{ ...points[0], name: '</script><script>alert(1)</script> & ' + seps }];
    const json = jsonForScript(evil);
    for (const ch of ['<', '>', '&', ...seps]) expect(json.includes(ch)).toBe(false);
    expect(JSON.parse(json)).toEqual(evil);
    const page = readFileSync('src/pages/[lang]/index.astro', 'utf8');
    expect(page).toMatch(/const points = jsonForScript\(/);
  });
});

describe('OSM tile policy', () => {
  it('always shows the OpenStreetMap attribution', () => {
    expect(TILE_URL).toBe('https://tile.openstreetmap.org/{z}/{x}/{y}.png');
    expect(TILE_OPTIONS.attribution).toBe(ATTRIBUTION);
    expect(ATTRIBUTION).toContain('OpenStreetMap');
    expect(ATTRIBUTION).toContain('contributors');
    // Leaflet's attribution control must not be turned off.
    expect(readFileSync('src/client/map.ts', 'utf8')).not.toMatch(/attributionControl\s*:\s*false/);
    expect(mapOptions(false)).not.toHaveProperty('attributionControl', false);
  });

  it('requests only the tiles in view: no prefetching, offline download or tile caching', () => {
    expect(TILE_OPTIONS).not.toHaveProperty('keepBuffer');
    const client = readFileSync('src/client/map.ts', 'utf8');
    expect(client).not.toMatch(/keepBuffer|serviceWorker|caches\.|prefetch|offline/i);
    // No service worker exists yet that could cache tiles.
    expect(() => readFileSync('public/sw.js')).toThrow();
  });
});

describe('phone and accessibility', () => {
  // Plan 13: the map has its own part of the screen and the page doesn't scroll,
  // so it pans with one finger and zooms with the wheel, like a maps app.
  it('pans with one finger or the mouse and zooms with the wheel or a pinch', () => {
    expect(mapOptions()).toMatchObject({ dragging: true, touchZoom: true, scrollWheelZoom: true });
  });

  it('draws small pins with a tap area big enough to hit', () => {
    expect(PIN_SIZE).toBeLessThan(MARKER_SIZE);
    expect(MARKER_SIZE).toBeGreaterThanOrEqual(24); // WCAG 2.5.8 minimum
    expect(readFileSync('src/client/map.ts', 'utf8')).toMatch(/iconSize:\s*\[MARKER_SIZE,\s*MARKER_SIZE\]/);
    const css = readFileSync('src/styles/map.css', 'utf8');
    expect(css).toMatch(new RegExp(`\\.map-marker\\s*\\{[^}]*width:\\s*${PIN_SIZE}px;[^}]*height:\\s*${PIN_SIZE}px;`));
    expect(css).toMatch(/\.leaflet-bar a\s*\{[^}]*width:\s*44px;[^}]*height:\s*44px;/);
  });

  it('keeps the picked pin marked until another is picked', () => {
    const client = readFileSync('src/client/map.ts', 'utf8');
    expect(client).toMatch(/classList\.add\('is-picked'\)/);
    expect(client).toMatch(/classList\.remove\('is-picked'\)/);
    expect(readFileSync('src/styles/map.css', 'utf8')).toMatch(/\.is-picked \.map-marker\s*\{/);
  });

  it('lets keyboard users Tab to a marker and open its popup with Enter', () => {
    expect(mapOptions().keyboard).toBe(true);
    const client = readFileSync('src/client/map.ts', 'utf8');
    // Leaflet markers with keyboard: true get tabindex=0 and open their popup on Enter.
    expect(client).toMatch(/L\.marker\([^)]*keyboard:\s*true/);
    expect(client).toMatch(/\.bindPopup\(/);
  });

  it('has no gesture hints or Move map toggle left over from the scrolling page', () => {
    const client = readFileSync('src/client/map.ts', 'utf8');
    expect(client).not.toMatch(/addEventListener\(\s*'wheel'/);
    expect(client).not.toMatch(/addMoveToggle|map-hint/);
    expect(readFileSync('src/i18n/strings.ts', 'utf8')).not.toMatch(/mapHint|mapMoveToggle/);
  });

  it('turns off zoom and pan animation and inertia when the user prefers reduced motion', () => {
    expect(mapOptions(true)).toMatchObject({
      zoomAnimation: false,
      fadeAnimation: false,
      markerZoomAnimation: false,
      inertia: false,
    });
    expect(mapOptions(false)).toMatchObject({ zoomAnimation: true, inertia: true });
    expect(readFileSync('src/client/map.ts', 'utf8')).toMatch(/prefers-reduced-motion: reduce/);
  });
});
