// Plan 05-accounts: the small pure pieces the account pages rely on.
import { describe, expect, it } from 'vitest';
import { safeNext } from '../../src/lib/redirect.ts';
import { hasStoredSession } from '../../src/lib/session-hint.ts';

const BASE = '/anyone-can-build-coffee/';

describe('sign-in redirect', () => {
  it('only returns to a page on this site', () => {
    expect(safeNext('/anyone-can-build-coffee/en/cafe/sample-roastery/', BASE)).toBe('/anyone-can-build-coffee/en/cafe/sample-roastery/');
    expect(safeNext('/anyone-can-build-coffee/ja/submit/?cafe=sample-roastery', BASE)).toBe('/anyone-can-build-coffee/ja/submit/?cafe=sample-roastery');
    for (const bad of [
      'https://evil.example/',
      '//evil.example/anyone-can-build-coffee/',
      '/elsewhere/',
      '/anyone-can-build-coffee/\\evil',
      '/anyone-can-build-coffee/javascript:alert(1)',
      '',
      null,
    ]) {
      expect(safeNext(bad, BASE), String(bad)).toBeNull();
    }
  });
});

describe('session hint', () => {
  const storage = (keys: string[]) => ({ length: keys.length, key: (i: number) => keys[i] ?? null });
  it('spots a stored Supabase session without a request', () => {
    expect(hasStoredSession(storage(['lang', 'sb-abcd-auth-token']))).toBe(true);
    expect(hasStoredSession(storage(['lang']))).toBe(false);
    expect(hasStoredSession(storage(['sb-abcd-auth-token-code-verifier']))).toBe(false);
  });
});
