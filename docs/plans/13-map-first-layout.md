# Plan: Map-first layout, like a maps app

Status: built 2026-12-11 (v2, after the [functional review](reviews/13-functional-review.md)); founder chose the recommended options (build tonight, 900 px, 45% map, drop the headline) · Founder direction (2026-12-11): "pc view 및 mobile view를 UI 및 레이아웃을 google map을 참고해서 변경하면 어때. 지금 UI는 사용자에게 친화적이지도 않고 불쾌" · Changes the list page from [plan 04](04-ui.md) and the map from [plan 03](03-map.md)

*No real person's name or data in a plan or a prompt.*

We take the **layout and behaviour** of a maps app: a side panel on a computer, map and list on one screen on a phone, and pins linked to the list. We don't copy Google's colours, icons, pin shape or logo.

## 1. The idea

- **The problem:** on the list page today (checked live, 2026-12-11):
  - A large headline fills the first screen; the map starts below it.
  - The 40 pins are 44 px circles, so they pile on top of each other and you can't tell one cafe from another.
  - The map and the list are two separate blocks. On a phone you scroll past the map to reach the list, and a pin and its row are never on screen together.
  - On a phone, one finger scrolls the page, not the map; you need two fingers or the "Move map" button. On a computer you need Ctrl + wheel to zoom.
- **What it costs:** the site's point is browsing: seeing the whole area at a glance (founder, 12-10: "내 앱의 차별성은 브라우징임"). The current page makes browsing the hardest thing to do.
- **The change:** the list page becomes one screen that doesn't scroll as a page. The map and the list each have their own area; the list scrolls inside its own box. Pins get smaller, and a picked pin stays marked.
- **What gets better:** you open the page and see the whole area on the map with the list beside it (computer) or below it (phone). The map moves with one finger and zooms with the wheel, like any maps app.
- **Checked with a real person:** the founder only.

## 2. How it behaves

### Computer (width ≥ 900 px)

```
┌──────────────── header (as now) ───────────────────┐
├───────────────┬────────────────────────────────────┤
│ 40 cafes with │                                    │
│ an espresso   │                                    │
│ machine       │             map                    │
│ [Near me][By station] [Filter]                     │
│───────────────│        (fills the space,           │
│ card          │         wheel zooms,               │
│ card  ↕ own   │         drag pans)                 │
│ card  scroll  │                                    │
│ footer        │                                    │
└───────────────┴────────────────────────────────────┘
```

### Phone (width < 900 px)

```
┌─────── header ───────┐
│        map           │  about 45% of the screen, one finger pans
├──────────────────────┤
│ 40 cafes  [Near me][Filter]
│ card                 │  list scrolls in its own box
│ card                 │
│ footer               │
└──────────────────────┘
```

A draggable bottom sheet (peek, half, full) was in v1. The review found it covers the map and its required attribution, traps the list scroll at half height, and needs testing on a real iPhone. It moves to a later plan.

### Both

- **The shell:** `position: fixed` under the header, filling the rest of the screen. The page itself doesn't scroll. Pull-to-refresh is turned off inside it (`overscroll-behavior: contain`).
- **The map:** one finger or the mouse pans; the wheel or a pinch zooms. The Move map toggle, the two-finger hint, the Ctrl + wheel hint and the custom wheel handler are removed, so a zoom never happens twice.
- **Pins:** the visible pin shrinks from 44 px to 28 px. The tap area is 36 px, so it's still easy to hit but takes fewer taps meant for a neighbour where pins pile up.
- **Picking a pin** (new `is-picked` state, separate from the hover lift): the pin grows and stays on top until another pin is picked. Its row is highlighted and scrolled into view inside the list box, on every screen size. The small popup with the name and "Details" stays.
- **Hovering or focusing a row** lifts its pin, as now. Tapping a row still opens the cafe page (the whole row is one link).
- **Near me and the filter** scroll the list box back to the top.
- **The footer** (last updated, about links) moves to the end of the list box.

### Header text

- The large headline ("Find your real espresso.") leaves the list page. Its place at the top of the list takes one line, from the data: "40 cafes with an espresso machine · Shibuya, Omotesando, Harajuku".
- That line is the page's `<h1>`.

### Keyboard and screen readers (a change, on purpose)

- The list now comes before the map in the page source. Today a keyboard user tabs through about 43 map stops (40 pins plus zoom buttons) before the first cafe. After this change the cafes come first.
- On screen, the phone still draws the map on top (CSS `order`).
- Tap targets stay 44 px except pins (36 px). Focus rings as now.

### Without JavaScript

- The shell is pure CSS, so it doesn't need JS and doesn't jump when the page loads. Without JS the map area shows the existing "map couldn't load" note, and the list scrolls as normal.

## 3. Files it touches

| File | Function or section | Add or change |
|---|---|---|
| `src/pages/[lang]/index.astro` | markup and `<style>` | Drop the hero; h1 count line; list before map in source; shell layout at < 900 and ≥ 900 px; footer in the list box |
| `src/layouts/Base.astro` | new `app` prop | Header only; no page footer; `main` gets the shell class |
| `src/styles/map.css` | `.map`, `.map-marker` | Map fills its box (no 50svh / 480 px cap); 28 px pin; `is-picked`; remove the hint and toggle styles |
| `src/lib/map.ts` | `mapOptions`, `MARKER_SIZE`, `touchShowsHint`, `wheelAction` | Dragging and wheel zoom on; pin and tap sizes; remove the hint helpers |
| `src/client/map.ts` | `initMap` | Remove the wheel listener, touch hint and toggle; `ResizeObserver` → `invalidateSize`; `is-picked` on click |
| `src/lib/list.ts`, `src/client/list.ts` | `SPLIT_MIN_WIDTH`, `cafe:select`, sort and filter | Scroll the picked row into view inside the list box at every width; reset scroll after Near me and filter |
| `src/i18n/strings.ts` | | Count line; drop the now-unused hint and toggle strings |
| `tests/site/map.test.ts`, `tests/site/ui.test.ts`, `tests/unit/map.test.ts` | | Rewrite about 10 assertions that pin the old behaviour (map before list, 1100 px, 50svh, 44 px marker, touch dragging off, hint, toggle, wheel zoom off); add checks for the shell, the h1 line and `is-picked` |
| `docs/research/design-references/map-gestures.md` | | Note that the gesture rules change, and why |

## 4. Done when

*You write this section yourself.* Suggestions you can keep, change or drop:

- When the list page opens on a computer, the map and the list are both fully on screen with no page scroll, and the wheel zooms the map.
- When it opens on a phone, the map is on top, the first cafes are visible below it, and one finger moves the map.
- When I tap a pin, its cafe row is highlighted and on screen, and the pin stays marked.
- With JavaScript off, the full list is still readable.
- Test count before: 53. Test count when done: ___.

## 5. Not in this plan

- The draggable bottom sheet (later, after trying it on a real iPhone).
- New colours, fonts or the site name ([plan 12](12-design-refresh.md)).
- Pin clustering, a search box.
- The cafe page, My list, the sign-in page.
- Map tiles (still OpenStreetMap through Leaflet). Tile-error handling stays as now.

## 6. Decisions for me

1. **Build it before the 15:00 talk?**
   - (a) Yes: build tonight and check it live by mid-morning. If it isn't solid by then, don't merge; present the current page.
   - (b) No: after the talk.
   - *Recommendation: (a), with the mid-morning cut-off.*
2. **Where does the switch from phone to computer layout happen?** (a) 900 px, so tablets in landscape get the side panel; (b) 1100 px, as now. *Recommendation: (a).*
3. **Map share on a phone:** (a) about 45%; (b) about 55% (more map, fewer rows). *Recommendation: (a).*
4. **The headline "Find your real espresso."** (a) Drop it from the list page; (b) keep it small above the count. *Recommendation: (a).*

### Review objections (functional review, 2026-12-11)

Claude's proposal; the founder confirms or changes each.

| Objection | Proposal | Why |
|---|---|---|
| Sheet covers the map and the attribution | Accept: sheet cut | Fixing it properly needs device testing we don't have time for |
| Sheet scroll dead end at half height | Accept: sheet cut | Same |
| Row→pin on tap isn't possible (rows are links) | Accept | Keep hover and focus; tap opens the cafe, as now |
| Picked pin needs its own state | Accept | `is-picked`, separate from the hover lift |
| About 10 existing tests not listed | Accept | Listed in §3 |
| Keyboard order does change | Accept | Said in §2; it's an improvement |
| No-JS gate would make the page jump | Accept | Shell is CSS only, no JS gate |
| Remove the whole wheel listener | Accept | Avoids double zoom |
| Use fixed positioning, stop pull-to-refresh | Accept | In §2 |
| Remove the 480 px map cap | Accept | In §3 |
| ResizeObserver for invalidateSize | Accept | In §3 |
| Reset list scroll after Near me and filter | Accept | In §2 |
| 44 px tap ring steals taps between close pins | Accept, partly | 36 px tap area: smaller than 44, still above the 24 px WCAG minimum |
| `aria-expanded` on a 3-height handle | Not needed | No handle now |
| One tile error marks the whole map failed | Defer | Real risk on venue wifi, but separate from layout; screenshot backup covers the talk |
