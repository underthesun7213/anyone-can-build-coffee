# CPO review — Plan 09 (Chain guide, F9, SC-06)

## Verdict
**Approve with changes.** The pages are cheap, and they are already in the M1 scope: PRD §14 lets M1 building run alongside M0, so building them doesn't break "focus on the core first". What does break it is the expansion around the pages. Decision 1 (b) spends research on chains whose answer the core user already knows. The plan's payoff depends on a public Reddit post that the M0 go rule doesn't allow yet. And the plan still describes Doutor as "no espresso", which the data no longer says. Build it with decision 1 (a), fix the Doutor caveat on the list row, and drop the Reddit rationale.

## Top 3 objections

**1. The plan is out of date on Doutor, and the list row hides the one caveat that matters.**
§1 says "Tully's: yes; Doutor: no", and decision 3 argues from "Doutor's note (lattes, but no espresso or Americano)". Since PRD §21 #4 and migration `20261210120000_doutor_espresso.sql`, Doutor is `espresso_machine`, and its note now says "Some stores don't serve espresso … The official site doesn't say which stores." Under decision 2 (a), a list row shows only the name, the badge and the store count. So the "one-tap answer" reads **Doutor: Espresso machine, 14 stores**, with no caveat. The 14 comes from the stores in `20261207000100_cafe_data.sql`.

Here is how it fails. An espresso regular, the core user, sees the green badge, walks to the nearest Doutor, and finds a café au lait. That is exactly the wasted trip plan 10 was written to catch. The F9 line ("individual stores are not checked") is generic, sits only on the chain page, and reads the same for Tully's, where it doesn't matter.
*Fix:* add a chain-level "varies by store" flag, or a short caveat string. Show it on the list row and next to the chain page badge, and add a Done-when that checks it for Doutor. Then correct §1 and the reason given for decision 3.

**2. Decision 1 (b) picks chains by fame, not by what they tell the core user, and adds store facts with no source.**
- The research says Starbucks "has a machine everywhere" (reddit-reaction §5) and that Blue Bottle is semi-automatic with high confidence. An espresso regular doesn't need a site to learn either. The answers this user can't get elsewhere are the unclear chains: Excelsior (semi, medium confidence), Komeda (none), Saint Marc (sources disagree), and the Renoir split. (b) leaves all of them out.
- (b) also adds every Starbucks store in the area to SC-01 and the map, because §13 lists chain stores. Assuming 10–20 stores, chain stores would outnumber the independents the core user wants. It would also change what plan 12's hero count ("11 cafes with an espresso machine") means.
- Store existence has no source and no date. The `cafes` table has `coord_source` but no source link for "this store is open". `chains.md` says store locations are "mostly from restaurant sites and articles; recheck with the official store search". Some current rows already rest on OSM check_dates from 2023 (`doutor-jingumae-1-chome`). A chain page that lists "its stores in the area" therefore states facts with no source and no checked date, against PRD §1 and G2.

*Fix:* choose (a) now. Write the data plan later, with chains ranked by how unclear their answer is, and require an official store-locator URL and a date for each store.

**3. The "what gets better" story needs a public launch that M0 hasn't passed, and its measure doesn't exist.**
- §1 says the guide is "something to show in the next Reddit post". A post that links the site is the M2 public launch, and §14 and §16 hold M2 until the go rule passes. Two of its tests haven't started, and the interviews read as failed.
- The chain list is also not the M0 list test, which is a My Maps list of the 30 candidate cafes, so the post wouldn't count toward the go rule either.
- "Visits to `/chains` once analytics is on (F6)" cannot happen: plan 10 drops GoatCounter, and no analytics exists in the code. The only measure left is the number of chain pages (2 or 4). That counts output, not use.
- "A list gets more votes than a bare question" goes beyond the research. The research found that photo posts get votes and only suggested leading with a list or a map next time.

*Fix:* either state that the chain list will be the artifact for M0 test 3 and amend §14 in this plan, or drop the Reddit rationale and say the plan only completes M1's SC-06. Name one outcome that can be observed without analytics.

## Other issues
- **The note has a date but no source.** §2 says "the note, each with its source and checked date", but `chains` has `checked_at` and no source column. Doutor's per-store claim lives only in the note, and its link sits on the method row. Decide: add `note_source_url`, or say in the plan that the note's source is the espresso method's source.
- **The file list is incomplete.**
  - `tests/db/cafes.test.ts` keeps its own `PUBLIC_COLUMNS.chains` without `checked_at`, so the test "columns the site shows" goes stale.
  - The existing chain test in `tests/site/pages.test.ts` (line 52) may need the "About" link.
  - PRD §6 shows the `cafe_site` label as "Cafe website", so decision 4 must change §6 too.
  - All other files named exist, and `chains.ts` and the two chain pages are correctly marked Add.
- **Duplicate status rule.** `chainStatus(chain)` would repeat `markerStatus` in `src/lib/map.ts`, which applies the same plan 08 rule. Make one function that takes a list of methods. Otherwise the badge on the chain page and on the map can drift apart.
- **Done-when 9 can't be tested as written.** `data_problems` only checks that a chain has an espresso status. It says nothing about "with their stores": which stores, how many, or from what source.
- **Done-when 10 doesn't add up.** It counts 4 site tests for 5 areas, and no test covers Done-when 5 or 8 (JA labels, the switch on a chain page). Either list the tests or say "about".
- **The header on phones.** Four items plus the mark at 360 px, with 44 px taps and "チェーン / マイリスト / ログイン / English". There is no Done-when for this. Add one: the header fits at 360 px in both languages.
- **"Number of stores in the area" overstates what we know.** The count covers stores we have listed, not all stores. Label it "{n} stores listed", or the sort implies a completeness the data doesn't have.
- **G3 stays unmet** even with (b): 11–13 chains have stores in the area. Say which plan closes G3, or soften it.
- **Overlap with other plans:**
  - `cafe/[id].astro` is also changed by plan 07 (Edit link) and plan 10 (question block under the status). Plan 10's "Was it as listed: Espresso machine?" on Doutor stores is the only per-store signal the product will have. Say so, and build plan 10 first, or note it as the follow-up.
  - `tests/fixtures/sample-data.json` gets a closed cafe from plan 11 and a closed chain store from plan 09. Make one fixture row serve both.
  - `strings.ts` and `Base.astro` are touched by 09, 11 (noindex) and 12 (name). The conflicts are mechanical, but every plan assumes the baseline of 73 tests, so the counts will be wrong for whichever plan lands second.

## Decisions for me — agree or not
1. **Which chains: disagree.** Pick (a), not (b). Starbucks and Blue Bottle add little for the core user and many chain stores with no source to the list (objection 2). The next chain data plan should rank chains by how unclear their answer is.
2. **Store count on the row: agree with (a), with a change.** Word it "stores listed", and put the varies-by-store caveat on the same row (objection 1).
3. **Note on the store page: agree with (b)**, but not for the stated reason, which is out of date. The note now carries the "some stores don't serve espresso" warning, so removing it from store pages would hide the most important caveat right where people stand.
4. **"Official website": agree.** It is one string, and the Japanese already matches. Add PRD §6 to the doc changes.
5. **Hide chains with no store: agree.** The page still opens for old links, which is enough.

## What would change my mind
- **Toward (b):** two or more espresso-regular interviewees (the next M0 round) say they check Starbucks or Blue Bottle before going, or don't know that those chains serve espresso.
- **Toward Defer:** the store-variance fix (objection 1) can't be shown on the list row. Then the guide gives a confident wrong answer for Doutor, and the pages should wait until plan 10's per-store answers exist.
- **Toward approving the Reddit use:** the founder amends §14 so the chain list counts as the M0 test 3 artifact, with its own measure of opens and requests.
