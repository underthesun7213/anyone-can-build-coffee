# CTO review — Plan 07 (Edit cafes from the site, admin)

## Verdict
**Defer, and rework before building.** The plan describes a workflow the repo doesn't use. Since plan 06, every data change has shipped as a reviewed SQL migration, not as a dashboard edit. The plan also optimises a queue that is close to empty before launch: M0 hasn't passed, and the public launch is gated on it. The `admin_save_cafe` design has two concrete defects: it can leak the admin-only note to submitters, and its replace-all write order isn't specified. It also leaves out fields the database requires. Fix those and the editor is a small, safe build. Without them it adds a second source of truth and a privacy bug.

## Top 3 objections

**1. The problem statement doesn't match how data is actually edited, and the plan creates a second source of truth.**
Plan 07:10 says "The admin edits cafe data in the Supabase dashboard's table editor". `20261207000100_cafe_data.sql:2` says the same ("edit them in the dashboard, not here"). But the two data changes since then both went in as migrations in git. `20261208000100_espresso_cafes.sql` added 6 cafes with notes and sources. `20261210120000_doutor_espresso.sql:1-20` flipped Doutor, and its comments record why. That path gives the project what ADR-0009:58 says it gave up: history, diff, review and rollback. The editor writes to production outside git, so:
- a fresh `supabase db reset` (local tests, a new project, disaster recovery) no longer reproduces production;
- the next data migration can collide with an editor change. An `insert` of a cafe id the editor already created fails the deploy. A `delete … where method='espresso_none'` written against migration state can silently do nothing.

Plan 09 decision 1(b) (`*_chain_data.sql`) keeps adding data by migration. With 07 and 09 both merged, there are two write paths and neither is declared canonical. Also, the "cost" in 07:15 ("several minutes and a laptop" per accepted submission) multiplies by a submission rate the plan doesn't state, and that rate is about 0. PRD §14 marks M0 "not passed", §16 gates public launch (M2) on it, and §21 #3 says "focus on the core first". The idea loop doesn't hold yet. The real workload now is the founder's own research entry, and the plan gives that no entry point (objection 3).

**2. `admin_save_cafe(cafe, methods, note, submission_id)` has one `note` for two audiences, and its write order is unspecified.**
- **Leak.** Done when 2 says the submission is accepted "with the admin's note". The only note parameter (07:35) is described as the internal note that the function "replaces". `review_note` is shown to the submitter (`account.ts:84`). `cafe_notes` is admin-only (`20261207000000_cafes.sql:235`) and today holds research notes such as "Open per Tabelog…". If one argument feeds both, the internal note reaches the public user. Use two parameters, `p_cafe_note` (≤2000) and `p_review_note` (≤500, per `accounts.sql:77`). A parameter named `note` will also be ambiguous with `cafe_notes.note` inside plpgsql.
- **Order.** "Replaces its methods" has to run in the right order around two triggers. `check_cafe_rules` (`cafes.sql:148`) refuses `chain_id` while own methods exist. `check_method_rules` (`espresso_machine.sql:23`) refuses methods on a chain store. Independent→chain store must delete the methods before updating the cafe. Chain store→independent must update the cafe before inserting the methods. The plan doesn't say which.
- **Silent no-op.** With SECURITY INVOKER, an RLS-blocked `UPDATE`/`DELETE` affects 0 rows and doesn't raise. If the submission is already accepted, belongs to another cafe, or doesn't exist, the accept "succeeds" and changes nothing. The function should check `is_admin()` first and raise. It should check that the submission is `pending` and that its `cafe_id` matches the cafe being saved (for a correction). It should raise when `GET DIAGNOSTICS` reports 0 rows.

**3. The form can't produce valid rows for the cases it promises.**
- The field list in 07:19 omits `coord_source` (NOT NULL, `cafes.sql:85`), `osm_id`, `moved_to` (required when `moved`, `cafes.sql:97`) and the `id` slug for a new cafe. There is no rule for generating or renaming the slug. `saved_cafes.cafe_id` and `submissions.cafe_id` are plain text with no foreign key, so a rename breaks My list.
- "Name and location filled in" from a new-cafe submission (Done when 3) maps one free-text `cafe_name` and one free-text `location` (`accounts.sql:65-68`) onto `name_en` + `name_ja` (both required), two address fields and lat/lng. Nothing maps automatically except one name.
- The submission's `source_url` is the evidence. The plan never says it becomes the method row's `source_url`, with `checked_at` = today and a chosen `source_type` (`owner` claims the sender is the owner, which nobody verifies). That is the "every fact with source and date" promise, and it is unspecified.
- There is no "new cafe" entry point except from a submission. The founder adding researched cafes, the main job before launch, is not covered.

## Other issues
- **Single status picker vs. allowed data.** Done when 3a lists four codes as a picker. data-validation.md §4.6 allows `espresso_semi` and `espresso_auto` together. Loading such a cafe into one picker and saving with replace-all silently drops a row and its source.
- **Replace-all erases the audit trail.** Every method row gets a new id and `updated_at`, even when it didn't change, and deleted rows leave nothing. §4 keeps only "`updated_at` and `updated_by`", and this design makes those meaningless. Upsert by `(cafe_id, method)` and delete only the rows that were removed.
- **`data_problems` includes chains** (`cafes.sql:214-217`). Done when 6 promises "a link to edit each", but chains aren't editable here.
- **Chain-store corrections** (e.g. "this Doutor has no espresso") can only be accepted with no change. Say so in §4.
- **Files missing from §2:** `tests/support/global-setup.ts` (the crawl list for the new admin page, as in plans 09 and 11), `tests/support/fake-supabase.ts` (an admin session for the site tests), and `src/layouts/Base.astro` if the admin page gets `noindex`.
- **Shared files:** `cafe/[id].astro` is also changed by plan 09 (chain-note link) and plan 10 (question block plus a second client script), and `strings.ts` by 09–12. Merge 07 last, or put the Edit link inside `save-button.ts` only, as stated.
- **Extra request.** The Edit link adds an `is_admin` RPC to every cafe-page view by a signed-in user. Do it after the session check only. It must stay out of the "no Supabase code up front" test (`accounts.test.ts:28`).
- **Done when 7 baseline is stale.** The repo has 73 tests (53 + 20 DB), not 72 (53 + 19).
- **Done when 2 "live within 2 minutes"** can't be tested end to end. Test the parts: `TTL_MS = 60_000` (`site-data.ts:12`) and `max-age=60` (`[id].astro:24`). After saving, tell the admin it may take up to 2 minutes, or they will re-save a page that looks stale.
- **The §1 metric** (`created_at` → `updated_at`) measures how long the founder takes to respond, not the editor. `updated_at` also moves on any later admin update (`accounts.sql:104-107`). Record `accepted_at`, or drop the metric.

## Decisions for me — agree or not
1. **Own page `/{lang}/admin/cafe/`: agree.** Add `noindex`. Build it once, with no cafe data in the HTML.
2. **One "Save and accept" button: agree**, only with objection 2 fixed: separate review note, pending and cafe-match checks, raise on 0 rows. Keep "Reject" on the account page.
3. **Show the internal note: agree.** It is where the provenance lives now (see the migrations). It must never go to `review_note`.
4. **Two number fields: agree, and drop (b) as described.** An OSM node URL (`/node/123`) has no coordinates in it. A `#map=` link gives the map's view centre, not the cafe. If you build (b), read `osm_id` from the link and fetch the node, or simply add an `osm_id` field next to the numbers. `coord_source` must be on the form either way.

## What would change my mind
- A measured rate of pending submissions, for example at least 3 a week for 2 weeks, or the founder finding the migration path too slow for the next 10 researched cafes.
- A written decision that the database, not git, is the source of truth for cafe data, plus a cheap history substitute: a scheduled data-only dump of the 5 tables committed to the repo, or an `admin_changes` table written by the function. Data migrations would then be retired.
- Until then, the simplest build that tests the same idea is a "copy as SQL" button on the account page: it turns a submission into a prefilled migration snippet. It keeps git history and needs no new write path.
