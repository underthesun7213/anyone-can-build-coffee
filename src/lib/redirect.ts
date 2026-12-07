// Where to go after signing in (plan 05-accounts). Only a path on this site is
// accepted, so a crafted ?next= can't send someone to another site (open redirect).

export function safeNext(raw: string | null | undefined, base: string): string | null {
  if (!raw) return null;
  if (!raw.startsWith(base) || raw.startsWith('//') || raw.includes('\\') || /[\s:]/.test(raw)) return null;
  return raw;
}
