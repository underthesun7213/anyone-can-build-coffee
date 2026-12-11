// Done when — Languages, Pages and the 404 (docs/plans/01-skeleton.md §3).
// These read the pages saved by tests/support/global-setup.ts (the Worker against the sample data).

import { describe, expect, it } from 'vitest';
import { fixture, page, statusOf } from './helpers.ts';

const BASE = '';
const cafeIdsIn = (html: string) => [...html.matchAll(/data-cafe-id="([^"]+)"/g)].map((m) => m[1]);
const methodsIn = (html: string) => [...html.matchAll(/data-method="([^"]+)"/g)].map((m) => m[1]);

describe('languages and addresses', () => {
  it('lists the same cafes on /en/ and /ja/, with page text in that language', () => {
    const en = page('en/index.html');
    const ja = page('ja/index.html');
    expect(cafeIdsIn(en).length).toBeGreaterThan(0);
    expect(cafeIdsIn(ja)).toEqual(cafeIdsIn(en));
    expect(en).toContain('<html lang="en"');
    expect(ja).toContain('<html lang="ja"');
    expect(en).toContain('Cafes');
    expect(ja).toContain('カフェ一覧');
    expect(en).toContain('Sample Espresso Bar');
    expect(ja).toContain('サンプル エスプレッソバー');
  });

  it('switches to the same page in the other language', () => {
    const switchTarget = (html: string) => html.match(/href="([^"]+)"[^>]*data-lang-switch=/)?.[1];
    expect(switchTarget(page('en/index.html'))).toBe(`${BASE}/ja/`);
    expect(switchTarget(page('ja/index.html'))).toBe(`${BASE}/en/`);
    expect(switchTarget(page('en/cafe/sample-espresso-bar/index.html'))).toBe(`${BASE}/ja/cafe/sample-espresso-bar/`);
    expect(switchTarget(page('ja/cafe/sample-espresso-bar/index.html'))).toBe(`${BASE}/en/cafe/sample-espresso-bar/`);
  });
});

describe('pages', () => {
  it('shows the espresso status before any other method, on the list and on cafe pages', () => {
    const isEspresso = (m: string) => m.startsWith('espresso_');
    const espressoFirst = (methods: string[]) => {
      const firstOther = methods.findIndex((m) => !isEspresso(m));
      return methods.some(isEspresso) && (firstOther === -1 || methods.slice(firstOther).every((m) => !isEspresso(m)));
    };
    // On the list, check each card separately.
    for (const lang of ['en', 'ja']) {
      const cards = page(`${lang}/index.html`).split('class="cafe-card"').slice(1);
      expect(cards.length).toBeGreaterThan(0);
      for (const card of cards) expect(espressoFirst(methodsIn(card))).toBe(true);
    }
    for (const id of ['sample-espresso-bar', 'sample-drip-house', 'sample-roastery', 'sample-doutor-harajuku']) {
      expect(espressoFirst(methodsIn(page(`en/cafe/${id}/index.html`)))).toBe(true);
    }
  });

  it("shows a chain store's chain methods", () => {
    for (const [store, chain] of [['sample-tullys-shibuya', 'tullys'], ['sample-doutor-harajuku', 'doutor']]) {
      const expected = fixture.methods.filter((m) => m.chain_id === chain).map((m) => String(m.method)).sort();
      const html = page(`en/cafe/${store}/index.html`);
      expect(methodsIn(html).sort()).toEqual(expected);
      expect(html).toContain(`data-chain-id="${chain}"`);
    }
  });
});

describe('not found', () => {
  it('answers 404 for an unknown cafe or language, in both languages with a link to the list', () => {
    expect(statusOf('/en/cafe/no-such-cafe/')).toBe(404);
    expect(statusOf('/xx/')).toBe(404);
    expect(page('en/cafe/no-such-cafe/index.html')).toContain('Page not found');
    const html = page('404.html');
    expect(html).toContain('Page not found');
    expect(html).toContain('ページが見つかりません');
    expect(html).toContain(`href="${BASE}/en/"`);
    expect(html).toContain(`href="${BASE}/ja/"`);
  });
});

describe('old address', () => {
  it('sends GitHub Pages visitors to the same page on the new subdomain (plan 06 Done when 7)', async () => {
    const { readFileSync } = await import('node:fs');
    for (const file of ['index.html', '404.html']) {
      const html = readFileSync(`github-pages-redirect/${file}`, 'utf8');
      expect(html).toContain(String.raw`location.pathname.replace(/^\/anyone-can-build-coffee/, '')`);
      expect(html).toContain("location.replace('https://espresso-japan.juha.dev' + rest");
    }
  });
});

describe('favicon', () => {
  it('links the icon on every page and ships the files', async () => {
    const { existsSync } = await import('node:fs');
    for (const p of ['index.html', 'en/index.html', 'ja/cafe/sample-espresso-bar/index.html']) {
      expect(page(p)).toContain('<link rel="icon" href="/favicon.svg" type="image/svg+xml"');
    }
    for (const f of ['favicon.svg', 'favicon.ico', 'apple-touch-icon.png']) {
      expect(existsSync(`public/${f}`)).toBe(true);
    }
  });
});
