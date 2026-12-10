// List page controls (docs/plans/04-ui.md): Near me / By station sort and the card <-> marker
// highlight. (The filter dialog was removed on 2026-12-11.) Decisions live in src/lib/list.ts.
// Talks to the map through two window events:
//   cafe:focus  { id | null }  list -> map: a card is hovered or focused
//   cafe:select { id }         map -> list: a marker was clicked

import { formatDistance, NEARBY_METERS, sortByDistance } from '../lib/list.ts';

const panel = document.querySelector<HTMLElement>('[data-list]');
if (panel) initList(panel);

function initList(panel: HTMLElement) {
  const list = panel.querySelector<HTMLOListElement>('.cafe-list');
  if (!list) return;
  const items = [...list.querySelectorAll<HTMLLIElement>(':scope > li')];
  const cardOf = (li: HTMLLIElement) => li.querySelector<HTMLAnchorElement>('.cafe-card')!;
  const stationOrder = [...items];
  const statusLine = panel.querySelector<HTMLElement>('[data-status-line]')!;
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

  // The list scrolls inside its own box (plan 13); a new order starts at the top.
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
