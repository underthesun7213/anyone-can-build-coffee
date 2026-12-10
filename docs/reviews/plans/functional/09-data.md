# Data and API review — Plan 09

Role: data and API reviewer. I checked the tables, migrations, RLS, loader, fixture and DB tests that plan 09 relies on. I read the plan, PRD v0.8, `docs/architecture/data-validation.md`, every file in `supabase/migrations/`, `src/lib/load-data.ts`, `site-data.ts` and `codes.ts`, `tests/db/cafes.test.ts`, `tests/fixtures/sample-data.json`, `tests/support/*`, `docs/research/chains*.md`, and plans 07 and 10.

## Summary

For options 1(a) and 1(b), the plan needs no schema change. `chains.checked_at` already exists (`20261207000000_cafes.sql:71`), and anon can already read it (`:240`). That makes the loader change in `site-data.ts:16` and `load-data.ts:34-40` small and safe. Store counts are computed when the page reads the data, from `cafes.status` and `cafes.chain_id`, so they stay correct when a store closes, within the 60 s cache.

Two things block the build:
- The chain note is a public factual claim, and the schema can't give it the source link the PRD requires.
- Option 1(b) is the recommended option, but the migration it needs has no store list, no area rule and no settled sources.

The rest is ordering against plans 07 and 10, a missing third status in `chainStatus`, and stale text.

## Schema and data as specified

- **Chain facts:**
  - `chains`: `name_en/ja`, `site_url`, `note_en/ja`, and one `checked_at`. There is no source column.
  - Chain methods are `methods` rows with `chain_id` set. Each has a `source_type`, `source_url`, optional `source_url_2` and `checked_at`. `methods_one_owner` and `methods_unique_per_owner` enforce one owner and no repeats.
- **Which wins:** the chain always does.
  - `check_method_rules` refuses a method row on a chain store (`20261208000000_espresso_machine.sql:23-25`).
  - `check_cafe_rules` refuses turning a cafe that has its own methods into a chain store (`20261207000000_cafes.sql:148-150`).
  - The loader replaces a chain store's methods with the chain's (`load-data.ts:126`).
  - Store-level facts are only location, status and links.
- **RLS:** the plan adds no new table or view. The existing policies cover it: "chains: anyone reads" (`cafes.sql:227`) plus the column grant (`:240`).
- **Store count:** computed in the new `chainGuide()` from active `cafes` rows with that `chain_id`. Nothing is stored.

## Issues

**1. [must fix] The chain note has no source, but the PRD and the plan both say it does.**
- PRD F9 (`docs/prd.md:206`) says "Each fact with a source, link and date, as in §6".
- Plan §2 (`09-chain-guide.md:34`) promises "the note, each with its source and checked date".
- But `chains` has only `checked_at` (`20261207000000_cafes.sql:64-74`), and plan §3 only adds the string "Note checked {date}".
- The Doutor note makes claims that need a source: "Some stores don't serve espresso", and "American coffee … not an Americano" (`20261210120000_doutor_espresso.sql:8`). It would appear on the chain page with no link.

Fix: add a migration that:
- adds `note_source_type text not null default 'cafe_site'` and `note_source_url text not null default ''` to `chains`;
- adds a constraint `chains_note_source check ((note_en = '' and note_ja = '') or public.is_web_url(note_source_url))`, with `note_source_type` limited to the four codes in `methods_source_type`;
- backfills `doutor` with the menu URL and `tullys` with `https://www.tullys.co.jp/quality/brand/espresso/`;
- extends the column grant on line 240.

Then add the new columns to `COLUMNS.chains` (`site-data.ts:16`) and `PUBLIC_COLUMNS.chains` (`tests/db/cafes.test.ts:11`).

Push the migration **before** deploying the code. `readTables` throws on any column error (`site-data.ts:35`), so code that selects a column the database doesn't have yet returns a 500 on every page.

The other option is to change the PRD so the note is explicitly unsourced commentary. Either way, decide it before building.

**2. [must fix] The decision 1(b) migration can't be written from what the plan and research say.**

Plan §3 row `supabase/migrations/*_chain_data.sql` (`09-chain-guide.md:55`) says "their active stores in the area", but:
- **No store list.** The research gives examples, not rows:
  - Starbucks: one confirmed store, three from a 2022 article, and "公式ストアロケーター에서는 확인하지 않았다" (`chains-data-a.md:36-40`).
  - Blue Bottle: four names from a personal blog (`chains-data-b.md:102`).
  - `cafes` needs `lat/lng`, `coord_source`, an address, and preferably an `osm_id` (ADR-0003). None of these are gathered.
- **"In the area" is undefined.** The 15 Tully's/Doutor rows have no radius rule. Starbucks could be anywhere from about 5 stores to 42 in Shibuya ward (unverified). Pick a rule, for example "nearest covered station ≤ 800 m". Name the OSM query (`brand:wikidata=Q37158` for Starbucks), with read date and licence, as `20261207000100_cafe_data.sql` does for stations.
- **The espresso rows are weak or over-generalised:**
  - Starbucks `espresso_auto` rests on a 2014 press release (`chains-data-a.md:42`) and a 2017 blog. The PRD shows a stale note only from `checked_at` (§6), so a 12-year-old source checked in 2026 will look fresh.
  - Blue Bottle `espresso_semi` comes from the first Kiyosumi store in 2015 (`chains-data-b.md:104-106`). The research itself warns that small stores may differ. Under the plan 08 rule ("machine type only when a source names it"), the chain-wide row should be `espresso_machine` unless there is a chain-wide source.
  - One research link is wrong: `en.wikipedia.com` (`chains-data-a.md:43`). It passes `is_web_url`, so the database won't catch it if it is copied.
- **Classification is open:**
  - Is "HUMAN MADE Cafe by Blue Bottle Coffee" a Blue Bottle store?
  - Is any in-area Starbucks a Reserve store (semi-automatic, a PRD §4 non-goal, but it would show "fully automatic")?

Fix: either pick 1(a) for this plan, or add a section listing each new `cafes` row with `osm_id`, coordinates, nearest station and distance, plus each `methods` row with `source_type`/`source_url`/`checked_at`. Done-when 9 then becomes "the N stores in §X are listed". Today it can't be tested.

**3. [should fix] The migration timestamp is unspecified and collides with plans 07 and 10.**
- The latest applied migration is `20261210120000_doutor_espresso.sql`.
- Plan 10 fixes its name as `20261210000000_listed_answers.sql` (`10-was-it-as-listed.md:57`). That sorts **before** the Doutor migration, so `supabase db push` refuses it on a remote database that already has Doutor (it needs `--include-all`).
- Plan 09 (`*_chain_data.sql`) and plan 07 (`*_admin_save_cafe.sql`) use wildcards.

Fix:
- Give plan 09 a concrete timestamp after the last applied migration when it is built (≥ `20261211…`).
- Note in plan 10 that its timestamp must move.
- Write data inserts without `on conflict`, so a row the founder already added in the dashboard fails loudly. `cafe_data.sql:2` says the tables, not migrations, are now the source, so mention that this migration is a one-off exception, as the Doutor one was.

**4. [should fix] `chainStatus(chain)` only knows "machine or none".**
- `data_problems` exists because a chain can briefly have no espresso row (`cafes.sql:205-217`): a chain is inserted before its methods.
- The cafe loader falls back to `[]` (`load-data.ts:126`).
- With no espresso row, the planned `chainStatus` must return something. A boolean would show "No espresso machine", which is false.

Fix:
- Return `'machine' | 'none' | 'unknown'`.
- Leave `unknown` chains off the list, as for no stores.
- Add a unit test with a fixture chain that has no espresso row.

**5. [should fix] Store counts as stores close or move, and what `data_problems` checks.**
- Closing a store (`status = 'closed'`) drops it from the count automatically. Good.
- But when a store moves, the new row's `chain_id` is not enforced. A moved Tully's whose new row has `chain_id = null` silently becomes an independent cafe with **no** espresso status:
  - `data_problems` catches it as a cafe;
  - but the chain loses a store and nobody is told why.
- Done-when 9 says "`data_problems` should have no row for them", but the view checks only espresso status (`cafes.sql:215-217`). It never checks that a chain has stores. V-CH06 in `data-validation.md:129` is still unimplemented.

Fix: in the plan 09 migration, add two rows to `data_problems`:
- `'chain', id, 'no active store'` (V-CH06);
- `'cafe', id, 'moved to a cafe of another chain'`, where `c.status = 'moved'` and the `moved_to` row's `chain_id` differs.

Also:
- Update the plan 07 account-page wording (it currently says "active cafes with no espresso status").
- Extend `tests/db/cafes.test.ts:164-170`, which also changes the DB test count in Done-when 10.

**6. [should fix] Text that is stale or out of sync with the working tree.**
- `codes.ts:39` already reads `'Official website'`, uncommitted. So plan §3 row "Only with decision 4 (a)" (`09-chain-guide.md:54`) and decision 4 have already been decided in code.
- PRD §6 still says "Cafe website" (`prd.md:110`), and plan §3 doesn't list that line among its PRD edits.
- `data-validation.md:138,154` still lists 9 method codes and no `espresso_machine`.

Fix:
- Mark decision 4 as done.
- Add `prd.md` §6 and `data-validation.md` V-M04/V-E01/V-E03 to the file table.

**7. [should fix] The fixture change is underspecified.**
- "A third chain with no active store" needs a full `chains` row, including `checked_at` and the new note source columns from issue 1. It also needs an espresso `methods` row with a unique `id`, otherwise it tests issue 4 instead of the no-store case.
- "One closed chain store" should be joined by one `moved` chain store whose `moved_to` points at an active store, to cover Done-when 4 ("Closed and moved stores are not listed").
- The fake API ignores filters (`fake-supabase.ts:29-31`), so all hiding must happen in `chainGuide`. Test it there, not through the fake API.
- `pathsToCrawl` (`global-setup.ts:22-26`) must read `readFixture().chains` for the chain ids.

**8. [nice to have] Dates on the chain page.**
- `lastUpdated` reads only `methods.checked_at` (`load-data.ts:130`). A note-only edit, like the Doutor migration's `chains.checked_at = '2026-12-10'`, doesn't move the footer date. Include `chains.checked_at`.
- Apply the PRD §6 "Checked over a year ago" rule to the note date too.

**9. [nice to have] Order and URL stability.**
- "Sorted by station, then name" (`09-chain-guide.md:38`) has no station order. `stations` has no order column, and `cafes.station_id` is null everywhere and ignored (`load-data.ts:120`). State the order, for example the same as SC-02, and use `id` as a final tie-break so the order is stable.
- `chains.id` is `on update cascade` into `cafes` and `methods`, so renaming a chain id silently breaks `/chains/{old}` links. Add a comment in the migration, or a rule in the conventions doc, that chain ids never change.
