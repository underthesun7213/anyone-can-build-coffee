// Input checks for a cafe submission (docs/plans/05-accounts.md, Done when 5).
// The same rules are CHECK constraints in supabase/migrations/*_accounts.sql; the form
// uses these to say what's missing, and the database rejects anything that skips it.

export const SUBMISSION_KINDS = ['new_cafe', 'correction'] as const;
export type SubmissionKind = (typeof SUBMISSION_KINDS)[number];

// How the sender knows (2026-12-11): at the cafe needs no link; online needs the page they saw.
export const SEEN_VALUES = ['in_person', 'online'] as const;

// The form offers machine / none / not sure (plan 08); semi and auto stay valid for older rows.
export const ESPRESSO_VALUES = ['espresso_machine', 'espresso_semi', 'espresso_auto', 'espresso_none'] as const;

export const LIMITS = { cafeName: 120, location: 200, details: 2000, sourceUrl: 500 } as const;

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export interface SubmissionInput {
  kind: string;
  cafe_id?: string | null;
  cafe_name: string;
  location: string;
  espresso?: string | null;
  details?: string;
  seen: string;
  source_url: string;
}

export type SubmissionField = keyof SubmissionInput;
export type SubmissionError = 'required' | 'too_long' | 'invalid';

/** Only http(s) links with no spaces, like the database check. */
export function isSourceUrl(value: string): boolean {
  if (!/^https?:\/\/\S+$/i.test(value)) return false;
  try {
    const u = new URL(value);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

/** Field → problem. Empty when the submission can be sent. */
export function checkSubmission(input: SubmissionInput): Partial<Record<SubmissionField, SubmissionError>> {
  const errors: Partial<Record<SubmissionField, SubmissionError>> = {};
  const text = (v: string | undefined | null) => (v ?? '').trim();

  if (!(SUBMISSION_KINDS as readonly string[]).includes(input.kind)) errors.kind = 'invalid';

  const cafeId = text(input.cafe_id);
  if (input.kind === 'correction' && !cafeId) errors.cafe_id = 'required';
  else if (cafeId && (!SLUG_RE.test(cafeId) || cafeId.length > 80)) errors.cafe_id = 'invalid';

  const name = text(input.cafe_name);
  if (!name) errors.cafe_name = 'required';
  else if (name.length > LIMITS.cafeName) errors.cafe_name = 'too_long';

  const location = text(input.location);
  if (!location) errors.location = 'required';
  else if (location.length > LIMITS.location) errors.location = 'too_long';

  const espresso = text(input.espresso);
  if (espresso && !(ESPRESSO_VALUES as readonly string[]).includes(espresso)) errors.espresso = 'invalid';

  if ((input.details ?? '').length > LIMITS.details) errors.details = 'too_long';

  if (!(SEEN_VALUES as readonly string[]).includes(input.seen)) errors.seen = input.seen ? 'invalid' : 'required';

  // Seen at the cafe: no link (the founder finds one before publishing).
  const url = input.seen === 'in_person' ? '' : text(input.source_url);
  if (input.seen === 'in_person') {
    // nothing to check
  } else if (!url) errors.source_url = 'required';
  else if (url.length > LIMITS.sourceUrl) errors.source_url = 'too_long';
  else if (!isSourceUrl(url)) errors.source_url = 'invalid';

  return errors;
}

/**
 * The day a submission was sent, in Japan (YYYY-MM-DD). The database stores UTC, so cutting the
 * timestamp showed the day before for anything sent before 9:00 in Japan (found 2026-12-11).
 */
export function sentOn(createdAt: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(createdAt));
}

/** The row to insert: trimmed, with empty optional fields as null. */
export function toSubmissionRow(input: SubmissionInput) {
  const opt = (v: string | undefined | null) => (v ?? '').trim() || null;
  return {
    kind: input.kind as SubmissionKind,
    cafe_id: opt(input.cafe_id),
    cafe_name: input.cafe_name.trim(),
    location: input.location.trim(),
    espresso: opt(input.espresso),
    details: (input.details ?? '').trim(),
    seen: input.seen as (typeof SEEN_VALUES)[number],
    source_url: input.seen === 'in_person' ? '' : input.source_url.trim(),
  };
}
