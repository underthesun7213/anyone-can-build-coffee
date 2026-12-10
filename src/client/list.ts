// List page controls (docs/plans/04-ui.md): Near me / By station sort, the filter dialog,
// and the card <-> marker highlight. Decisions live in src/lib/list.ts.
// Talks to the map through two window events:
//   cafe:focus  { id | null }  list -> map: a card is hovered or focused
//   cafe:select { id }         map -> list: a marker was clicked

import {
  formatDistance,
  matchesFilter,
  NEARBY_METERS,
  sortByDistance,
  type EspressoFilter,
} from '../lib/list.ts';
import type { EspressoStatus } from '../lib/icons.ts';

const panel = document.querySelector<HTMLElement>('[data-list]');
if (panel) initList(panel);

function fill(template: string, n: number) {
  return template.replace('{n}', String(n));
}

function initList(panel: HTMLElement) {
  const list = panel.querySelector<HTMLOListElement>('.cafe-list');
  if (!list) return;
  const items = [...list.querySelectorAll<HTMLLIElement>(':scope > li')];
  const cardOf = (li: HTMLLIElement) => li.querySelector<HTMLAnchorElement>('.cafe-card')!;
  const stationOrder = [...items];
  const statusLine = panel.querySelector<HTMLElement>('[data-status-line]')!;
  const countEl = panel.querySelector<HTMLElement>('[data-count]')!;
  const emptyEl = panel.querySelector<HTMLElement>('[data-empty]')!;
  const msg = panel.dataset;

  // Controls that need JS start hidden, so a no-JS visitor never sees dead buttons.
  panel.querySelectorAll<HTMLElement>('[data-needs-js]').forEach((el) => (el.hidden = false));

  // ---- Sort ----
  const sortButtons = [...panel.querySelectorAll<HTMLButtonElement>('[data-sort]')];
  const setPressed = (which: string) =>
    sortButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.sort === which)));

  // The status line is only read out by screen readers until there's news (locating, nearby, off).
  const say = (text: string | undefined, visible: boolean) => {
    statusLine.textContent = text ?? '';
    statusLine.classList.toggle('sr-only', !visible);
  };

  // The list scrolls inside its own box (plan 13); a new order or filter starts at the top.
  const toTop = () => panel.scrollTo({ top: 0 });

  function byStation() {
    setPressed('station');
    list!.append(...stationOrder);
    toTop();
    items.forEach((li) => (cardOf(li).querySelector<HTMLElement>('[data-distance]')!.textContent = ''));
    say(msg.msgStation, false);
  }

  function nearMe() {
    if (!('geolocation' in navigator)) {
      say(msg.msgOff, true);
      return;
    }
    setPressed('near');
    say(msg.msgLocating, true);
    // Location is asked for only here, on tap (04-ui founder decision).
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const here = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        const places = items.map((li) => {
          const c = cardOf(li);
          return { id: c.dataset.cafeId!, lat: Number(c.dataset.lat), lng: Number(c.dataset.lng) };
        });
        const sorted = sortByDistance(places, here);
        const byId = new Map(items.map((li) => [cardOf(li).dataset.cafeId!, li]));
        for (const { id, meters } of sorted) {
          const li = byId.get(id)!;
          cardOf(li).querySelector<HTMLElement>('[data-distance]')!.textContent = formatDistance(meters);
          list!.append(li);
        }
        toTop();
        const anyNear = sorted.some((s) => s.meters <= NEARBY_METERS);
        say(anyNear ? msg.msgNearby : msg.msgNoneNearby, true);
      },
      () => {
        byStation();
        say(msg.msgOff, true);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    );
  }

  sortButtons.forEach((b) =>
    b.addEventListener('click', () => (b.dataset.sort === 'near' ? nearMe() : byStation())),
  );

  // ---- Filter ----
  const dialog = document.querySelector<HTMLDialogElement>('[data-filter-dialog]');
  const openBtn = panel.querySelector<HTMLButtonElement>('[data-open-filter]');
  const filterCount = panel.querySelector<HTMLElement>('[data-filter-count]');
  const applyBtn = dialog?.querySelector<HTMLButtonElement>('[data-apply]');
  const dialogClear = dialog?.querySelector<HTMLButtonElement>('[data-clear-filters]');

  const readForm = () => {
    const espresso = (dialog?.querySelector<HTMLInputElement>('input[name="espresso"]:checked')?.value ??
      'all') as EspressoFilter;
    const methods = [...(dialog?.querySelectorAll<HTMLInputElement>('input[name="method"]:checked') ?? [])].map(
      (i) => i.value,
    );
    return { espresso, methods };
  };
  const matching = (espresso: EspressoFilter, methods: string[]) =>
    items.filter((li) => {
      const c = cardOf(li);
      return matchesFilter(
        { status: c.dataset.status as EspressoStatus, methods: (c.dataset.methods ?? '').split(' ') },
        espresso,
        methods,
      );
    });

  // Live preview of the result count on the dialog's button.
  function preview() {
    const { espresso, methods } = readForm();
    if (applyBtn) applyBtn.textContent = fill(msg.showTemplate ?? '{n}', matching(espresso, methods).length);
    if (dialogClear) dialogClear.hidden = espresso === 'all' && methods.length === 0;
  }

  // What the list shows now, so closing the dialog without applying puts the boxes back.
  let applied: string[] = [];

  function apply() {
    const { espresso, methods } = readForm();
    applied = methods;
    const shown = new Set(matching(espresso, methods));
    items.forEach((li) => (li.hidden = !shown.has(li)));
    countEl.textContent = fill(msg.countTemplate ?? '{n}', shown.size);
    emptyEl.hidden = shown.size > 0;
    toTop();
    const active = (espresso === 'all' ? 0 : 1) + methods.length;
    if (filterCount) {
      filterCount.hidden = active === 0;
      filterCount.textContent = String(active);
    }
    window.dispatchEvent(new CustomEvent('cafe:filter', { detail: { ids: [...shown].map((li) => cardOf(li).dataset.cafeId) } }));
  }

  function clearAll() {
    dialog?.querySelectorAll<HTMLInputElement>('input[name="method"]').forEach((i) => (i.checked = false));
    const all = dialog?.querySelector<HTMLInputElement>('input[name="espresso"][value="all"]');
    if (all) all.checked = true;
    preview();
    apply();
  }

  // Escape, ×, or a click on the backdrop cancel. Browsers differ in what returnValue holds
  // after Escape (found by tests/browser), so a flag records the cancel instead.
  let cancelled = false;
  const restore = () =>
    dialog?.querySelectorAll<HTMLInputElement>('input[name="method"]').forEach((i) => (i.checked = applied.includes(i.value)));

  openBtn?.addEventListener('click', () => {
    cancelled = false;
    preview();
    dialog?.showModal();
  });
  dialog?.addEventListener('cancel', () => (cancelled = true)); // Escape key
  dialog?.addEventListener('change', preview);
  dialog?.addEventListener('close', () => {
    if (cancelled || dialog.returnValue === 'cancel') restore();
    else apply();
    cancelled = false;
    dialog.returnValue = '';
  });
  dialog?.querySelector('[data-close-filter]')?.addEventListener('click', () => dialog.close('cancel'));
  dialog?.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close('cancel'); // click on the backdrop
  });
  document.querySelectorAll<HTMLButtonElement>('[data-clear-filters]').forEach((b) =>
    b.addEventListener('click', () => {
      clearAll();
      if (dialog?.open) dialog.close('cancel');
    }),
  );

  // ---- Card <-> marker highlight ----
  const focusMarker = (id: string | null) => window.dispatchEvent(new CustomEvent('cafe:focus', { detail: { id } }));
  items.forEach((li) => {
    const card = cardOf(li);
    const id = card.dataset.cafeId!;
    card.addEventListener('mouseenter', () => focusMarker(id));
    card.addEventListener('focus', () => focusMarker(id));
    card.addEventListener('mouseleave', () => focusMarker(null));
    card.addEventListener('blur', () => focusMarker(null));
  });

  window.addEventListener('cafe:select', (e) => {
    const id = (e as CustomEvent<{ id: string }>).detail.id;
    let target: HTMLAnchorElement | undefined;
    items.forEach((li) => {
      const card = cardOf(li);
      const on = card.dataset.cafeId === id;
      card.dataset.active = String(on);
      if (on) target = card;
    });
    // Scroll the row into view inside the list box, on every screen size (plan 13).
    if (target) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    }
  });
}
