# Functional spec review — Plan 09

## Summary

The routes, the 404 handling and the "About {chain}" link back to the chain page are clear enough to build. Two things block the build. First, the plan promises "each fact with a source" on the chain page while saying it reuses `MethodList` "as it is". That component shows no sources. Second, a fourth header link will probably overflow a 375 px phone in Japanese. Several screen states are not specified: a chain with no espresso row, a closed chain store page, a chain the visitor looks for that isn't listed, and singular/plural counts. Some copy is missing too. The plan's decision 4 and PRD §6 are already out of date with `codes.ts`.

## Flows walked

- **Find a chain (EN/JA):** header "Chains" → list → row → chain page. The row's tap target, the count copy and the JA strings are not specified (#5, #6).
- **Chain page → store → back:** the store link opens SC-03. "About {chain}" returns to the chain page. "← Back to the list" goes to the home list, not the chain page (#13).
- **Store → chain:** works for active stores. A closed store's page still looks live (#7).
- **Map/list:** the chain page has no map, and the home map/list are unchanged. With decision 1 (b), Starbucks stores fill the home list (#10).
- **States:** signed-in/out are unaffected (the Base.astro script). There is no service worker yet, so "offline" isn't testable. The no-store chain and the unknown id are covered. A chain with no espresso status, and a store that differs from its chain, are not covered (#3, #10).

## Issues

**1. [must fix] The chain page's sources can't be built as specified.**
- §2 row "Chain page" and Done when 3 say "Each method shows its source label, link and checked date, as on a cafe page". §3 says the page "reuses `EspressoBadge`, `MethodList` and `MACHINE_DETAIL` as they are".
- `MethodList.astro:15-27` renders only a badge or a chip, with no source.
- The cafe page shows one source line, for the lead espresso method only (`cafe/[id].astro:32-40,61-65`). So Doutor's `batch_brew` (fixture method id 11) has no visible source anywhere, and its `source_url_2` (`.../taste/steam.html`, method id 10) is never shown. PRD F9 asks for "each fact with a source, link and date".
- "The note" gets only "Note checked {date}", with no source, even though Doutor's note ("some stores don't serve espresso") is the most important fact on that page.
- **Fix:**
  - Add a `MethodSources` component, or a `showSources` prop on `MethodList`, that renders `SOURCE_LABELS` + link + `formatDate` per method, plus the second link when it is set.
  - Say which source backs the note. The simplest option is to render the note under the espresso method's sources.
  - Rewrite Done when 3 so it doesn't say "as on a cafe page".

**2. [must fix] Four header links probably overflow at 375 px in Japanese.**
- §2 row "Header" adds **Chains** to My list · Sign in · 日本語.
- Rough widths in JA at 14 px (`tokens.css:37`): チェーン 56 + マイリスト 70 + アカウント 70 + English ~50 = 246, plus link padding 3×16 + 24 (`Base.astro:105-111`, `base.css:71`), plus gaps 12, so ≈330 px.
- The brand mark (~40), the header padding (32) and the gap (12) bring the total to ≈414 px, which is more than 375. `.site-nav` is `flex: none` (`Base.astro:104`), so the page scrolls sideways on every page.
- **Fix:** pick one before building:
  - (a) on phones, move "Chains" into the footer or a second row;
  - (b) shorten the JA label and drop "Sign in" to an icon below 480 px;
  - (c) put "Chains" on the home page under the hero instead of the header.
- Add a test that the header's `scrollWidth` is ≤ 375 in both languages.

**3. [should fix] A chain with no espresso row would show "No espresso machine".**
- §2 "The badge" defines only machine → "Espresso machine" and `espresso_none` → "No espresso machine". `chainStatus` is "machine or none" (§3).
- If `chainStatus` copies `markerStatus` (`map.ts:35-37`), a chain with no espresso row shows **No espresso machine**. That is a false claim. The DB allows such a chain: `data_problems` only reports it (`20261207000000_cafes.sql:215-217`). The likeliest moment is a Starbucks row inserted before its method rows.
- **Fix:** `chainStatus` returns `undefined` when there is no espresso row. `chainGuide` hides that chain from the list, and its page shows no badge. Add a unit test.

**4. [should fix] Doutor's "yes" has no caveat on the list.**
- §1 says the answer is "Doutor: yes, but not at every store". The list row (§2, decision 2) shows only the name, the badge and the count. Someone answering the Reddit question from the list sees a plain "Espresso machine" for Doutor.
- **Fix:** add a short per-chain line on the row: a new `chains.caveat_en/ja` (≤ 60 chars), or the note's first sentence. Alternatively, show the F9 line once at the top of the list.

**5. [should fix] Copy is missing, and counts aren't pluralised.**
- §3 `strings.ts` lists keys without EN/JA text (plan 10 gives a full table).
- `t()` has no plural (`strings.ts:165-169`). "{n} stores" gives "1 stores", which is the common case in the current data (one store each). `cafeCount` already has this bug.
- **Fix:** add a §2 copy table with every key in EN and JA. For example: nav "Chains" / 「チェーン店」; count "1 store" / "{n} stores" / 「{n}店舗」; "No stores in the area right now" / 「このエリアには今店舗がありません」. Also give `<title>` and description text for both pages (PRD §10).

**6. [should fix] The row and store-list layout is unspecified.**
- It doesn't say whether the whole list row is one link, as with `CafeCard`. It doesn't say what a store row on the chain page shows (name only? station? address?).
- "Sorted by station, then name" doesn't say the station order or the name language. The home list sorts by `stationId` then `id` (`index.astro:20-22`).
- **Fix:**
  - The row is one link with a ≥ 44 px tap target.
  - A store row shows its name in the UI language and the station name, grouped under station headings in the home list's station order. Starbucks will have many rows.
  - Names sort with `Intl.Collator(lang)`.

**7. [should fix] A closed chain store's page looks live.**
- Done when 4 removes closed stores from the chain page, but old links still reach the store page. `cafe/[id].astro` has no closed or moved handling (PRD F3: "This cafe has closed", greyed out).
- With this plan, a closed Doutor store still shows a green badge and "About Doutor Coffee Shop".
- **Fix:** either include the F3 closed/moved banner on the cafe page in this plan, or name the plan that will and say chain stores rely on it.

**8. [should fix] There is no state for a chain the visitor looks for that isn't listed.**
- With decision 1 (a) or (b), 9–11 chains with stores in the area are missing (§1). Someone looking for Komeda or Excelsior finds nothing and can't tell "no data" from "no espresso".
- **Fix:** add a line under the list: "{n} chains so far. Others in the area are still being checked." / 「ほかのチェーンは確認中です。」 Optionally link to `/submit/`.

**9. [should fix] Decision 4 is stale, and PRD §6 isn't in the change list.**
- `codes.ts:39` already reads "Official website", and `tests/site/ui.test.ts:75` expects it.
- The plan still offers this as a choice, and lists `codes.ts` as "Only with decision 4 (a)".
- PRD §6 still says "Cafe website". §3's `docs/prd.md` row doesn't include §6.
- **Fix:** mark decision 4 as done, drop the `codes.ts` row, and add PRD §6 to the PRD row.

**10. [should fix] Decision 1 (b) is not specified enough to load data.**
- "Their active stores in the area" doesn't say:
  - how many stores there are;
  - how "in the area" is drawn: any store gets a nearest station (`load-data.ts:70-81`), however far away;
  - how stores are named (`name_en/ja`, both required).
- Dozens of Starbucks rows would also land on SC-01 and the map. The home count goes up, and so does plan 12's hero "N cafes with an espresso machine", if it counts chain stores.
- Starbucks Reserve stores (§5 "Not in this plan") would show "Fully automatic (push-button)" on their own page.
- **Fix:**
  - Define the area as within X m of a covered station, and state the expected number of stores.
  - Add a Reserve store as an independent cafe (`chain_id` null) with its own sourced `espresso_semi` row. The schema already allows this.
  - Say whether plan 12's count includes chain stores.

**11. [should fix] The fixture and the test count don't cover Done when.**
- Done when 4 excludes moved stores, but the fixture adds only "one closed chain store". A moved store also needs a `moved_to` target.
- Done when 1–8 cover the header on any page, both languages, the list, the page, 404, the About link and the language switch. "4 site tests" (Done when 10) don't cover that.
- **Fix:** add a moved chain store to the fixture. State the site tests by name, including the JA labels and the switch on `chains/` (Done when 8 covers only the chain page).

**12. [nice to have] The website button and the source label have the same text.**
- On the chain page, the website link and every `cafe_site` source line would both read "Official website", but they point to different pages.
- **Fix:** label the button "{chain} website" / 「{chain}公式サイト」, or reuse `website` ("Website").

**13. [nice to have] Navigation details.**
- A store reached from a chain page offers "← Back to the list" (`cafe/[id].astro:43`) to the home list.
- The list and the chain page have no back link of their own.
- The header link has no `aria-current` on `/chains`.
- **Fix:** add `aria-current="page"` and a "← Chains" back link on the chain page.

**14. [nice to have] Ties sort differently in each language.**
- With one store each, EN sorts Doutor before Tully's, and JA sorts タリーズ before ドトール.
- That is correct, but the site tests must check the order per language.
