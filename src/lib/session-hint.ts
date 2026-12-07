// Whether this browser has a stored Supabase session, from localStorage only (no network, no
// Supabase library), so the header on every page can say "Account" instead of "Sign in"
// without loading Supabase (plan 05, Done when 1). The real check happens on the account pages.

export function hasStoredSession(storage: Pick<Storage, 'length' | 'key'> = localStorage): boolean {
  for (let i = 0; i < storage.length; i++) {
    const k = storage.key(i);
    if (k && /^sb-.+-auth-token$/.test(k)) return true;
  }
  return false;
}
