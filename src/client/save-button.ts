// "Save to My list" on a cafe page (plan 05-accounts, Done when 1 and 3).
// The page works without this: signed-out visitors get a plain sign-in link, and
// Supabase is only loaded when this browser already has a session.

import { hasStoredSession } from '../lib/session-hint.ts';
import { page, t } from './common.ts';

const button = document.querySelector<HTMLButtonElement>('[data-save-cafe]');
const signInLink = document.querySelector<HTMLAnchorElement>('[data-save-sign-in]');
if (button && signInLink) void init(button, signInLink);

async function init(button: HTMLButtonElement, signInLink: HTMLAnchorElement) {
  signInLink.href = page(`account/?next=${encodeURIComponent(location.pathname)}`);
  if (!hasStoredSession()) return; // the sign-in link stays

  const { supabase } = await import('../lib/supabase.ts');
  const db = supabase();
  if (!db) return;
  const { data } = await db.auth.getSession();
  if (!data.session) return;

  const cafeId = button.dataset.saveCafe!;
  const { data: rows } = await db.from('saved_cafes').select('cafe_id').eq('cafe_id', cafeId);
  let saved = (rows ?? []).length > 0;
  const draw = () => {
    button.textContent = saved ? `✓ ${t('saved')}` : t('save');
    button.setAttribute('aria-pressed', String(saved));
  };
  draw();
  signInLink.hidden = true;
  button.hidden = false;

  button.addEventListener('click', async () => {
    button.disabled = true;
    const res = saved
      ? await db.from('saved_cafes').delete().eq('cafe_id', cafeId)
      : await db.from('saved_cafes').insert({ cafe_id: cafeId });
    button.disabled = false;
    if (res.error) return console.error(res.error);
    saved = !saved;
    draw();
  });
}
