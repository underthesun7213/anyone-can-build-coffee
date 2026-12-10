// Submission form (plan 05-accounts, Done when 5 and 6). Checks with src/lib/submission.ts,
// then inserts or updates; the database checks again and RLS limits edits to your own
// pending submissions.

import { supabase } from '../lib/supabase.ts';
import { checkSubmission, toSubmissionRow, type SubmissionError, type SubmissionInput } from '../lib/submission.ts';
import { page, readCafeIndex, showState, t } from './common.ts';

const root = document.querySelector<HTMLElement>('[data-submit]');
if (root) void init(root);

const ERROR_TEXT: Record<SubmissionError, () => string> = {
  required: () => t('errRequired'),
  too_long: () => t('errTooLong'),
  invalid: () => t('errInvalid'),
};

async function init(root: HTMLElement) {
  const db = supabase();
  if (!db) return showState(root, 'off');
  const form = root.querySelector<HTMLFormElement>('form')!;
  const errorBox = root.querySelector<HTMLElement>('[data-error]')!;
  const fail = (e: unknown) => {
    console.error(e);
    errorBox.textContent = t('authError');
    errorBox.hidden = false;
  };

  const { data } = await db.auth.getSession();
  if (!data.session) {
    const link = root.querySelector<HTMLAnchorElement>('[data-sign-in-link]');
    if (link) link.href = page(`account/?next=${encodeURIComponent(location.pathname + location.search)}`);
    return showState(root, 'signed-out');
  }

  const field = <T extends HTMLElement = HTMLInputElement>(name: string) => form.elements.namedItem(name) as unknown as T;
  const cafes = new Map(readCafeIndex().map((c) => [c.id, c]));

  const syncKind = () => {
    const kind = (form.querySelector<HTMLInputElement>('input[name="kind"]:checked')?.value ?? 'new_cafe');
    form.querySelectorAll<HTMLElement>('[data-for-kind]').forEach((n) => (n.hidden = n.dataset.forKind !== kind));
  };
  form.querySelectorAll('input[name="kind"]').forEach((r) => r.addEventListener('change', syncKind));
  // "I saw it online" shows the link field; "at the cafe" hides it (2026-12-11).
  const seen = () => form.querySelector<HTMLInputElement>('input[name="seen"]:checked')?.value ?? '';
  const syncSeen = () => form.querySelectorAll<HTMLElement>('[data-for-seen]').forEach((n) => (n.hidden = n.dataset.forSeen !== seen()));
  form.querySelectorAll('input[name="seen"]').forEach((r) => r.addEventListener('change', syncSeen));
  // Choosing the cafe for a correction fills in its name.
  field<HTMLSelectElement>('cafe_id').addEventListener('change', (e) => {
    const c = cafes.get((e.target as HTMLSelectElement).value);
    if (c && !field('cafe_name').value) field('cafe_name').value = c.name;
    if (c && !field('location').value) field('location').value = c.station;
  });

  const params = new URLSearchParams(location.search);
  const editId = Number(params.get('edit')) || null;
  if (editId) {
    const { data: row, error } = await db.from('submissions').select('*').eq('id', editId).eq('status', 'pending').maybeSingle();
    if (error) fail(error);
    if (row) {
      form.querySelector<HTMLInputElement>(`input[name="kind"][value="${row.kind === 'correction' ? 'correction' : 'new_cafe'}"]`)!.checked = true;
      for (const name of ['cafe_id', 'cafe_name', 'location', 'espresso', 'details', 'source_url']) {
        field(name).value = (row as Record<string, string | null>)[name] ?? '';
      }
      const was = form.querySelector<HTMLInputElement>(`input[name="seen"][value="${row.seen === 'in_person' ? 'in_person' : 'online'}"]`);
      if (was) was.checked = true;
      const btn = root.querySelector<HTMLButtonElement>('[data-submit-button]')!;
      btn.textContent = btn.dataset.labelEdit ?? btn.textContent;
    }
  } else if (params.get('cafe') && cafes.has(params.get('cafe')!)) {
    // "Suggest a correction" on a cafe page.
    form.querySelector<HTMLInputElement>('input[name="kind"][value="correction"]')!.checked = true;
    const c = cafes.get(params.get('cafe')!)!;
    field('cafe_id').value = c.id;
    field('cafe_name').value = c.name;
    field('location').value = c.station;
  }
  syncKind();
  syncSeen();
  showState(root, 'form');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorBox.hidden = true;
    const input: SubmissionInput = {
      kind: form.querySelector<HTMLInputElement>('input[name="kind"]:checked')?.value ?? '',
      cafe_id: field('cafe_id').value,
      cafe_name: field('cafe_name').value,
      location: field('location').value,
      espresso: field('espresso').value,
      details: field<HTMLTextAreaElement>('details').value,
      seen: seen(),
      source_url: field('source_url').value,
    };
    if (input.kind === 'new_cafe') input.cafe_id = '';
    const errors = checkSubmission(input);
    form.querySelectorAll<HTMLElement>('[data-error-for]').forEach((p) => {
      const name = p.dataset.errorFor as keyof SubmissionInput;
      const problem = errors[name];
      p.textContent = problem ? (name === 'source_url' && problem === 'invalid' ? t('errUrl') : ERROR_TEXT[problem]()) : '';
      if (name !== 'seen') field(name)?.setAttribute('aria-invalid', String(Boolean(problem)));
    });
    const first = Object.keys(errors)[0];
    if (first === 'seen') return form.querySelector<HTMLInputElement>('input[name="seen"]')!.focus();
    if (first) return field(first)?.focus();

    const row = toSubmissionRow(input);
    const res = editId
      ? await db.from('submissions').update(row).eq('id', editId)
      : await db.from('submissions').insert(row);
    if (res.error) return fail(res.error);
    form.reset();
    syncSeen();
    showState(root, 'sent');
  });
}
