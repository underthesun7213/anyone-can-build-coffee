// Done when — UI (docs/plans/04-ui.md §4): what the built pages and their styles contain.
// Reads the pages saved by tests/support/global-setup.ts. The look in a real browser
// (first screen, split view, highlight) is checked in the preview as well.

import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { page } from './helpers.ts';

const src = (p: string) => readFileSync(join(process.cwd(), p), 'utf8');
const listPage = src('src/pages/[lang]/index.astro');

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return sourceFiles(p);
    return /\.(astro|css)$/.test(e.name) ? [p] : [];
  });
}

describe('list page', () => {
  it('has a sticky control bar with sort and count above the list, and no filter (removed 2026-12-11)', () => {
    for (const lang of ['en', 'ja']) {
      const html = page(`${lang}/index.html`);
      const bar = html.indexOf('data-control-bar');
      expect(bar).toBeGreaterThan(-1);
      expect(bar).toBeLessThan(html.indexOf('class="cafe-list"'));
      expect(html).toMatch(/data-sort="near"/);
      expect(html).toMatch(/data-sort="station"[^>]*aria-pressed="true"/);
      expect(html).not.toContain('data-open-filter');
      expect(html).not.toContain('<dialog');
      expect(html).toContain('role="status"');
    }
    expect(listPage).toMatch(/\.control-bar\s*\{[^}]*position:\s*sticky;/);
  });

  it('is one screen: map on top on a phone, list panel left and map right from 900 px (plan 13)', () => {
    for (const lang of ['en', 'ja']) {
      const html = page(`${lang}/index.html`);
      expect(html).toMatch(/<main class="main-app"/);
      expect(html).not.toContain('class="site-footer"');
      expect(html).toContain('class="panel-footer"');
    }
    expect(page('en/index.html')).toMatch(/<h1[^>]*class="panel-title"[^>]*>\s*\d+ cafes with an espresso machine/);
    expect(page('ja/index.html')).toMatch(/<h1[^>]*class="panel-title"[^>]*>\s*エスプレッソマシンのあるカフェ \d+件/);
    const base = src('src/layouts/Base.astro');
    expect(base).toMatch(/\.main-app\s*\{[^}]*position:\s*fixed;[^}]*overflow:\s*hidden;/);
    expect(listPage).toMatch(/\.map-col\s*\{[^}]*order:\s*1;/);
    expect(listPage).toMatch(/\.list-panel\s*\{[^}]*order:\s*2;[^}]*overflow-y:\s*auto;/);
    const desktop = listPage.slice(listPage.indexOf('@media (min-width: 900px)'));
    expect(desktop).toMatch(/\.map-col\s*\{[^}]*order:\s*2;/);
    expect(desktop).toMatch(/\.list-panel\s*\{[^}]*order:\s*1;/);
    // Other pages keep the normal footer.
    expect(page('en/about/index.html')).toContain('class="site-footer"');
  });

  it('links list rows and map markers both ways', () => {
    const list = src('src/client/list.ts');
    const map = src('src/client/map.ts');
    expect(list).toMatch(/dispatchEvent\(new CustomEvent\('cafe:focus'/);
    expect(map).toMatch(/addEventListener\('cafe:focus'/);
    expect(map).toMatch(/dispatchEvent\(new CustomEvent\('cafe:select'/);
    expect(list).toMatch(/addEventListener\('cafe:select'/);
    expect(list).toContain('scrollIntoView');
    for (const card of page('en/index.html').split('class="cafe-card"').slice(1)) {
      expect(card).toMatch(/^[^>]*data-lat="[\d.]+"[^>]*data-lng="[\d.]+"/);
    }
  });

  it('gives /ja/ the same layout as /en/', () => {
    const count = (html: string, s: string) => html.split(s).length - 1;
    const en = page('en/index.html');
    const ja = page('ja/index.html');
    for (const part of ['class="cafe-card"', 'data-control-bar', 'data-sort=', 'data-map']) {
      expect(count(ja, part), part).toBe(count(en, part));
      expect(count(ja, part), part).toBeGreaterThan(0);
    }
  });
});

describe('cafe page', () => {
  it('shows where the other methods came from and when (2026-12-11)', () => {
    const en = page('en/cafe/sample-espresso-bar/index.html');
    const list = en.match(/<ul class="method-sources"[^>]*>([\s\S]*?)<\/ul>/)?.[1] ?? '';
    // One source for all of them: one line, linked, with no method names in front.
    expect(list.match(/<li/g)).toHaveLength(1);
    expect(list).toMatch(/<a href="https:\/\/example\.com\/"[^>]*>[^<]*checked 27 Nov 2026<\/a>/);
    expect(list).not.toContain('method-sources-for');
    expect(page('ja/cafe/sample-espresso-bar/index.html')).toMatch(/class="method-sources"[\s\S]*?2026年11月27日確認/);
  });

  it('heads the other methods "Also brews" when the cafe has a machine, "How they brew" when not', () => {
    const heading = (html: string) => html.match(/data-section="other"[^>]*>\s*<h2[^>]*>([^<]*)</)?.[1];
    expect(heading(page('en/cafe/sample-espresso-bar/index.html'))).toBe('Also brews');
    expect(heading(page('ja/cafe/sample-espresso-bar/index.html'))).toBe('その他の淹れ方');
    expect(heading(page('en/cafe/sample-drip-house/index.html'))).toBe('How they brew');
  });

  it('leads with the espresso status, its source and the checked date', () => {
    const en = page('en/cafe/sample-espresso-bar/index.html');
    const hero = en.indexOf('class="status-hero');
    expect(hero).toBeGreaterThan(-1);
    expect(hero).toBeLessThan(en.indexOf('data-section="other"'));
    expect(hero).toBeLessThan(en.indexOf('class="facts"'));
    expect(en).toContain('Official website · checked 27 Nov 2026');
    expect(page('ja/cafe/sample-espresso-bar/index.html')).toContain('公式サイト・2026年11月27日確認');
    expect(en).toMatch(/class="[^"]*button-primary[^"]*directions/);
  });
});

describe('sizes', () => {
  it('uses no text under 14 px and 44 px tap targets for the controls', () => {
    for (const file of sourceFiles('src')) {
      for (const m of src(file).matchAll(/font-size:\s*([\d.]+)(px|rem)/g)) {
        const px = Number(m[1]) * (m[2] === 'rem' ? 16 : 1);
        const line = src(file).slice(0, m.index).split('\n').length;
        const isAttribution = /leaflet-control-attribution/.test(src(file).split('\n')[line - 1]);
        if (!isAttribution) expect(px, `${file}:${line}`).toBeGreaterThanOrEqual(14);
      }
    }
    expect(src('src/styles/tokens.css')).toMatch(/--text-sm:\s*0\.875rem;/);
    for (const sel of ['\\.sort-switch button']) {
      expect(listPage, sel).toMatch(new RegExp(`${sel}\\s*\\{[^}]*min-height:\\s*var\\(--tap\\)`));
    }
    expect(src('src/styles/tokens.css')).toMatch(/--tap:\s*44px;/);
  });

  // Neutral like a maps app (2026-12-11; replaced the v0 cream and clay-red): white and grey,
  // with the espresso green of the badge as the only accent.
  it('uses a neutral palette with the espresso green as the one accent', () => {
    const tokens = src('src/styles/tokens.css');
    const light = tokens.slice(0, tokens.indexOf(":root[data-theme='dark']"));
    const neutral = { bg: '#ffffff', text: '#1f2124', 'text-muted': '#5f6368', border: '#dadce0', accent: '#286149', 'status-machine-bg': '#286149' };
    for (const [token, hex] of Object.entries(neutral)) expect(light, token).toMatch(new RegExp(`--${token}:\\s*${hex};`));
    expect(tokens).not.toMatch(/#f5f3ed|#b34b32/);
  });
});
