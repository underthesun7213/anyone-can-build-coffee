# CPO review — Plan 07 (Edit cafes from the site, admin)

## Verdict
**Rework.** The tool itself is reasonable, but the plan is built around a workflow that has almost no volume yet: corrections from a site that hasn't launched (M2 waits on a go rule that hasn't passed, PRD §14). The admin work that actually stands between espresso regulars and a useful site is adding the next 15–20 independent cafes, plus chain data. The plan helps with the first only by accident and leaves the second out. Re-aim it at data entry and it becomes an easy approve.

## Top 3 objections

**1. The problem is sized on submissions that don't exist yet, and the metric measures the admin's response time, not the tool.**
The plan says "Each accepted submission takes several minutes and a laptop" and "Small fixes wait, so wrong espresso statuses stay up longer." It never says how many submissions have arrived. PRD §2 says nobody outside has used the site ("unprompted requests" is 0), and §11 expects so few corrections that a review queue only comes "if corrections pass about 20 a week." "Checked with a real person: not yet" is easy to fix here, because the only user is the admin: count the rows in `submissions`. The success measure, "the time from a submission's `created_at` to its `updated_at`", is mostly the time until the admin looks. `submissions_keep_origin` also bumps `updated_at` when the *submitter* edits a pending row. So the measure can't show whether the form saved any minutes.
Meanwhile PRD §13 needs 25–30 independent cafes for launch. Plan 06 imported 5 and plan 08 added 6. The editor's real near-term job is adding cafes from the founder's own research. That serves the core user directly, but the plan treats it as a side door ("From a new-cafe submission"). *Decide:* reframe §1 around "add and fix cafes faster" and measure minutes per cafe added, timed for 5 cafes in the dashboard against 5 in the form.

**2. The editor can't touch the rows most corrections will be about: chain data.**
"Editing chains and stations. They change rarely, so they stay in the dashboard." Chains change rarely, but they matter most. Chain stores were 19 of the 24 imported rows (plan 06). Their espresso status comes from the chain's method rows, and the trigger refuses method rows on a chain store. The question people asked on Reddit was about chains, and plan 09 is about to add Starbucks and Blue Bottle by migration. So the likely first corrections ("this Doutor has no espresso") can't be applied in this form. Store-by-store exceptions are a non-goal (PRD §4), so the honest response is a rejection with a stock note, and the plan gives no such path. Done when 6 also says the account page lists "cafes with no espresso status... with a link to edit each." But the `data_problems` view also returns `kind = 'chain'` rows, which have nothing to link to. *Decide:* either add chain method editing (one row there covers many stores, the most value per edit), or spell out both the chain-store rejection path and what the list shows for chain problems.

**3. The plan doesn't protect the product's one promise, a source and a date on every fact.**
"Saving writes the cafe and its methods in one step" and `admin_save_cafe` "replaces its methods." Nothing says:
- what happens to `checked_at` on a method the admin didn't change (kept, or silently reset to today);
- whether the submission's `source_url` and `espresso` value are prefilled into the method row (that copy is exactly the "typing a value twice" cost §1 complains about);
- which `source_type` a user-supplied link gets (`owner`? `third_party`?).

"The database refuses bad values, but it can't catch a value that is valid but wrong." A form that re-dates every method on each save makes stale facts look fresh to an espresso regular deciding whether to walk there. *Decide:* untouched methods keep their source and date; the date changes only when the source changes; and say what the form prefills from a submission.

## Other issues
- **New-cafe prefill overstates.** A submission has one `cafe_name` and a free-text `location` (≤ 200 chars). The `cafes` row needs `id` (slug), `name_en` and `name_ja`, an address, `lat`/`lng` and `coord_source`. Done when 3's "name and location filled in" can only mean one name and a note. The slug isn't among the form fields in §1 at all.
- **Missing cases in the field list and Done when 4:**
  - `moved` needs `moved_to`, and PRD §9's moved workflow means two rows.
  - Turning a cafe into a chain store fails unless its methods are deleted *before* `chain_id` is set. The order inside `admin_save_cafe` isn't specified.
  - What an empty `note` does (clear the note, or leave it).
- **"Coordinates outside Japan" is too loose.** `in_japan` passes an Osaka point, and `nearestStationId` would then file it under a launch-area station. Warn when a cafe is more than about 1.5 km from every covered station (F8 already uses 1.5 km).
- **The Done when items aren't all testable as written.** In #1, "nothing loaded" needs a definition (no queries sent? no admin data?). #2's "within 2 minutes" can only be checked on the live site; plan 06 marked such items as live-only, and this plan should too. #7 says "72 (53 + 19 DB)", but plans 09–12 say 73 (53 + 20 DB), so the count is stale.
- **The file list is incomplete:**
  - `tests/support/global-setup.ts`: `pathsToCrawl()` has to add `admin/cafe/` in both languages, or "the form page exists in both languages" can't be tested.
  - `src/pages/[lang]/account.astro`: the `data_problems` list needs markup, and `account.ts` only draws into existing `data-*` slots.
  - `tests/fixtures/sample-data.json`, if the form is to be tested on closed or moved cafes. Plan 11 adds those.
- **EN/JA strings for a one-person admin form** double the string work for no user. Keep admin-only labels in one language. Only the public "Edit" link needs both.
- **Two admin queues.** Plan 10 sends "No" answers to a dashboard view (`listed_answer_counts`). This plan puts `data_problems` on the account page. The cafes most likely to be wrong for real visitors should sit in the same "to fix" list.
- **Overlap.** Plans 07, 09 and 10 all edit `src/pages/[lang]/cafe/[id].astro`: 07 the account-actions row, 09 the `chain-note` paragraph, 10 a new block after the status. All five plans edit `src/i18n/strings.ts`. These are merge conflicts, not design conflicts, but 07 should land after 09 and 10, the plans visitors see. Plan 12 restyles tokens, so build the form's styling after 12 is decided.
- The "Edit" link check calls `is_admin` on every cafe page view by every signed-in user. That's acceptable, but the plan should say so next to the "no Supabase code up front" test.

## Decisions for me — agree or not
1. **Own page `/{lang}/admin/cafe/`:** agree. It keeps the account page short, and the cafe page can link to it.
2. **"Save and accept" plus plain "Save":** agree. Add a third outcome, "Reject with a stock note", for chain-store corrections (objection 2).
3. **Show the internal note:** agree. Also define the empty-note behaviour, and consider requiring a note when the espresso status changes, since the note records why.
4. **Coordinates as two number fields:** agree with (a). Add the distance-from-station warning above. Pasting numbers isn't the slow part; finding them in OSM is.

## What would change my mind
- A count of real submissions: about 5 or more a week arriving now would justify the submission-first framing as written.
- The founder times adding one new independent cafe in the dashboard. If it takes over 10 minutes, the editor is justified as an M1 data-entry tool, and the plan should say that.
- A decision that chain data stays migration-only for v1, written into the plan along with the chain-store rejection path. That would close objection 2 without adding scope.
