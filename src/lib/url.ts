// Only http(s) links may reach an href (blocks javascript:, data: and the like).
// The database refuses other links too (ADR-0009); this is the second check at render.
export function isWebUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}
