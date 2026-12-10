# Functional review (front-end + QA + accessibility) — Plan 13: Map-first layout

Lens: will it build, behave and pass tests as written, on real phones and with keyboard and screen reader, by mid-morning tomorrow.

## Verdict
The desktop half can ship tonight. The phone bottom sheet, as specced, has 3 behaviours that contradict each other or can't be built, it hides the map under the sheet, and it breaks about 10 existing tests the plan doesn't list. Cut the draggable sheet for the talk.

## Top 3 killer objections

**1. The phone sheet covers the map, and the plan never says what is underneath it (must fix)**
"the map fills the screen under the header. The list is a sheet at the bottom" + "The sheet starts at **half**". If the map box is the full screen and the sheet sits on top:
- `fitBounds` (`src/client/map.ts:150`) fits the 40 pins into the whole box, so about half the pins start hidden under the sheet. On first visit the founder's goal ("seeing the whole area at a glance") fails.
- "Picking a pin moves the sheet to half": a pin tapped in the lower half of the screen at peek is covered once the sheet rises, and so is its popup. Leaflet's popup `autoPan` keeps the popup inside the *container*, and the container includes the covered area.
- Leaflet's attribution control is bottom-right with `z-index: 1000` (`.leaflet-bottom`). The sheet will cover it at every height, or the attribution will be drawn on top of the sheet. Either way the OSM attribution required by ADR-0007 (guarded by `tests/unit/map.test.ts:88-95`) is hidden on phones.
Fix: pass `fitBounds(..., { paddingBottomRight: [0, sheetPx] })` and `autoPanPaddingBottomRight` for each snap height, and move attribution to `topright` (free now that the toggle is gone). Or size the map box to the screen minus the sheet and use a `ResizeObserver` → `invalidateSize`. The plan has to pick one.

**2. The sheet's scroll rule makes a dead end; the "row → pin" link can't be built (must fix)**
- "The list scrolls inside the sheet only at full." At half, about 3 cards show. Swiping the list does nothing: the page doesn't scroll, the sheet only drags by its handle ("Drag the handle"), and the list is locked. Most users will swipe the cards, not find the handle, and conclude there are 3 cafes. Tabbing or VoiceOver-swiping to card 10 at half also scrolls an `overflow: hidden` box by code, which the user then can't scroll back by touch.
- §1 "picking a row does the same for its pin" and Done-when "When I tap a cafe row's area … its pin is highlighted": each card is a single `<a>` (`src/components/CafeCard.astro:2,25`). Tapping it goes to the cafe page. Hover and focus already lift the pin (`src/client/list.ts:170-177`), and that's all that's possible without redesigning the card. On a phone, row → pin doesn't exist at all. Rewrite the line as "hover or keyboard focus on a row lifts its pin (desktop)", or plan a separate tap target.
- "picked pin is larger and drawn on top": nothing in the code keeps a picked state. The only lift is `cafe:focus`, and it clears on `mouseleave`/`blur` (`src/client/map.ts:101-109`, `list.ts:175-176`). This needs a separate `is-picked` class set on `cafe:select`, and it isn't in the file table.

**3. The test plan misses most of what breaks (must fix for a tonight build)**
§3 lists only "Update the `50svh` check". The plan as written also fails:
- `tests/site/map.test.ts:55`: asserts the map comes **before** `cafe-list` in the HTML. The accessibility section wants the list first.
- `tests/site/ui.test.ts:37-42`: the 1100 px split, `.map-col { order: 2; position: sticky }`, `SPLIT_MIN_WIDTH = 1100`. Decision 2 picks 900.
- `tests/unit/map.test.ts:107-109` (`dragging: false` on touch), `112-116` (`.map-marker` width 44px, `MARKER_SIZE >= 44` is still OK if it stays the tap size), `134-142` (touch hint), `144-153` (toggle), `155-163` (`scrollWheelZoom: false`, Ctrl-wheel). That is 5 unit tests. `tests/unit/` isn't mentioned anywhere.
- `src/lib/list.ts:12` `SPLIT_MIN_WIDTH` and its use at `src/client/list.ts:189` aren't in the file table. Leave them and, at 900–1099 px, picking a pin won't scroll the row into view.
Rewriting about 10 assertions plus writing new ones is 1–2 hours by itself. Budget it, or the mid-morning cut-off is missed for test reasons, not UI reasons.

## Other issues

**Must fix**
- **Keyboard order "unchanged" is false.** Today the DOM is map first (`index.astro:42`), list second (`:67`). Desktop swaps them only visually with `order`. The map has 40 marker tab stops (`keyboard: true`, `map.ts:92`) plus zoom buttons, so today a keyboard user tabs through ~43 stops before the first card. Moving the list first is a real DOM change and a good one, but say so, and update `map.test.ts:55`.
- **No-JS fallback needs a gate the plan doesn't specify.** "No sheet, no shell" only holds if the shell CSS depends on a JS-set flag. Astro's `<script>` is a deferred module, so gating on a class set there gives a visible jump from the stacked page to the shell on every load. Gating needs an inline `<head>` script (`document.documentElement.classList.add('js')`) before paint. Also, on a phone with JS off, "list scrolls only at full" plus a sheet stuck at its CSS default would lock the list. Gate the sheet on JS, or let the shell work without JS (see the cut below).
- **Remove the whole wheel listener** (`map.ts:123-135`), not just the hint. With `scrollWheelZoom: true` left in place, a Ctrl/trackpad-pinch wheel runs both Leaflet's zoom and `setZoomAround`, so it zooms twice per tick.

**Should fix**
- **iOS/Android viewport.** Prefer `position: fixed; inset: var(--header-h) 0 0` for the shell over `100dvh - header`. It needs no vh units, follows the iOS toolbar, and suits in-app browsers (LINE). If you keep dvh, put a `100vh` line before it, as `map.css:7-8` does. Add `overscroll-behavior: contain` on the list scroller, otherwise a downward swipe at `scrollTop 0` on Android Chrome turns into pull-to-refresh. The handle needs `touch-action: none` plus pointer capture, or iOS takes the drag for a page bounce.
- **`map.css:5-14` caps the map at `max-height: 480px` with `min-height: 280px` and a border.** These must go in the shell or the "full-screen" map stops at 480 px. The grid/flex children around the map need `min-height: 0`, or Leaflet starts at height 0 and `fitBounds` picks the wrong zoom.
- **Leaflet z-index leaks.** Panes go up to 700 and controls to 1000. Give `.map` `isolation: isolate` (or the sheet `z-index > 1000`), and check the failed overlay (`map.css:33`, `z-index: 1000`).
- **Resize across 900 px.** Inline heights from dragging will carry into the desktop layout. Clear sheet state on a `matchMedia('(min-width: 900px)')` change, and use a `ResizeObserver` on `.map` → `invalidateSize()` instead of hand-calling it per snap. Leaflet's `trackResize` only covers window resizes.
- **Order of snap and scroll on `cafe:select`.** Snapping to half while a smooth `scrollIntoView` runs can leave the row clipped. Snap first, then scroll on `transitionend` (or at once under reduced motion). Use `block: 'start'` on phone, as specced; the code uses `'center'`.
- **Near me / Filter leave the panel scrolled.** Today the page scrolls. Now the panel keeps its `scrollTop`, so after "Near me" the nearest cafe is at the top of a list the user isn't looking at. Reset the panel `scrollTop = 0` on sort and on apply. At peek, open the sheet to half when either runs.
- **28 px pin in a 44 px tap area.** Where pins "pile", the transparent 8 px ring of the pin on top (Leaflet stacks south over north) takes taps meant for the visible pin next to it. Test at the first zoom level, or make the tap area match the visible pin above a density threshold.
- **`aria-expanded` on a 3-state handle** is ambiguous (half: true or false?), and there are two labels for three states. Define the mapping, or have the label name the next height.
- **A single `tileerror` marks the whole map failed** (`map.ts:81`). A full-screen map loads more tiles, and venue wifi drops some. Failing on one tile is risky for a live demo.

**Nit**
- The h1 says "40 cafes…" while `result-count` shows the filtered count. After a filter you get two different numbers on screen.
- "from the data": the area names come from the `area` string (`strings.ts:25`), not from data.
- The reduced-motion snap is already handled by `base.css:94-96`, which kills all transitions. No JS branch is needed unless you animate in JS.
- `mapHint*` / `mapMoveToggle` strings become dead. Remove them along with their test lines.

## Recommended smaller cut for tonight
1. **Desktop (≥ 900 px):** the fixed shell under the header, the list panel on the left with its own scroll (list first in the DOM), the map filling the rest. `dragging` and `scrollWheelZoom` on, the wheel listener, hint and toggle removed, the footer at the bottom of the panel, the hero replaced by the one-line h1. `SPLIT_MIN_WIDTH = 900`, `scrollIntoView` inside the panel.
2. **Phone (< 900 px): no draggable sheet.** The same shell stacked: map on top at about 45% of the height, one-finger pan, list below in its own scroll box at every height. No `sheet.ts`, no drag conflicts, no snap or scroll races, nothing covering the map or the attribution, and it works without JS (the map area shows the existing fallback). Optional: one button that swaps the split 45/55 ↔ 75/25. That's a CSS class toggle.
3. **Pins at 28 px** with a separate `is-picked` class on `cafe:select`.
4. **Tests:** rewrite the ~10 assertions listed above, and add shell, h1 and list-before-map checks.

This keeps the founder's goal (map and list on screen together, one finger pans, wheel zooms, pin ↔ row linked) at about half the work. The peek/half/full sheet becomes a follow-up, after testing on a real iPhone.
