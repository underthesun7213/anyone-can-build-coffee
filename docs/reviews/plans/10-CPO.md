# CPO review — Plan 10 ("Was it as listed?" on the cafe page)

## Verdict
**Approve with changes.** It is small, uses what already exists, and it is the only accuracy signal the PRD has left (§20 #2). As written, though, the question asks something different from what the status means. The "No" path has a storage gap. And the metric it feeds can't tell a wrong listing from no visitors, a skewed cafe or a chain-store difference. Fix the wording, the "No" flow and the metric definition before building.

## Top 3 objections

**1. The question asks about a machine, but the status is about the menu.**
§5 says what counts is whether the cafe "**serves espresso or an Americano**". A cafe that makes lattes on a machine but has no espresso or Americano is `espresso_none` (§5, §21 #2). The plan asks "Was it as listed: **Espresso machine**?" and offers the reasons "No espresso machine / **They have one**". So:
- At a latte-only cafe listed "No espresso machine", a visitor sees a machine and taps No → "They have one". By the words on the screen that answer is right. By the PRD rule the listing is right. The founder gets a false "wrong" signal.
- At a Doutor store, the chain note says some stores don't serve espresso, but every store has machines for lattes. A visitor who was refused an espresso there may still tap Yes, because there was a machine.

Decision 3's reason for (b) is to make "the 80% metric about the espresso status". With this wording it measures whether a machine was visible, which is not the fact on the page. The question has to ask about the drink, for example "Could you order an espresso or Americano here?", with the badge kept as context.

**2. A "No" changes nothing: not the fact, not its date, not what the next visitor sees.**
The plan ends at a dashboard view. Under the PRD, a "No" can't become a correction:
- §6 and §20 #1 require a link for every source. A tap has no link, and the founder doesn't visit. So "No espresso machine ×3" can't change a status, and "Not in this plan" confirms answers never do.
- The view shows yes, no, share and the last answer. It doesn't order cafes, doesn't show when the "No"s arrived relative to `checked_at`, and doesn't notify anyone. The "short list of cafes to check first" in §1 doesn't exist anywhere in §3.
- It doesn't say whether a run of "Yes" or "No" answers affects the shown "Checked {date}" or the 12-month stale note. Presumably it doesn't, but the plan should state that, and state that a "Closed" answer doesn't hide the cafe either.

So the loop that §1 promises (wrong status → founder finds out → fixes it) depends on the founder opening the dashboard and then finding a source. That is the same work as the monthly re-check §20 #2 removed. At minimum the plan needs:
- a rule for what the founder does, for example "2+ status/closed 'No's since `checked_at` → re-search within 7 days";
- a view column for answers since `checked_at`, so that check takes one query.

**3. The metric can't be read: no denominator, no minimum, and chain stores mixed in.**
- **No minimum count.** There are no visitors before M2, and M2 is gated by an M0 that hasn't passed (§14). At 5 answers, one "No" moves the share by 20 points. The plan needs a minimum before the share is read, for example 5 per cafe and 30 site-wide.
- **No denominator.** The plan removes GoatCounter and adds no visit count, so "0 answers" can't be told apart from "0 visitors". The response rate, which is the first thing to know about a new prompt, can't be measured.
- **Chain stores pull the number down.** A "No" at one Doutor store is a store-by-store difference, which §4 says the site won't fix. It still counts against the site-wide 80%.
- **"Something else" counts as a "No".** It has no text, and by the plan's own decision 3 it isn't about the espresso status, yet it still lowers the share.

The site-wide share should count only `reason in (status, closed)` as "No", and report independent cafes and chain stores separately.

## Other issues
- **The "No" flow can't be built as specified.** Done when 3 says "The row is stored on the No tap; the reason is added if they pick one." The only function is `answer_listed(cafe_id, answer, reason)`, and anon has no update access. Adding a reason later needs a second, anonymous update path that §3 doesn't define. A simpler option: make the reasons the buttons themselves ("Yes" · "No espresso" · "Closed" · "Something else"), so each answer is one tap and one row.
- **The cap protects volume, not the signal.** 30 answers per cafe per 24 h is far above any real traffic, which is likely under one answer a day per cafe. One script can post 30 "No"s a day per cafe and own the number. It can also post 30 "Yes"s first and block every real answer until the next day. Cut the cap to about 5, add a site-wide daily cap, and show daily counts in the view so a burst is visible.
- **The stored answer outlives the status.** `storageKey(cafeId)` ignores `listed_as`. After the founder corrects a cafe, a returning visitor still sees "You answered: No" and can't answer about the new status. This is the same issue decision 5 fixes on the server side.
- **The view contradicts decision 5.** Decision 5 keeps `listed_as` so that old "No"s don't count against a corrected status. The view's "per cafe: yes, no, share" doesn't say it filters to the current `listed_as`. It has to.
- **The privacy text becomes untrue in two places.** The tap calls Supabase from the browser, but `about.astro` says the cafe-data request "comes from Cloudflare, not from your browser". So Supabase sees the visitor's IP in its logs, and "nothing about who sent it" needs qualifying. The "We store nothing about you" sentence must change, not just get one line added next to it. Its `updated` date also needs changing.
- **Done when 1 can't be tested as listed.** Every cafe in `tests/fixtures/sample-data.json` is `active`, and the cafe page doesn't yet treat closed cafes differently. The fixture isn't in §3. Plans 09 and 11 each add a closed cafe to the same file, so this plan should say which one it waits for.
- **It conflicts with plans 09 and 11.** Plan 09 measures success by "visits to `/chains` once analytics is on (F6)". Plan 11 says "GoatCounter counts pages once F6 sets it up". This plan removes analytics from F6 entirely. So both metrics now belong to no plan.
- **Shared files.** `cafe/[id].astro` is edited by 07 (Edit link in `account-actions`), 09 (`chain-note` link) and 10 (a new block between the status and actions). `strings.ts` is edited by 07, 09, 10, 11 and 12. Plan 12 restyles tokens and `.eyebrow`, but this block names no tokens or design-system pattern. Every plan claims "before: 73", while plan 07 says 72. Write test counts as "+N" instead.
- **Failed calls disappear silently.** "A failed call is logged and the 'Thanks' still shows", and localStorage is written first. A failed call is therefore lost for good, and nobody sees the log.

## Decisions for me — agree or not
1. **Storage (b): agree.** Condition: fix the About page text (above). Consider a plain `fetch` to the RPC endpoint instead of loading the full auth client for an anonymous tap.
2. **Abuse (a): agree with the approach, disagree with the number.** Use 5 per cafe per day, plus a site-wide cap and daily counts in the view.
3. **Wording (b): agree with a status-specific question, disagree with the wording.** Ask about the drink (§5 rule), not the machine.
4. **After "No" (b): agree with collecting a reason, disagree with the two-step storage.** Make it one tap. Exclude "Something else" from the share, or drop it.
5. **`listed_as` (a): agree.** Also filter the view by it and add it to the localStorage key.

## What would change my mind
- **To defer instead:** if the founder doesn't commit to a check rule for "No"s (objection 2), the feature only collects numbers nobody acts on. Then build it at M2 together with a visit count, not now.
- **To approve as is:** 3–5 espresso regulars (the §3 core, still not interviewed) are shown the block on a phone after a cafe visit. Most of them tap without prompting, and read "Espresso machine?" as "could I get espresso?". That would show the wording works and that people answer.
