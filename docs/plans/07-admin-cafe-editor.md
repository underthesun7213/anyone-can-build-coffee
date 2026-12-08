# Plan: Edit cafes from the site (admin)

Status: draft, waiting for the founder · Follows [plan 06](06-cafes-in-db.md) §5 decision 4 (b) · Decision record: [ADR-0009](../adr/0009-cafe-data-in-supabase-on-cloudflare.md)

*No real person's name or data in a plan or a prompt.*

## 1. The idea

- **The problem:**
  - The admin edits cafe data in the Supabase dashboard's table editor.
  - A cafe is spread over two tables: the `cafes` row and its `methods` rows.
  - A correction (plan 05) arrives on the account page, but applying it means opening the dashboard, finding the row and typing the values again.
  - The dashboard can't be used well on a phone.
- **What it costs:**
  - Each accepted submission takes several minutes and a laptop.
  - Typing a value twice causes mistakes, such as a wrong method code or a source link pasted into the wrong row. The database refuses bad values (plan 06), but it can't catch a value that is valid but wrong.
  - Small fixes wait, so wrong espresso statuses stay up longer.
- **The change:**
  - An admin gets an **edit form** for a cafe on the site. It covers the names, address, coordinates, status, chain, links, the espresso status and other methods with their sources, and the internal note.
  - It opens three ways:
    - From a cafe page ("Edit" link, admins only).
    - From a correction on the account page, with the cafe filled in.
    - From a new-cafe submission, with the name and location filled in.
  - Saving writes the cafe and its methods in one step, and can mark the submission accepted at the same time.
  - The account page also lists the `data_problems` rows (active cafes with no espresso status).
- **What gets better:**
  - An accepted correction is live within about two minutes, edited from a phone.
  - You would see this as the time from a submission's `created_at` to its `updated_at` when accepted.
- **Checked with a real person:** not yet.

## 2. Files it touches

| File | Function or section | Add or change |
|---|---|---|
| `supabase/migrations/*_admin_save_cafe.sql` | Function `admin_save_cafe(cafe jsonb, methods jsonb, note text, submission_id bigint)`. It runs as the caller, so RLS still applies. It writes the cafe, replaces its methods and note, and accepts the submission, all in one transaction. | Add |
| `src/lib/cafe-form.ts` | Pure: form values ↔ table rows, and the same checks the database makes (for friendly errors) | Add |
| `src/pages/[lang]/admin/cafe.astro` | The edit form page (`?id=` to edit, `?submission=` to start from a submission). Built once; it reads data in the browser. | Add |
| `src/client/cafe-editor.ts` | Load the cafe, its methods and note for an admin; fill from a submission; save through `admin_save_cafe` | Add |
| `src/client/account.ts` | "Apply in editor" on each pending submission; the `data_problems` list | Change |
| `src/pages/[lang]/cafe/[id].astro`, `src/client/save-button.ts` | "Edit" link, shown only when the signed-in person is an admin | Change |
| `src/i18n/strings.ts` | EN/JA strings for the form | Change |
| `tests/unit/cafe-form.test.ts` | Form ↔ row mapping and checks | Add |
| `tests/db/admin-save-cafe.test.ts` | Only admins can call it; one transaction; bad rows refused; the submission accepted | Add |
| `tests/site/*.test.ts` | The form page exists in both languages; public pages still load no Supabase code up front | Change |

## 3. Done when

*Draft for the founder to edit.*

1. When an admin opens a cafe page, they see "Edit". Anyone else sees no edit link, and the form page shows "Admins only" with nothing loaded.
2. When an admin taps "Apply in editor" on a correction, the form opens with that cafe's current values and the submission's text shown beside it. Saving updates the live page within 2 minutes and marks the submission accepted with the admin's note.
3. When an admin starts from a new-cafe submission, the form has the name and location filled in. Saving adds the cafe, and it appears on the list.
3a. The status picker offers the plan 08 codes: espresso machine (type not known), semi-automatic, fully automatic, no espresso machine.
4. When the form has a bad value (missing name, coordinates outside Japan, a non-http link, "no machine" together with a machine), it says which field before sending. If it is sent anyway, the database refuses it and nothing is half saved (tested).
5. When someone who isn't an admin calls `admin_save_cafe`, nothing changes (tested).
6. When an admin opens the account page, cafes with no espresso status are listed with a link to edit each.
7. Test count before: 72 (53 + 19 DB). Test count when done: written after the build.

## 4. Not in this plan

- Finding coordinates from an address (geocoding). The admin pastes them from OpenStreetMap, as now (ADR-0003).
- Editing chains and stations. They change rarely, so they stay in the dashboard.
- Edit history beyond `updated_at` and `updated_by`.
- More than one admin editing the same cafe at once. The last save wins.

## 5. Decisions for me

1. **Where the form lives.**
   - (a) Its own page, `/{lang}/admin/cafe/`.
   - (b) Inside the account page.
   - Recommendation: (a). It can be linked from the cafe page and the account page, and the account page stays short.
2. **Saving and accepting.**
   - (a) One "Save and accept" button.
   - (b) Save, then accept separately on the account page.
   - Recommendation: (a), with a plain "Save" too, for edits that don't come from a submission.
3. **Should the form show the internal note?**
   - Recommendation: yes. It is where the admin records why a status was chosen, and only admins can read it.
4. **How to enter coordinates.**
   - (a) Two number fields.
   - (b) Paste an OpenStreetMap link, and the form reads the coordinates from it.
   - Recommendation: (a) now, and (b) only if pasting numbers turns out to be slow.
