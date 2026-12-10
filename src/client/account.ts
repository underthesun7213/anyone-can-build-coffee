// Account page (plan 05-accounts, Done when 2, 6, 7). RLS decides what each query returns;
// this script only draws it. Text from the database is set with textContent, never as HTML.

import { supabase } from '../lib/supabase.ts';
import { showSignedIn } from '../lib/session-hint.ts';
import { el, page, safeNext, showState, t } from './common.ts';
import { sentOn } from '../lib/submission.ts';
import type { StringKey } from '../i18n/strings.ts';

interface Submission {
  id: number;
  user_id: string;
  kind: 'new_cafe' | 'correction';
  cafe_id: string | null;
  cafe_name: string;
  location: string;
  espresso: string | null;
  details: string;
  seen?: 'in_person' | 'online';
  source_url: string;
  status: 'pending' | 'accepted' | 'rejected';
  review_note: string | null;
  created_at: string;
}

const STATUS_TEXT: Record<Submission['status'], StringKey> = {
  pending: 'statusPending',
  accepted: 'statusAccepted',
  rejected: 'statusRejected',
};

// Read before Supabase swaps the code for a session: this load is the way back from Google.
const backFromGoogle = new URLSearchParams(location.search).has('code');

const root = document.querySelector<HTMLElement>('[data-account]');
if (root) void init(root);

async function init(root: HTMLElement) {
  const db = supabase();
  if (!db) return showState(root, 'off');
  const errorBox = root.querySelector<HTMLElement>('[data-error]')!;
  const fail = (e: unknown) => {
    console.error(e);
    errorBox.textContent = t('authError');
    errorBox.hidden = false;
  };

  const next = safeNext(new URLSearchParams(location.search).get('next'));

  root.querySelector('[data-sign-in]')?.addEventListener('click', async () => {
    const redirectTo = new URL(page(`account/${next ? `?next=${encodeURIComponent(next)}` : ''}`), location.origin).href;
    // Always show Google's account chooser, so someone with several Google accounts picks one
    // instead of being signed in with the last one (founder, 2026-12-11).
    const { error } = await db.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo, queryParams: { prompt: 'select_account' } },
    });
    if (error) fail(error);
  });

  root.querySelector('[data-sign-out]')?.addEventListener('click', async () => {
    await db.auth.signOut();
    location.reload();
  });

  // Deleting takes two steps: open the panel, then type the account's email to switch on the button.
  const openDelete = root.querySelector<HTMLButtonElement>('[data-delete-account]')!;
  const panel = root.querySelector<HTMLElement>('[data-delete-panel]')!;
  const typed = root.querySelector<HTMLInputElement>('[data-delete-input]')!;
  const confirmDelete = root.querySelector<HTMLButtonElement>('[data-delete-confirm]')!;
  let email = '';
  const setOpen = (open: boolean) => {
    panel.hidden = !open;
    openDelete.setAttribute('aria-expanded', String(open));
    typed.value = '';
    confirmDelete.disabled = true;
    (open ? typed : openDelete).focus();
  };
  openDelete.addEventListener('click', () => setOpen(true));
  root.querySelector('[data-delete-keep]')?.addEventListener('click', () => setOpen(false));
  typed.addEventListener('input', () => {
    confirmDelete.disabled = !email || typed.value.trim().toLowerCase() !== email.toLowerCase();
  });
  confirmDelete.addEventListener('click', async () => {
    if (confirmDelete.disabled) return;
    confirmDelete.disabled = true;
    const { error } = await db.rpc('delete_my_account');
    if (error) {
      confirmDelete.disabled = false;
      return fail(error);
    }
    await db.auth.signOut({ scope: 'local' });
    showSignedIn(false);
    showState(root, 'deleted');
  });

  const { data, error } = await db.auth.getSession();
  if (error) fail(error);
  const user = data.session?.user;
  showSignedIn(!!user);
  if (!user) {
    root.querySelector<HTMLElement>('[data-next-note]')!.hidden = !next;
    return showState(root, 'signed-out');
  }
  if (next) return location.replace(next); // came here to sign in on the way to another page
  // Signed in from the account page itself: go to the cafes rather than stay on this page.
  if (backFromGoogle) return location.replace(page(''));

  root.querySelector('[data-who]')!.textContent = t('signedInAs', { email: user.email ?? '' });
  email = user.email ?? '';
  root.querySelector('[data-delete-email]')!.textContent = email;
  showState(root, 'signed-in');
  await Promise.all([drawMine(root, user.id, fail), drawReview(root, fail)]);
}

function submissionItem(s: Submission): HTMLLIElement {
  const kind = s.kind === 'correction' ? t('kindCorrection') : t('kindNew');
  return el('li', { attrs: { 'data-submission-id': String(s.id) } }, [
    el('div', { className: 'sub-head' }, [
      el('span', { className: 'sub-name', text: s.cafe_name }),
      el('span', { className: 'sub-status', text: t(STATUS_TEXT[s.status]) }),
    ]),
    el('span', { className: 'sub-meta', text: `${kind} · ${s.location} · ${sentOn(s.created_at)}` }),
    s.details ? el('span', { className: 'sub-meta', text: s.details }) : null,
    s.source_url
      ? el('a', { className: 'sub-meta', text: s.source_url, attrs: { href: s.source_url, rel: 'noopener noreferrer nofollow', target: '_blank' } })
      : el('span', { className: 'sub-meta', text: t('seenAtCafe') }),
    s.review_note ? el('span', { className: 'sub-note', text: `${t('reviewNote')}: ${s.review_note}` }) : null,
  ]);
}

async function drawMine(root: HTMLElement, userId: string, fail: (e: unknown) => void) {
  const db = supabase()!;
  const list = root.querySelector<HTMLUListElement>('[data-my-submissions]')!;
  const { data, error } = await db.from('submissions').select('*').eq('user_id', userId).order('created_at', { ascending: false });
  if (error) return fail(error);
  const rows = (data ?? []) as Submission[];
  root.querySelector<HTMLElement>('[data-no-submissions]')!.hidden = rows.length > 0;
  list.replaceChildren(
    ...rows.map((s) => {
      const li = submissionItem(s);
      if (s.status === 'pending') {
        const del = el('button', { className: 'button tap', text: t('delete'), attrs: { type: 'button' } });
        del.addEventListener('click', async () => {
          if (!confirm(t('confirmDelete'))) return;
          const res = await db.from('submissions').delete().eq('id', s.id);
          if (res.error) return fail(res.error);
          li.remove();
        });
        li.append(
          el('div', { className: 'sub-actions' }, [
            el('a', { className: 'button tap', text: t('edit'), attrs: { href: page(`submit/?edit=${s.id}`) } }),
            del,
          ]),
        );
      }
      return li;
    }),
  );
}

async function drawReview(root: HTMLElement, fail: (e: unknown) => void) {
  const db = supabase()!;
  const { data: isAdmin } = await db.rpc('is_admin');
  if (!isAdmin) return;
  root.querySelector<HTMLElement>('[data-admin]')!.hidden = false;
  const list = root.querySelector<HTMLUListElement>('[data-review]')!;
  const { data, error } = await db.from('submissions').select('*').eq('status', 'pending').order('created_at');
  if (error) return fail(error);
  const rows = (data ?? []) as Submission[];
  root.querySelector<HTMLElement>('[data-no-pending]')!.hidden = rows.length > 0;
  list.replaceChildren(
    ...rows.map((s) => {
      const li = submissionItem(s);
      if (s.cafe_id) li.append(el('span', { className: 'sub-meta', text: `cafe_id: ${s.cafe_id}` }));
      const note = el('textarea', { attrs: { 'aria-label': t('reviewNote'), maxlength: '500' } });
      const decide = (status: 'accepted' | 'rejected') => async () => {
        const res = await db.from('submissions').update({ status, review_note: note.value.trim() || null }).eq('id', s.id);
        if (res.error) return fail(res.error);
        li.remove();
      };
      const accept = el('button', { className: 'button button-primary tap', text: t('accept'), attrs: { type: 'button' } });
      const reject = el('button', { className: 'button tap', text: t('reject'), attrs: { type: 'button' } });
      accept.addEventListener('click', decide('accepted'));
      reject.addEventListener('click', decide('rejected'));
      li.append(note, el('div', { className: 'sub-actions' }, [accept, reject]));
      return li;
    }),
  );
}
