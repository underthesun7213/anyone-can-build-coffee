# Data and API review — Plan 07

Role: data and API reviewer. I look at tables, migrations, RLS, the `admin_save_cafe` contract, validation, abuse and privacy, transactions, audit and how the data stays consistent with git. This builds on `docs/reviews/plans/07-CTO.md` and doesn't repeat it. The CTO review already covers: separate cafe and review notes, the order of trigger operations for chain and independent, checking `pending` and the cafe match, raising on 0 rows, upsert instead of replace-all, missing `coord_source`/`osm_id`/`moved_to`, and the general "two sources of truth" problem.

## Summary

The plan defines the function in one table cell (07:35), and that one line is the whole API. It doesn't say whether saving is an insert, an update or an upsert. It doesn't say how a missing jsonb key differs from an empty value, or what happens when two saves overlap, and the plan's own "last save wins" (07:64) isn't true under replace-all. Each of these gaps can silently destroy data that the database constraints were built to protect: an existing cafe overwritten, a research note wiped, an espresso status deleted, or two contradicting statuses committed. Before building, the function needs a written contract: its parameters, the locks it takes, the checks it runs at the end of the transaction, and its grants. The plan also needs a stated rule for data migrations written after the editor exists. **5 must-fix issues.**

## Schema and functions as specified

- New: `admin_save_cafe(cafe jsonb, methods jsonb, note text, submission_id bigint)`, SECURITY INVOKER. It writes `cafes`, replaces `methods` for the cafe, replaces `cafe_notes`, and accepts the submission, all in one transaction (07:24, 07:35).
- Unchanged tables it relies on: `cafes`, `methods`, `cafe_notes` (`20261207000000_cafes.sql:77-124`); `submissions` (`20261204000000_accounts.sql:58-82`); triggers `check_cafe_rules`, `check_method_rules` (`20261208000000_espresso_machine.sql:14-50`) and `stamp_change`; the view `data_problems` (`cafes.sql:207-217`).
- Clients: the browser client with the anon key and the user's JWT (`src/lib/supabase.ts:17`). No service key is involved, which is correct; see issue 9.
- No new columns, no history table, and no change to any constraint.

## Issues

**1. [must fix] "Writes the cafe" isn't insert, update or upsert, so a new cafe can overwrite an existing one.**
07:35 and Done when 3 (07:52) use one call for both editing and adding. If the function does `insert … on conflict (id) do update` (the obvious way with one `cafe jsonb`), then a new-cafe submission given a slug that already exists will overwrite that cafe's names, coordinates and status. Replace-all will then delete its methods. If `id` is editable in the form, a "rename" becomes a second cafe. `methods`, `cafe_notes` and `moved_to` would cascade on a real rename (`cafes.sql:89,103,112`), but `saved_cafes.cafe_id`, `submissions.cafe_id` (`accounts.sql:36,63`) and plan 10's `listed_answers.cafe_id` (10:57) have no foreign key and would be orphaned.
Fix: pass `p_cafe_id text` separately. When it is null, do a plain `insert` and let a 23505 error reach the form as "id already exists". When it is set, run `update public.cafes … where id = p_cafe_id`, raise if `not found`, and raise if `cafe->>'id' <> p_cafe_id`. The id cannot be edited in v1. A network retry after a commit then fails loudly instead of duplicating anything, and the client should reload when it gets 23505.

**2. [must fix] Overlapping saves can commit "no machine" next to "machine", and an edited submission can be accepted without being seen.**
`check_method_rules` (`espresso_machine.sql:27-47`) runs `EXISTS` on committed rows under READ COMMITTED. Take two calls for the same cafe: a double tap on a phone, or a phone and a laptop (07:64). Both delete, then one inserts `espresso_none` and the other inserts `espresso_semi`. Neither sees the other's uncommitted row, so both commit, and V-E02 is broken. If both insert the same code, the second call fails on `methods_unique_per_owner` and leaves the admin confused. Separately, the sender can still edit their pending submission (`accounts.sql:98-101`) while the admin has it open in the editor. "Save and accept" then marks as accepted a `source_url` or `details` the admin never read.
Fix: at the start, run `perform 1 from public.cafes where id = p_cafe_id for update` to serialise saves per cafe. Also run `select … from public.submissions where id = p_submission_id for update`, and pass `p_submission_seen_at timestamptz`. Raise when `updated_at <> p_submission_seen_at` or `status <> 'pending'`. For the cafe itself, pass `p_cafe_seen_at` and compare it with `cafes.updated_at`. That makes "last save wins" an explicit "someone saved first, reload" message.

**3. [must fix] Partial payloads wipe data: missing keys, an empty note, an empty methods array.**
- If the function uses `jsonb_populate_record(null::public.cafes, cafe)`, every missing key becomes NULL. `address_en`/`address_ja` then fail NOT NULL, or worse, `cafe_url`/`social_url`/`osm_id` take a value the admin never touched. Map the columns explicitly, and raise on unknown or missing keys.
- `note text`: the form loads the note in a separate query (07:38). If that query fails or is slow, the form shows an empty note, and saving replaces research notes like the ones in `20261208000100_espresso_cafes.sql:5-25` with `''`. Define `null` as "leave unchanged" and `''` as "delete the `cafe_notes` row". Have the client send `null` unless the field was loaded and then edited.
- `methods = '[]'` deletes every row, and nothing refuses it. The cafe drops out of the espresso filters and only shows up later in `data_problems`. The view exists only because row-by-row triggers can't see a whole cafe's set (`cafes.sql:205-206`). Inside this function the whole set is known, so enforce V-E01 at the end: when `status = 'active'` and `chain_id is null`, raise unless at least one `espresso_%` row exists.

**4. [must fix] There is no rule for data migrations written after the editor exists.**
The CTO review names the risk. Here are the specific ways it fails:
- Plan 09's `*_chain_data.sql` (09:55) inserts Starbucks and Blue Bottle stores. If the editor added one of those stores first, `insert` raises 23505 and `supabase db push` aborts the whole migration.
- A migration in the `doutor_espresso.sql:14-20` pattern (delete then insert), written against the git state of an independent cafe, fails on the machine-vs-known-type rule (`espresso_machine.sql:38-47`) if the editor has since set `espresso_semi`. And `update … where id = 'x'` on a cafe the editor changed reports success while changing nothing.
- `supabase db reset` rebuilds only the git state. Every editor change is missing from local tests and from any rebuild.
Fix: add a short section to the plan stating that after 07 the database is canonical for `cafes`/`methods`/`cafe_notes`, and that data migrations must use guarded SQL: `insert … on conflict do nothing`, plus `do $$ … if not found then raise exception … $$` after each `update`/`delete` that has to hit a row. Add a recurring `supabase db dump --data-only -t public.cafes -t public.methods -t public.chains -t public.stations` that is committed to git. Exclude `cafe_notes` from it (see issue 8).

**5. [must fix] Grants and the function header aren't specified.**
Postgres grants EXECUTE on new functions to PUBLIC, and Supabase's default privileges add `anon`. SECURITY INVOKER plus the table grants (`cafes.sql:238,245`) would refuse anon's writes, but only with a raw permission error, and any later grant change would open the function. Write it the way `accounts.sql:152-155` does: `revoke execute on function public.admin_save_cafe(...) from public, anon; grant execute … to authenticated;`. Add `set search_path = ''`, name every parameter with a `p_` prefix so none is ambiguous with `cafe_notes.note`, and put `if not public.is_admin() then raise exception 'admins only' using errcode = '42501'; end if;` first. Done when 5 (07:55) should test both anon and a signed-in member, and check that no row changed, not just that an error came back.

**6. [should fix] The methods payload can write rows for something other than the cafe.**
Each element of the `methods` jsonb array may carry `cafe_id`/`chain_id`. If the function inserts those as sent, a client bug can write chain rows (`chain_id = 'doutor'`), which this plan says are out of scope (07:62). Ignore both keys and set `cafe_id := p_cafe_id, chain_id := null`. Also accept only `method, source_type, source_url, source_url_2, checked_at`.

**7. [should fix] Provenance is lost between a submission and a method row.**
Nothing records which submission produced which fact. `checked_at` has no defined rule either. The form must keep the stored `checked_at` for rows it didn't change, and default to today in Asia/Tokyo for rows it changed. A browser in another timezone can produce a date that the "+1 day" trigger (`espresso_machine.sql:20`) accepts but that is wrong. Add `methods.submission_id bigint null references public.submissions(id) on delete set null`, and leave it out of the public column grant (`cafes.sql:243`). For `new_cafe`, set `submissions.cafe_id` to the new id on accept. The constraint allows that (`accounts.sql:63-64,81`), and the sender then gets a link.

**8. [should fix] Privacy: what moves from a submission into public or git-tracked data.**
- `submissions.details` (2000 characters of free text) may contain personal information. The editor shows it beside the form (Done when 2). The plan should say it is never copied into `cafe_notes` automatically, because `cafe_notes` survives `delete_my_account` (`accounts.sql:136-147`) and APPI deletion wouldn't reach the copy.
- A submitter's `source_url` can be a personal social post. Once copied to `methods.source_url` it is public, with the label "From the cafe" or "Official website" (`codes.ts:39-41`). The form should warn when `source_type = 'cafe_site'` and the link's host differs from `cafe_url`'s host.
- `cafe_notes` is "admin only" in RLS, but its content is in git (`20261207000100_cafe_data.sql:10-56`, `20261208000100_espresso_cafes.sql`). If the repository is public, RLS protects nothing for those rows. Keep notes out of data migrations and dumps from now on.

**9. [should fix] Write down that no service key reaches the Worker.**
The editor should run in the browser with the user's JWT, as 07:37 implies. `site-data.ts:24-29` uses the anon key on the server. Add one line to the plan saying `SUPABASE_SERVICE_ROLE_KEY` is never a Worker secret and that the admin page has no server endpoint. That way a later "save via an API route" change has to justify itself.

**10. [should fix] V-CA08 isn't enforced, and the editor makes the gap reachable.**
`data-validation.md` §4.0 says V-CA08 ("`moved_to` empty unless `moved`") is not enforced. Switching from `moved` back to `active` in the form leaves a stale `moved_to`. Add `alter table public.cafes add constraint cafes_moved_to_only_when_moved check (status = 'moved' or moved_to is null);` in the same migration. Current data satisfies it: every `moved_to` is null.

**11. [should fix] There is no change log.**
§4 (07:63) keeps only `updated_at`/`updated_by`, and both are overwritten. With git no longer holding history (issue 4), add `cafe_changes(id, cafe_id, changed_at, changed_by, before jsonb, after jsonb, submission_id)`, written by the function, admin-only, and with no public grant. It costs about 10 lines of SQL and replaces the diff and rollback that git used to provide.

**12. [nice to have] Make client and DB checks agree, and map errors to fields.**
JS `trim()` strips U+3000, but `btrim()` only strips ASCII space (`cafes.sql:79`). A name that is only `'　'` passes the DB when the RPC is called directly. Use `btrim(name_en, E' 　\t\n')` or a regex check. Map the constraint names in the error to form fields in `cafe-form.ts` (Done when 4).

**13. [nice to have] Admin updates can touch any column of a submission.**
`submissions: admin review` (`accounts.sql:104-107`) allows any column, so a bug could rewrite the sender's `details`. In the function, update only `status, review_note, cafe_id`. A column-level `grant update (status, review_note, cafe_id)` would enforce this, but it would also restrict the sender's own edit policy, so keep the restriction in the function.
