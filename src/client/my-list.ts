// My list page (plan 05-accounts, Done when 3). RLS returns only this person's rows.

import { supabase } from '../lib/supabase.ts';
import { el, page, readCafeIndex, showState, t } from './common.ts';

const root = document.querySelector<HTMLElement>('[data-my-list]');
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

  const { data: auth } = await db.auth.getSession();
  if (!auth.session) {
    const link = root.querySelector<HTMLAnchorElement>('[data-sign-in-link]');
    if (link) link.href = page(`account/?next=${encodeURIComponent(location.pathname)}`);
    return showState(root, 'signed-out');
  }

  const { data, error } = await db.from('saved_cafes').select('cafe_id, created_at').order('created_at', { ascending: false });
  if (error) return fail(error);
  const cafes = new Map(readCafeIndex().map((c) => [c.id, c]));
  // A saved id that's no longer listed is skipped (the cafe closed or was removed).
  const rows = (data ?? []).map((r) => cafes.get(r.cafe_id)).filter((c) => c !== undefined);
  if (rows.length === 0) return showState(root, 'empty');

  const list = root.querySelector<HTMLOListElement>('[data-saved]')!;
  list.replaceChildren(
    ...rows.map((c) => {
      const remove = el('button', { className: 'button tap', text: t('unsave'), attrs: { type: 'button', 'aria-label': `${t('unsave')}: ${c.name}` } });
      const li = el('li', {}, [
        el('a', { className: 'saved-link', attrs: { href: c.href } }, [
          el('span', { className: 'saved-name', text: c.name }),
          el('span', { className: 'saved-meta', text: `${c.statusText} · ${c.station}` }),
        ]),
        remove,
      ]);
      remove.addEventListener('click', async () => {
        const res = await db.from('saved_cafes').delete().eq('cafe_id', c.id);
        if (res.error) return fail(res.error);
        li.remove();
        if (!list.children.length) showState(root, 'empty');
      });
      return li;
    }),
  );
  showState(root, 'list');
}
