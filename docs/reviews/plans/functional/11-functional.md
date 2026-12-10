# Functional spec review — Plan 11

## Summary

Plan 11 is small and mostly hangs together, but four things break a real person's flow as written. (1) The EN/JA switch on the shared list corrupts the link. (2) The link format the plan gives (`/list?c=`) doesn't match the site's `trailingSlash: 'always'`. (3) The "moved" notice with a link can't sit inside `CafeCard`, because the whole card is already one `<a>`. (4) The planned test crawl can't save a URL with `?` as a file on Windows. Beyond those, the recipient path is thin. Closed and moved cards link to cafe pages that don't show closed or moved. "Back to the list" leaves the shared list. The link opens in the sender's language. Chat apps get no useful preview.

## Flows walked

- **Sender, EN and JA:** sign in, then My list (`loading` → `list`), then Share → copy → paste into a chat app. I also tried the clipboard being blocked, Remove after Share, Remove down to empty, more than 20 saved, and the `off`, `signed-out` and `error` states.
- **Recipient, signed out:** open the link → switch EN/JA → open a cafe → "Back to the list" → Save on the cafe page → sign in → come back.
- **Inputs:** empty or missing `c=`, repeats, uppercase, spaces, junk, 25 ids, all unknown, closed only, a moved cafe plus its target, a chain store (Doutor), a 375 px phone vs desktop, and link previews.

## Issues

**1. [must fix] The language switch adds a "/" after the query, so the last cafe drops out.** (§3 `list.astro` row, Done when 8; `src/lib/lang.ts:20-30`, `src/layouts/Base.astro:30,41`)
`langPath(base, 'ja', 'list/?c=a,b')` → `withBase` → `/ja/list/?c=a,b/`, because `withBase` appends `/` to anything that doesn't end in one. `parseShareIds` then sees `b/`, which isn't slug-shaped, and drops it silently. Every switch loses the last cafe, and the `hreflang` alternate is wrong too. With `c=` empty the result is `?c=/`.
*Fix:* split off `?…`/`#…` in `langPath` (or `withBase`), add the slash to the path only, and add a case to `tests/unit/lang.test.ts`. Build `rest` from the **parsed** ids, not the raw query. That way junk doesn't round-trip, and the "no longer listed" note survives a switch.

**2. [must fix] The link format conflicts with `trailingSlash: 'always'`.** (§1, §2, Done when 1; `astro.config.mjs:11`; §3 global-setup row)
§1, §2 and Done when 1 say `/{lang}/list?c=…`. The test crawl in §3 uses `/en/list/?c=…`. With `trailingSlash: 'always'`, the slashless form either 404s or costs a redirect on every shared open, depending on how Astro handles on-demand routes. Neither should be left to chance on the one URL that gets pasted into chats.
*Fix:* make `/{lang}/list/?c=…` the format everywhere: plan, PRD SC-04/F7, and `shareLink`'s output, with a unit test asserting the slash. Optionally also test that `/en/list?c=x` returns a redirect, not a 404.

**3. [must fix] A "moved" link can't go inside `CafeCard`.** (§2 moved row, §3 CafeCard row, Done when 4; `src/components/CafeCard.astro:25-42`)
The card is a single `<a class="cafe-card">`. Putting "This cafe has moved" plus a link to the new entry inside it makes an `<a>` inside an `<a>`, which is invalid HTML. Browsers close the outer link early and break the layout. The tap target is also ambiguous on a phone. A greyed closed card still leads with "Espresso machine" in a muted badge. Done when 3 requires the badge first, so the first thing a reader sees on a closed cafe is a positive claim.
*Fix:* when `notice` is set, render the card as a non-link `<div>`. The notice line goes first ("This cafe has closed" / 「閉店しました」, the PRD F3 wording), then the badge. A moved card gets one real link, "See the new entry →", to `moved_to`. A closed card gets a plain link to the old page, or none. Say in the plan which one.

**4. [must fix] The planned crawl can't save `?c=` pages.** (§3 `tests/support/global-setup.ts` row; `tests/support/global-setup.ts:29-32,70-72`)
`fileFor('/en/list/?c=a,b')` returns `en/list/?c=a,bindex.html`. `?` isn't a legal filename character on Windows, where this repo is developed, so `writeFileSync` throws and the whole site test run fails. On Linux it writes a misleading file name.
*Fix:* have the plan give each crawled list URL a name, e.g. `{ path, file: 'en/list-order/index.html' }`. Or map the query to a safe suffix such as `list/__c=a,b/index.html`. Store `status.json` keyed by the full path.

**5. [should fix] Closed and moved cards lead to cafe pages that don't say "closed" or "moved".** (§2, Done when 4; `src/pages/[lang]/cafe/[id].astro:21-23,48-79`)
The cafe page renders any status as if it were active: Directions, Save, and the espresso status hero. PRD F3 requires "This cafe has closed" and "moved" notices there, and no plan (07, 09, 10, 12) adds them. A friend who taps a greyed card gets a normal-looking page with Directions to a closed shop.
*Fix:* add the F3 closed and moved notices to the cafe page in this plan (two strings, one `if`), or make closed cards non-links (see 3).

**6. [should fix] On the cafe page, "Back to the list" drops the recipient's shared list.** (§5 "Each card opens the cafe page"; `cafe/[id].astro:43`)
The link always goes to `/{lang}/`. Inside a chat app's in-app browser, the in-page "Back" is what people tap. The shared list is then gone unless they find the chat message again.
*Fix:* on cafe pages opened from SC-04, send `?from=list&c=…`, or use `history.back()` when `document.referrer` is a `/list/` page, and label it "Back to the shared list" / 「共有リストに戻る」.

**7. [should fix] The link opens in the sender's language.** (§1 "may not read the same language"; §2 EN/JA row)
A JA sender produces `/ja/list/…`. An English-reading friend lands on a Japanese page and has to spot the "English" link in the header. That is the exact problem §1 names, and it's only half solved.
*Fix:* share a language-neutral `/list/?c=…` that picks the language like `src/pages/index.astro:24-29` (stored language, else browser language) and keeps the query. Or accept the gap and say so in §1.

**8. [should fix] Chat apps get no useful preview.** (§2 SC-04 row; `src/layouts/Base.astro:26-31`)
`Base` has no `description` or `og:*` tags. LINE, Slack and iMessage show only "A shared list of cafes · Coffee Finder Japan (working name)". There's no count, no names and no espresso hook, so nothing in the preview makes the tap worth it.
*Fix:* add optional `description`/`og` props to `Base`. On SC-04 use `og:title` "5 cafes · 3 with an espresso machine" / 「カフェ5件・エスプレッソマシンあり3件」 and an `og:description` with the first three names. `noindex` doesn't block previews, so this still works.

**9. [should fix] A chain store's caveat is invisible on a phone.** (§2 "same card as the home list"; `CafeCard.astro:39,83-86`; PRD §7 list card)
The plan doesn't say SC-04 passes `chainNote`. Even if it does, `.cafe-extra` is `display:none` below 600 px. On a 375 px phone, a Doutor card shows a bare "Espresso machine", although the data notes that some stores have none (commit 31f0767). PRD §7 also asks for the chain name on the card.
*Fix:* pass `chainNote` and the chain name. SC-04 has no map, so show `.cafe-extra` at every width there (a prop or a page-level style).

**10. [should fix] The note, the empty state and the copy are underspecified.** (§2, §3 strings row, Done when 5/7)
- `t()` (`src/i18n/strings.ts:165-169`) has no plurals, but "{n} cafe(s)" needs EN `noLongerListedOne` "1 cafe is no longer listed." and `…Many` "{n} cafes are no longer listed.", plus JA 「{n}件のカフェは掲載終了しました。」.
- If every id is unknown, §2 shows only "This list is empty". The friend can't tell a bad link from cafes that left the site. Show the note above the empty state.
- Done when 7 says "no cafes left to show", but closed cards *are* shown. Define empty as "no id found in the data".
- Write out the "first 20 only" line, e.g. "Link copied. Only the first 20 cafes are in it." / 「リンクをコピーしました。最初の20件のみ含まれます。」.

**11. [should fix] Share button behaviour is open, and none of it is tested.** (§3 my-list rows, Done when 1-2, 9; `my-list.astro:17-27`; `my-list.ts:44-48`)
The spec should say:
- The button carries `data-when="list"`, so it hides on `loading`, `empty`, `signed-out` and `off`, and after the last Remove.
- The link is built from the DOM **at click time**, so Removes are reflected.
- "Link copied" is a `role="status"` line that resets on the next click.
- The fallback is a read-only `<input>`, full width and pre-selected (a 20-id link is about 570 chars on a 375 px screen).
- On phones, `navigator.share` opens LINE directly when it's available, falling back to copy.

Site tests read saved HTML (`tests/site/helpers.ts`), so the clipboard path and the 20-cap message can't be checked there. Have `shareLink` return `{ url, truncated }` and unit-test 25 → 20 with `truncated: true`.

**12. [should fix] The PRD edit needs more than §3 lists.** (§3 prd row; `docs/prd.md:139,192-196`)
F7 says "No names or accounts in v1", but option (a) needs an account to share. F7 also promises distance, which decision 4 drops. The PRD edit has to change both lines, not just "Select".

**13. [nice to have] Input tolerance.** (§3 `parseShareIds`)
Trim spaces and lowercase before the slug check: chat apps and hand-edited links add both. Use only the first `c` when there are several. A 20-id cap *before* lookup is right; say so explicitly.

**14. [nice to have] Moved target edge cases.** (§2 moved row)
If the list holds both a moved cafe and its `moved_to`, the same shop appears twice. If the target has itself closed or moved, the link leads to another stale page. Resolve the chain to the final active cafe (the DB trigger at `20261207000000_cafes.sql:135-146` guarantees no loops), and collapse duplicates.

**15. [nice to have] Signing in from the shared list loses it.** (`Base.astro:40`)
The header "Sign in" has no `?next=`, and `save-button.ts:13` passes only `location.pathname` (no query). Include `location.search` in `next`, and make sure `safeNext` accepts it.

**16. [nice to have] The fixtures clash with plan 09.** (§3 sample-data row)
Plan 09 also adds a closed chain store. Agree on one closed and one moved fixture, and recheck the home-page count tests and the "73 → 79" test count once both plans have landed.
