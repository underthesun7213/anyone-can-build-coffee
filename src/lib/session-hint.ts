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

/**
 * Sets the header link to "Account" or "Sign in". The header reads localStorage when the page
 * loads, but on the way back from Google the session is stored a moment later (the account
 * page swaps the ?code for it), so the account page calls this once it knows. Found live,
 * 2026-12-11: the founder came back signed in and the header still said "Sign in".
 */
export function showSignedIn(signedIn: boolean, doc: Pick<Document, 'querySelector'> = document): void {
  const link = doc.querySelector<HTMLAnchorElement>('[data-account-link]');
  const label = signedIn ? link?.dataset.labelIn : link?.dataset.labelOut;
  if (link && label) link.textContent = label;
}
