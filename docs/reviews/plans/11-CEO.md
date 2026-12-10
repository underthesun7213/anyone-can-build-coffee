# CEO review — Plan 11 (Share a list of cafes with a link)

## Verdict
**Defer.** The build is small and well scoped. The problem is that it is aimed at the wrong user, it sits in the wrong milestone, and nobody could tell whether it worked. Every hour spent on it now comes out of the work that decides whether there will be a launch at all. Park it until M0 passes. If you build it anyway, cut it to the version described under "What would change my mind".

## Top 3 objections

**1. It serves the layer §3 says not to target yet.**
§1 says "A coffee person plans a cafe-hopping day and wants to send the plan to a friend who is coming along." PRD §3 puts that person in the wider layer: "This layer also includes cafe hoppers (カフェ巡り)". It then says: "**Focus for now: the core.** ... The wider layer is not targeted until the core is proven." The core is espresso regulars, often visitors from abroad, whose problem is "where can I get espresso *near here*". That is one cafe, found in the moment, not a 5-stop itinerary sent to a friend. The plan admits this: "Nobody in the Reddit threads asked to share a list. This is the weakest-evidenced feature so far." TEMPLATE.md says "If a step does not hold, go back to the first." By the plan's own account, the "Checked with a real person" step does not hold. *Decide:* is there a core-user story for sharing, written as a quote from an espresso regular? If not, does the plan wait?

**2. It is an M2 feature, and M2 is gated on an M0 that has not passed.**
PRD §16 lists "M2 | F7; launch posts" and says "M2 (public launch) starts only after M0's go rule passes". §14 runs M0 in parallel with **M1**, not M2. The status table reads: interviews "**Read as not passed**", list test "Not started", names "Not started", Ask Maps "not run". There are about 13 draft plans, and none of them moves the go rule. The interviews with espresso regulars ("the next interviews recruit them", §21 #3) and the 4-week list test are the critical path. The list test is the longest item because of its fixed 4-week window. The PRD has no hour budget ("No fixed time budget"), so the cost here is calendar time: each week the list test hasn't started moves the earliest possible launch back a week. I estimate the plan at 6–10 h: 13 files, about 6 tests, new EN/JA strings, closed/moved rendering. That is enough to run the list test and recruit 3 espresso regulars. *Decide:* does F7 stay in M2, as the PRD says?

**3. "Best way to spread for free" is an assumption the plan can't measure, and sign-in makes it expensive.**
§1 says "The site loses its best way to spread for free" and "You would see it as visits to `/list` pages (GoatCounter counts pages once F6 sets it up)." Plan 10 builds F6 on Supabase and puts "GoatCounter or any other analytics" under *Not in this plan*. So no plan sets up page analytics, and `/list` visits can't be seen. The loop also has a steep entry cost. Decision 1(a) requires the sender to sign in with Google. Plan 05's build note says Save exists only on the cafe page, not on list rows. Sharing 5 cafes therefore takes roughly sign-in (3 taps) + 5 × (open, Save, back) + My list + Share ≈ 20 taps. Pasting 5 cafe URLs into a chat, which works today with no account, takes about 10. Rough numbers at the §12 month-3 target of 100 weekly visits: assume 5% sign in, 20% of those share, each to 2 friends. That gives about 2 visits a week, roughly 2% of traffic, and nobody can measure even that. *Decide:* accept "growth loop" as an unmeasured assumption, or name a measurement before building.

## Other issues
- **Done-when #2 can't pass on SC-04.** "the page should say that only 20 were shared". The shared page only sees the ≤ 20 ids in the URL, so it cannot know there were more. §2 puts the message on My list ("Share uses the first 20, and says so"). Rewrite #2 to say *My list* shows the note.
- **Done-when items without tests.** The 3 site tests cover "SC-04 order, notices, skipped note, empty state, no Supabase code loaded; My list has the Share button". #1 (clipboard and the manual-copy fallback), #2 (the 20 note) and #8 (EN/JA keeps `?c=`) have no test listed. The test count of "about 79" is likely low.
- **The moved notice puts a link inside a link.** `CafeCard.astro` is a single `<a class="cafe-card">` ("The whole row is one link"). §2 wants "This cafe has moved' and a link to the new entry" inside the card. Nested `<a>` is invalid HTML. Plan 05 hit the same issue ("a button can't sit inside a link").
- **Closed/moved rendering is built here before the cafe page has it.** `index.astro` says "Closed and moved cafes are handled in a later plan", and why-these-features row 2 lists the notices as not done. `my-list.ts` already skips non-listed ids, so a fresh link never contains a closed cafe. The notices only matter for old links, but a day plan is used within a day. Either drop the notices to "skipped" or wait for the F3 plan and reuse it.
- **"One link carries a whole day's plan" overstates it.** The order is newest-saved-first, and there is no reorder (§5). The link order is the order the cafes were saved in, not a route the sender planned.
- **File collisions with other drafts.** `CafeCard.astro`: plan 12 removes the "→" and recolours badges, and this plan adds a greyed `notice`. `Base.astro`: plan 09 adds a nav link, plan 12 the name, this plan `noindex`. `sample-data.json` and `global-setup.ts`: plan 09 adds a closed chain store and this plan adds a closed and a moved cafe. Plans 09, 10, 11 and 12 all say "Test count before: 73", so whichever merges second has the wrong number. Set a merge order.
- **Spot-check of files: they exist as named.** I opened `my-list.astro`, `client/my-list.ts` (which does order by `created_at` descending), `CafeCard.astro`, `Base.astro` (has `rest`), `site-data.ts` (`getSiteData`), `strings.ts`, `global-setup.ts` and `sample-data.json`. `share.ts` and `list.astro` are new, as stated.
- **The PRD edit must also drop "No names or accounts in v1" from F7.** With 1(a), sharing needs an account. §3 lists "F7 and SC-01" but not this line.

## Decisions for me — agree or not
1. **Share from My list (a): agree, if it is built.** It is far cheaper than (b). But record it as a trade: it adds the sign-in step from objection 3 and contradicts F7's "No ... accounts".
2. **Newest-first (a): agree.** It needs no code. Remove the "day's plan" wording, or add reorder later if anyone asks.
3. **Cap at 20 (a): agree.** Move the note to My list (see Done-when #2).
4. **No distance (a): agree.** Note it as a change to F7 ("with distance if they allow location").
5. **`noindex` (a): agree.** Every page is a near-duplicate of the same cafes.

## What would change my mind
- M0 passes, or at least one espresso regular in the next interviews says, unprompted, that they send cafe lists to someone.
- The share link is used **as the M0 list-test instrument**. The founder builds the list and posts one `/list?c=` link in one community for 4 weeks, in place of a Google My Maps list. That would make it core work. It needs a way to count opens first (a Worker log or a Supabase counter), because plan 10 provides none.
- A cut-down version of about 2 h: `parseShareIds`, the `list.astro` page with active cafes only, unknown ids skipped, and the Share button. Closed/moved notices wait for the F3 plan.
