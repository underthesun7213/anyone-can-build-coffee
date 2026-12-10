# Functional spec review — Plan 07

## Summary
The happy path works on paper: an admin taps "Apply in editor", fixes a status and saves. Most of what happens around that path is unspecified. Setting a cafe to closed or moved has no visible result on the public site that makes sense. The one "note" box would send internal notes to the submitter. A save that does nothing can look the same as a save that worked. An active cafe can be saved with no espresso status. The strategy points (git as source of truth, the chain-editing scope, write order, `checked_at` handling) are already in the CPO and CTO reviews and are not repeated here.

## Flows walked
- Admin, EN and JA, phone: cafe page, then "Edit", then change status, then Save, then back to the cafe page.
- Admin: account page, then a pending correction, then "Apply in editor", then "Save and accept". Done for a correction, a new-cafe submission, a "Not sure" submission (`espresso` null) and a "closed" correction.
- Admin: a `data_problems` row, then the editor.
- Signed-out visitor, signed-in non-admin and an admin whose session expired, each opening `/{lang}/admin/cafe/?id=…` directly.
- Submitter: sends a correction, edits it while it is pending, then sees it marked "Accepted" on the account page.
- The cafe types: independent, chain store, closed, moved, and a new cafe whose slug collides with an existing one.

## Issues

**1. [must fix] A cafe set to "closed" or "moved" in the editor gets contradictory states on the public site.** (Plan §1 line 19, "status"; Done when 2)
The form lets the admin set `status`, but nothing on the site renders it. `cafe/[id].astro:20-97` never reads `cafe.status`, so a closed cafe's page still shows the status block and the Directions button, with no "This cafe has closed" line (PRD §8 F3). Meanwhile `index.astro:19-21` and `cafe-index.ts:23` drop it, so it disappears from the list and silently from My list (`my-list.ts:29`). A submitter who sends "it's closed" and sees "Accepted" can still open the page and see the cafe as open. **Fix:** add the F3 closed/moved rendering to this plan (banner, greyed data, no Directions, a `moved_to` link) with a site test for each. Otherwise hide the status field until a plan does that.

**2. [must fix] One note box serves two audiences, and the submitter sees it.** (§2 line 35, `note text`; Done when 2, "with the admin's note")
The editor has to show both the internal note (`cafe_notes`, admin-only) and the review note. The existing label for the review note is "Note to the sender / 送信者へのメモ" (`strings.ts:145`), and `account.ts:84` shows it to the submitter. With one box in the form, either the internal reasoning reaches the submitter or the submitter gets nothing. **Fix:** two labelled fields: "Internal note (admins only) / 内部メモ（管理者のみ）" and "Note to the sender / 送信者へのメモ". The second appears only when the form was opened from a submission.

**3. [must fix] There is no result state for Save, so a save that changed nothing reads as "saved".** (Done when 4–5)
With `SECURITY INVOKER`, an admin whose session expired on the phone, or whose admin row was removed, gets an `UPDATE` that affects 0 rows and no error. Done when 5 ("nothing changes") passes, and the admin thinks the cafe was fixed. The plan also doesn't say:
- what the admin sees on success;
- whether the form keeps their input when the save fails (offline, timeout);
- how errors that only the database catches are shown in JA. These are the duplicate slug (23505), an unknown `moved_to` (23503) and the trigger messages in `cafes.sql:149,165` and `espresso_machine.sql:35,46`, which are English only.

**Fix:** specify the states.
- Saving: the button is disabled, so a double tap can't insert a new cafe twice.
- Saved: "Saved. The public page updates within 2 minutes / 保存しました。公開ページへの反映は2分以内です", with a link to the cafe page.
- Failed: the form stays filled in, and the field is named where possible, using a code → `StringKey` map in `cafe-form.ts`, falling back to `authError`.
- The function raises when the caller is not an admin.

**4. [must fix] The form lets an active independent cafe be saved without an espresso status.** (Done when 4, line 54)
PRD §5 says "Every listed cafe must have its espresso status recorded". `data_problems` exists only because the database can't refuse that case row by row (`cafes.sql:205-206`). The form is where it can be refused. A "Not sure" submission (`espresso` null) opens with an empty picker, and the bad values listed in Done when 4 don't include a missing status. **Fix:** add "status = active, no chain and no espresso status" to the form's checks, and a DB test that `admin_save_cafe` refuses it.

**5. [should fix] The access states are incomplete.** (Done when 1, line 50)
"Admins only" covers one case. The page needs these states:
- loading;
- signed out: a sign-in button whose `?next=` keeps `admin/cafe/?id=…`. `safeNext` (`redirect.ts:6`) allows that, and an admin on a new phone needs it;
- signed in but not an admin;
- `?id=` that doesn't exist: "No cafe with this id" with a link to create one;
- `?submission=` that is no longer pending, was deleted by the submitter, or points at a cafe that is gone;
- both parameters given.

Use the `data-when` pattern from `account.astro:20-30`.

**6. [should fix] The submitter can change a submission while the admin is applying it.** (Done when 2)
`submit.ts:99-100` lets the submitter edit or delete a pending submission at any time. The admin can then "Save and accept" a version they never read, or accept a row that is gone. **Fix:** pass the `updated_at` that the form loaded to `admin_save_cafe`, and refuse the save if it changed: "The sender changed this submission. Reload to see it." Roll back the cafe edit too, as part of the same transaction.

**7. [should fix] There is no duplicate handling for new cafes.** (Done when 3, line 52)
A new-cafe submission is often for a cafe that is already listed, or under a slightly different name. The plan has no check. Insert either fails on the slug, with no message (see #3), or creates a second entry a few metres from the first. **Fix:**
- On a new cafe, warn when an existing cafe is within about 50 m or has the same name in either language.
- Offer "This is a correction to {cafe}": it opens the existing cafe and still accepts the submission.
- Make `id` read-only on existing cafes. Renaming it breaks `saved_cafes` and `submissions`, which have no foreign key to `cafes`.

**8. [should fix] Moving a cafe can't be completed in one pass.** (§1 line 19; PRD §9 line 285)
`moved` requires `moved_to` to be an existing cafe (`cafes.sql:89,97`). The admin has to create the new entry first, then come back to the old one. The plan has no `moved_to` field, no cafe picker and no order. **Fix:**
- Add a `moved_to` picker that searches by name and shows only when the status is `moved`.
- On a cafe being edited, add a "Create the new location" action that copies the names, chain and methods into a new form, then links back.
- State that a move outside the area means `closed` (PRD §9).

**9. [should fix] The phone layout is not specified.** (Done when 2, "shown beside it"; §1 "edited from a phone")
"Beside" can't happen at 375 px. Each method row has 5 inputs: the code, source type, URL, a second URL and the date. Some cafes have 4 or more rows. **Fix:**
- Specify a single column.
- Put the submission as a collapsible card at the top, with a "copy link into source" button.
- Make each method one card with a remove button.
- Use `type="date"` and `inputmode="decimal"` for the coordinates.
- Check that the "Edit" button wraps cleanly in `.account-actions` (`[id].astro:75-79`) next to Save and "Suggest a correction", and keep it a secondary button.

**10. [should fix] A chain store's form state is undefined.** (§1 line 19 lists both "chain" and "methods")
When `chain_id` is set, the method section must be read-only. It should show the chain's methods and "Edit chains in the dashboard". The status rule in #4 doesn't apply to chain stores. When the admin changes the chain picker, the form must say what happens to the existing rows before it saves.

**11. [should fix] After a new cafe is accepted, the submitter has no way to find it.** (Done when 3)
`account.ts:74-85` shows "Accepted" with no link, and a new-cafe submission has `cafe_id` null. **Fix:** set `submissions.cafe_id` to the new id when it is accepted, and give accepted items a link to the cafe page.

**12. [nice to have] Japanese input.** Coordinates typed with a JA IME come in full-width (`３５．６６`). A pasted "35.66, 139.70" lands in one field. Normalise full-width digits, and split a pasted pair. A new-cafe submission has one name in one script. Prefill `name_ja` when it contains kana or kanji, otherwise `name_en`, and flag the other name as required.

**13. [nice to have] The picker labels don't match the PRD.** Done when 3a says "espresso machine (type not known)", but `METHOD_LABELS.espresso_machine` (`codes.ts:23`) is "Espresso machine". In a picker next to "semi-automatic", the admin needs to see "(type not known)". `cafe_site` is now "Official website" (`codes.ts:39`), while PRD §6 line 110 still says "Cafe website". Use the PRD labels in the admin picker, and update the PRD §6 table.

**14. [nice to have] Other context for the admin.**
- Show "N other pending submissions for this cafe" in the editor.
- Warn before leaving the page with unsaved changes. On a phone, one back-swipe loses the form.
- Once plan 10 lands, show that cafe's `listed_answer_counts` next to the status.
