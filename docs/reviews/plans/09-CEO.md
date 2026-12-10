# CEO review — Plan 09 (Chain guide, F9, SC-06)

## Verdict
**Defer.** The plan is well specified, but it serves the wrong user at the wrong time. PRD §3 says "Focus for now: the core", meaning espresso regulars. §14 shows the go rule failing on interviews, with the list test and name test not started. A chain guide mostly helps the latte-at-Starbucks layer, which §3 says is "not targeted until the core is proven". It costs about 10–16 founder hours and advances no M0 test. Two pieces can ship now on their own: the one-string label fix (decision 4) and the stale Doutor wording (objection 3).

## Top 3 objections

**1. It is built for the wider layer, against the focus decided on 2026-12-10.**
§3 describes espresso regulars as people who "hunt" for espresso. The PRD's own evidence (§2, the 9 threads) says they are looking for places *other than* the default. The wider layer "goes to Starbucks because they don't know other cafes", and §2 frames the site for them as "a way to find somewhere other than the usual chain". A guide that ranks chains by store count, with Starbucks at the top under decision 1 (b), points both layers back to the chain. Nothing in §1 of the plan says which of the two §3 layers it serves. Decide: name the target layer in §1. If it's the core, show how a chain page changes where an espresso regular goes. If it's the wider layer, record it as a deliberate exception to §21 #3.

**2. It does nothing for M0, and its distribution idea jumps the launch gate.**
§14's go rule needs ≥ 2 of 3 *espresso regulars* rating pain ≥ 4, and ≥ 50 outside opens plus ≥ 5 unprompted requests. Plan 09 moves neither. Its growth case is "The guide is something to show in the next Reddit post". A post linking the live site is a public launch, and §14/§16 say M2 "starts only after M0's go rule passes". If the post doesn't link the site, you don't need the pages at all. The answer can go out as text drawn from the chain research in about an hour. That text post is also a cheap demand test: if it gets requests for "a list like this for cafes", that counts toward the §14 "unprompted requests". Decide: is the next Reddit post a text answer (no build) or a site link (launch before go)?

**3. The core claim of §1 is contradicted by the plan's own evidence and by the current data.**
The plan says "nobody can answer the question the Reddit post asked". Yet §1 reports that "11 people answered it" within days. The question is answerable. What isn't shown is that anyone needs it answered *by this site*. "Checked with a real person: partly" overstates it: the founder asked the question, so no one was asked whether they want a chain page. The plan's example is also stale. It says "Tully's: yes; Doutor: no", and decision 3 calls Doutor's note "lattes, but no espresso or Americano". Since PRD §21 #4 and migration `20261210120000_doutor_espresso.sql`, Doutor is `espresso_machine` and some stores don't serve espresso. For the one chain where the answer is ambiguous, the F9 line "individual stores are not checked" means the guide can't answer at the store. That ambiguity is the very case the guide would exist for. Decide: rewrite §1 with the current Doutor status, and say what the page tells a Doutor visitor that the existing chain note doesn't.

## Other issues
- **Option (b) floods the home list, and the plan never says so.** §13 lists chain stores in the area on SC-01 and the map. Starbucks alone likely has around 15–25 stores across Shibuya, Omotesando and Harajuku (an assumption; the plan gives no number). Add those to 25–30 independents and the "espresso machine" list and map become mostly Starbucks. That works against "find somewhere new" (§3). Plan 12's hero, "11 cafes with an espresso machine", would also change meaning. Decide whether chain stores count in the hero and appear on SC-01 by default.
- **The data cost of (b) is missing.** Each store needs EN/JA names, an address, OSM coordinates and a station. At an estimated 10–15 min a store, 20 stores is 4–6 h, on top of an estimated 6–10 h of code and tests. §3 of the plan lists one migration file and no hours.
- **G3 is cited as a cost but is still not met afterwards.** §1 says G3 "is not met". With the recommended (b), 4 of about 13 chains are covered, so G3 still fails. Either say the plan doesn't aim at G3, or drop it from "What it costs".
- **"What gets better" measures output, not outcome.** "The number of chains with a guide page (2 now, or 4)" counts pages the founder makes. Visits to `/chains` need analytics, which doesn't exist (plan 10 §1: "no analytics at all"). With the PRD's tools there is no way to tell whether the guide was worth it.
- **The store count is a count of data entry, not of stores.** Under (a), Tully's and Doutor show only the stores entered so far, but the label reads "number of stores in the area". The sort order then reflects the founder's typing, not reality.
- **Done when 2 has an untestable piece.** "By name in the UI language" doesn't define the Japanese sort (kana or kanji, `localeCompare('ja')` or not). Done when 3 lists "the note", but the "Note checked {date}" string from §3 has no matching Done when item.
- **Collisions with other drafts.** Plans 11 and 09 both change `tests/fixtures/sample-data.json` and `pathsToCrawl` in `tests/support/global-setup.ts`. Plan 12 rewrites the header in `Base.astro` and `strings.ts`, where plan 09 adds "Chains". Plans 09, 10 and 11 each claim a "before" count of 73, and only the first one merged will be right. Plan 07 keeps chains in the dashboard. If 07 lands first, chain *stores* (which are `cafes` rows) could go in through the editor instead of a hand-written migration.
- **Files spot-check: real.** `src/lib/load-data.ts` (`Chain` has no `checkedAt`), `src/lib/site-data.ts` (`COLUMNS.chains` lacks `checked_at`), `SOURCE_LABELS.cafe_site` = "Cafe website", `MACHINE_DETAIL`, `pathsToCrawl`, the `chain-note` paragraph and the `data_problems` view all exist as described.

## Decisions for me — agree or not
1. **Which chains: recommended (b).** *Disagree.* Defer the plan. If it is built anyway, do (a) first: no data work, and you can see whether anyone opens `/chains`. Add Starbucks only after deciding how its stores appear on SC-01. Blue Bottle adds little, since espresso regulars already know it.
2. **Row shows store count: recommended (a).** *Disagree for now.* Use (b) until store data is complete for each chain shown. Otherwise the number is wrong and looks precise.
3. **Keep the note on store pages: recommended (b).** *Agree*, but fix the reason given. The current Doutor note is about some stores lacking espresso, not "lattes, but no espresso".
4. **"Official website" label: recommended (a).** *Agree*, and ship it now as a one-line change outside this plan. It doesn't depend on chain pages.
5. **Hide chains with no store: recommended (a).** *Agree.*

## What would change my mind
- At least one espresso-regular interview (the §21 #3 recruits) where the person says a chain answer would change where they go, for example "I'd go to Tully's if I knew".
- A text-only Reddit or X post answering "which chains serve espresso", drawn from the chain research, that brings at least 3 unprompted requests for the list or a site. That would also count toward §14.
- M0 passes and M2 is scheduled. At that point the guide is a reasonable launch-post asset, and (b) is justified once the SC-01 flooding question is settled.
- A one-line statement in the PRD that the chain guide serves the wider layer on purpose, accepted as an exception to "focus on the core first".
