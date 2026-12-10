# CTO review — Plan 10 ("Was it as listed?" on the cafe page)

## Verdict
**Rework (small).** The idea loop holds, and storing answers in Supabase rather than GoatCounter is the right call. The write path needs to change before anything is built. As drafted, the plan's cap turns spam into a lockout, the "nothing about who sent it" line is wrong about what Supabase sees, and the function signature can't deliver the "No → reason" step that Done when 3 asks for. About a day of re-planning fixes all three. The idea itself doesn't change.

## Top 3 objections

**1. The per-cafe cap turns abuse into a lockout, and the direct browser→Supabase call breaks the privacy line.**
Plan line 57 says "at most 30 answers per cafe per 24 hours, extra ones are dropped". Line 105 says "it bounds the damage". It bounds storage, not damage:
- A loop that sends 30 "No" per cafe just after the window opens takes about 40 × 30 = 1,200 RPC calls a day with the public anon key.
- That fills every cap, so every real answer that day is dropped silently. Line 59 says "the 'Thanks' still shows", so nobody notices.
- The founder's dashboard then reads close to 0% "yes" everywhere. The function has nothing to tell an attacker from a visitor.

Privacy: the tap goes from the browser straight to Supabase (line 59). Supabase's API gateway sees, and by default logs, the client IP. The new About line (line 35, "nothing about who sent it") is therefore wrong about the processor. It also contradicts the existing About text (`about.astro:37`): "that request comes from Cloudflare, not from your browser". This would also be the first anon-writable surface in a schema where anon now gets nothing (`20261204000000_accounts.sql:151`).

**Fix:** `output: 'server'` is already on (`astro.config.mjs:12`), so add a same-origin `POST /api/listed` endpoint in the Worker. The endpoint:
- calls `answer_listed` with the same server client `site-data.ts` uses;
- applies a Cloudflare per-IP rate limit (in memory, never stored);
- means Supabase sees only Cloudflare.

It also removes the supabase-js download on tap. The client becomes one `fetch`.

**2. The specified function can't do Done when 3.**
Done when 3 (line 77): "The row is stored on the No tap; the reason is added if they pick one." But `answer_listed(cafe_id, answer, reason)` (line 57) only inserts. To add the reason later, anon would need to update a row. The plan defines no update path, no row handle, and no rule that stops anon from rewriting any row's reason (with a `bigint` identity `id`, anyone can guess the ids).

The client also saves to localStorage first (line 59). Someone who taps No and closes the tab therefore sees "You answered: No" next time (line 34) and can never give the reason.

**Decide one:**
- (i) Insert on the No tap and return a random `uuid` token. Add `add_listed_reason(token, reason)`, allowed only while `reason is null` and within 10 minutes. This adds 2 DB tests.
- (ii) Write nothing on No. Write once on the reason tap, with a fourth button, "Skip" (reason null). If the tab closes before that tap, the answer is lost.

(ii) is simpler. Pick it unless losing those answers is unacceptable.

**3. `listed_as` and the 80% metric measure things the founder can't act on.**
- **Chain stores.** The Doutor migration says "Some stores don't serve espresso, and the official site doesn't say which" (`20261210120000_doutor_espresso.sql:3-4`). Doutor stores ask "Was it as listed: Espresso machine?". A correct "No" there is a store-level exception, which PRD §4 makes a non-goal, so the founder can't fix it. It still counts against the site-wide 80%.
- **Cafes with no espresso rows.** The page shows "No espresso machine" for a cafe with no espresso rows (`map.ts:36`, falls through to `espresso_none`). "Works out `listed_as` itself from the method rows" (line 57) has nothing to work from for these `data_problems` cafes. The plan doesn't say whether the function refuses them or stores null.
- **Cache window.** The page is cached for 60 s (`[id].astro:24`, plus the 60 s Worker cache in `site-data.ts:12`). After a correction, the page can show the old status while the database records the new one.

**Fix:**
- The client sends the status it displayed.
- The function refuses the answer if the displayed status differs from the derived one, or if the cafe has no espresso row.
- Store the two-state value (`machine` / `none`), not the raw code.
- Add `is_chain_store` to the row and split the view by it.

## Other issues
- **Migration order.** `20261210000000_listed_answers.sql` sorts *before* the existing `20261210120000_doutor_espresso.sql`. If Doutor is already applied remotely, `supabase db push` refuses out-of-order files unless you pass `--include-all`. Use a timestamp after the last one at build time. Plans 07 and 09 leave theirs as `*_`. Assign all numbers at merge, not in the plans.
- **"Readable by admins only" is unspecified.** Supabase's default privileges grant anon and authenticated select on new views and execute on new functions. The view needs `security_invoker = true` plus `revoke … from anon, authenticated`. Do not copy the `data_problems` pattern (`cafes.sql:207-208, 247-248`): it grants select to *every* signed-in user. Done when 7 uses the dashboard (service role), so state it plainly: no API role reads answers, admins included. Done when 5 then tests exactly that.
- **Cap race.** Count-then-insert lets concurrent calls go past 30. Add an index on `(cafe_id, created_at)` and accept a small overshoot, or take `pg_advisory_xact_lock(hashtext(cafe_id))`. Also count dropped answers (`listed_drops(cafe_id, day, n)`). Otherwise "no answers" and "capped" look the same.
- **Fixtures.** All 6 sample cafes are `active` (`sample-data.json:60-145`). Done when 1 ("a closed or moved cafe has no question") can't be tested without a fixture change and a `global-setup.ts` crawl. Neither file is in §3. Plans 09 and 11 each add a closed cafe to the same file. Agree on one shared closed cafe and one moved cafe so the three plans don't conflict.
- **Plans 09 and 11 lose their metric source.** Plan 09 measures "visits to `/chains` once analytics is on (F6)". Plan 11 says "GoatCounter counts pages once F6 sets it up". Plan 10 removes GoatCounter from F6 (line 87), so both need another source or need to say "not measured".
- **Shared files.** The cafe page is changed by 07 (Edit link in `.account-actions`), 09 (`chain-note`) and 10 (a new block after `status-hero`). These are different regions, so merges are mechanical. Build the block with tokens and component classes only, so plan 12's token and `.eyebrow` changes don't touch it. `strings.ts` is changed by all five plans; the `listed*` prefix avoids key clashes.
- **Untestable wording.** Done when 2's "nothing about the person" needs a concrete test: the table has exactly these columns, and the function ignores `auth.uid()`. `about.astro:21` (`updated = '2026-12-06'`) must change too.
- **Signal volume.** Assume the §12 target of 100 visits a week. If 20% open a cafe page and 5% of those were actually there and tap, that is about 1 answer a week. That gives 0–1 per cafe for months, so the "short list of cafes to check first" (line 21) won't exist before M2. Site-wide, n ≈ 30 after about six months gives a 95% interval of about ±14 points around 80%. M0 hasn't passed and the PRD now says "focus on the core first". Build this as plumbing for launch day; don't expect a reading from it before then.

## Decisions for me — agree or not
1. **Storage: agree, (b).** But route it through the Worker endpoint (objection 1), not a direct RPC.
2. **Abuse limit: disagree with (a) alone.** The plan claims (b) "needs IP". It only reads it in memory, the same way Cloudflare already does (About line 37). Do (b) plus (a): a per-IP limit at the Worker, the per-cafe cap kept as a backstop, and dropped answers counted.
3. **Question wording: agree, (b).** Use the two-state badge text, which the client also sends to the function (objection 3).
4. **After "No": agree, (b).** Pick the write model (i) or (ii) from objection 2. I recommend (ii).
5. **Store `listed_as`: agree, (a).** Store the two-state value, refuse a displayed/derived mismatch, and flag chain stores.

## What would change my mind
- I'd accept the direct browser RPC if both of these hold: the founder checks the Supabase log explorer and confirms that API logs don't keep the client IP (or rewrites the About line to name Supabase as a recipient), and the cap is raised with drops counted.
- If the founder moves this plan to M2 (after the go rule passes), most of the "Other issues" can wait. Objections 2 and 3 can't: they are spec gaps either way.
