// Done when 1, 2, 3, 8 and 9 (docs/plans/05-accounts.md): what the built pages and the
// repository contain. Reads the pages saved by tests/support/global-setup.ts.
// The database rules themselves are tested in tests/db (local Supabase).

import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { asset, CLIENT, page, SITE, statusOf } from './helpers.ts';

/** Every script a page loads up front: its <script src> files and their static imports. */
function staticScripts(html: string): string[] {
  const seen = new Set<string>();
  const queue = [...html.matchAll(/<script[^>]*src="([^"]+\.js)"/g)].map((m) => m[1]);
  while (queue.length) {
    const src = queue.shift()!;
    if (seen.has(src)) continue;
    seen.add(src);
    const code = asset(src);
    for (const m of code.matchAll(/(?:^|[;\s}])(?:import|export)[^"'()]*?from\s*["']\.\/([^"']+\.js)["']|(?:^|[;\s}])import\s*["']\.\/([^"']+\.js)["']/g)) {
      queue.push(src.replace(/[^/]+$/, m[1] ?? m[2]));
    }
  }
  return [...seen].map(asset);
}

describe('public pages without Supabase', () => {
  it('load no Supabase code up front on the list and cafe pages', () => {
    for (const p of ['en/index.html', 'ja/index.html', 'en/cafe/sample-roastery/index.html', 'ja/cafe/sample-espresso-bar/index.html']) {
      const scripts = staticScripts(page(p));
      expect(scripts.length, p).toBeGreaterThan(0);
      for (const code of scripts) {
        expect(code, p).not.toMatch(/createClient|\/auth\/v1|supabase\.co/);
      }
    }
  });
});

describe('account pages', () => {
  it('exist in both languages, with My list and sign-in in every header and About in every footer', () => {
    for (const lang of ['en', 'ja']) {
      for (const p of ['account', 'my-list', 'submit', 'about']) {
        expect(statusOf(`/${lang}/${p}/`), `${lang}/${p}`).toBe(200);
        expect(existsSync(join(SITE, lang, p, 'index.html'))).toBe(true);
      }
      for (const p of ['index.html', 'cafe/sample-roastery/index.html', 'about/index.html']) {
        const html = page(`${lang}/${p}`);
        expect(html).toContain(`href="/${lang}/my-list/"`);
        expect(html).toMatch(new RegExp(`href="/${lang}/account/"[^>]*data-account-link`));
        expect(html).toContain(`href="/${lang}/about/"`);
      }
    }
  });

  it('offer Google sign-in, saving and corrections where they belong', () => {
    // One page for signing in and signing up (2026-12-11).
    expect(page('en/account/index.html')).toContain('Continue with Google');
    expect(page('en/account/index.html')).toContain('Sign in or create an account');
    expect(page('en/account/index.html')).toContain('no separate sign-up');
    expect(page('ja/account/index.html')).toContain('Googleで続ける');
    expect(page('ja/account/index.html')).toContain('ログイン・新規登録');
    const cafe = page('en/cafe/sample-roastery/index.html');
    expect(cafe).toMatch(/<button[^>]*data-save-cafe="sample-roastery"[^>]*hidden/);
    expect(cafe).toContain('data-save-sign-in');
    expect(cafe).toContain('href="/en/submit/?cafe=sample-roastery"');
    const submit = page('en/submit/index.html');
    expect(submit).toMatch(/name="kind" value="new_cafe"/);
    expect(submit).toMatch(/name="kind" value="correction"/);
    expect(submit).toMatch(/name="source_url"[^>]*required/);
    // How do you know? The link field shows only for "online" (2026-12-11).
    expect(submit).toMatch(/name="seen" value="in_person"/);
    expect(submit).toMatch(/name="seen" value="online"/);
    expect(submit).toMatch(/data-for-seen="online"[^>]*hidden/);
    expect(submit).toContain('What is wrong?');
    expect(submit).toContain('Details (what they brew, anything else)');
  });

  it('explain what is stored, why, how long and how to delete it (APPI)', () => {
    const en = page('en/about/index.html');
    for (const s of ['email address', 'The cafes you save', 'Sydney region', 'until you delete your account', 'Delete my account', 'never sent to us']) {
      expect(en, s).toContain(s);
    }
    const ja = page('ja/about/index.html');
    for (const s of ['メールアドレス', '保存したカフェ', 'シドニーリージョン', 'アカウントを削除するまで', 'アカウントを削除']) {
      expect(ja, s).toContain(s);
    }
  });

  it('has a way back to the list, like the cafe page (2026-12-11)', () => {
    expect(page('en/about/index.html')).toMatch(/<a class="tap back"[^>]*href="\/en\/"[^>]*>← Back to the list<\/a>/);
    expect(page('ja/about/index.html')).toMatch(/<a class="tap back"[^>]*href="\/ja\/"[^>]*>← 一覧に戻る<\/a>/);
  });
});

describe('secrets', () => {
  it('keeps keys out of the repository and the service role key out of the site', () => {
    const tracked = execFileSync('git', ['ls-files'], { encoding: 'utf8' }).split('\n').filter(Boolean);
    expect(tracked.filter((f) => /(^|\/)\.env($|\.)/.test(f) && !f.endsWith('.example'))).toEqual([]);
    const textFiles = tracked.filter((f) => /\.(ts|astro|mjs|js|json|jsonc|yml|yaml|sql|md|toml)$/.test(f) && f !== 'package-lock.json');
    for (const f of textFiles) {
      if (!existsSync(f)) continue;
      const text = readFileSync(f, 'utf8');
      expect(text, f).not.toMatch(/eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\./); // a JWT (anon or service role key)
      expect(text, f).not.toMatch(/sb_(secret|publishable)_[A-Za-z0-9_-]{10,}/);
    }
    const builtJs = readdirSync(join(CLIENT, '_astro')).filter((f) => f.endsWith('.js'));
    for (const f of builtJs) expect(readFileSync(join(CLIENT, '_astro', f), 'utf8'), f).not.toMatch(/service_role|sb_secret_[A-Za-z0-9_-]{10,}/);
    // The browser client reads only the two PUBLIC_ values.
    const client = readFileSync('src/lib/supabase.ts', 'utf8');
    expect(client).toContain('import.meta.env.PUBLIC_SUPABASE_URL');
    expect(client).toContain('import.meta.env.PUBLIC_SUPABASE_ANON_KEY');
    // They are set as build variables in Cloudflare (ADR-0009), never written in the Worker config.
    expect(readFileSync('wrangler.jsonc', 'utf8')).not.toMatch(/SUPABASE|"vars"/);
  });
});
