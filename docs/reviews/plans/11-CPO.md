# CPO review — Plan 11 (Share a list of cafes with a link)

## Verdict
**Defer.** The plan is a growth feature for the layer the PRD has just said not to target. It is scheduled in M2, which waits for an M0 go rule that has not passed, and it has no evidence and no working way to measure it. If the founder builds it anyway, three defects need fixing first: the language-switch link breaks, the "moved" link sits inside another link, and closed cafes are handled differently on the sender's and the recipient's side.

## Top 3 objections

**1. It serves the wider layer, before the core is proven.**
§1 names the user as "a coffee person [who] plans a cafe-hopping day and wants to send the plan to a friend." PRD §3 puts "cafe hoppers (カフェ巡り) and visitors planning coffee stops" in the **wider** layer and says: "The wider layer is not targeted until the core is proven." The plan admits the gap: "Nobody in the Reddit threads asked to share a list. This is the weakest-evidenced feature so far, which is why the PRD put it in M2." PRD §16 starts M2 "only after M0's go rule passes." §14 shows interviews "Read as not passed", the list test "Not started", and unprompted requests at 0.

The core user is an espresso regular hunting for one shot near where they are standing. A list of 5–10 cafes sent to a friend is not that job. The plan never says how sharing helps that person find espresso. As written, the idea loop holds for a user the PRD has parked, not for the core user. The decision for the founder is simple: does F7 wait for M0's go result, yes or no?

**2. "What gets better" can't be measured by anything planned.**
Line 23 says: "You would see it as visits to `/list` pages (GoatCounter counts pages once F6 sets it up)." But plan 10 moves F6 to a Supabase table and lists "GoatCounter or any other analytics" under §5 *Not in this plan*. Plan 10 also says: "no analytics at all." So if both plans are accepted as drafted, no plan sets up the page counts this plan relies on. Plan 11 also excludes "Share counts in analytics." The feature's only purpose is to spread the site, and the founder would never learn whether a single link was opened. A growth bet with no way to read the result should not be built ahead of features for the core user.

**3. The bilingual promise is broken in two places.**
- **The recipient gets the sender's language.** The link is `/{lang}/list?c=…`, so a Japanese friend opening an English sender's link sees English. The plan says "may not read the same language" is part of the problem, yet nothing picks the language for the recipient. The root redirect (`pickLanguage`, PRD §10) only runs on `/`. A language-free `/list?c=…` that redirects like `/` would actually solve the stated problem.
- **The language switch breaks the list.** The plan passes `rest="list/?c=…"` to `Base`. `Base` builds the switch with `langPath` → `withBase`, which adds `/` to anything not ending in `/`. So `list/?c=a,b` becomes `…/list/?c=a,b/`. The last id becomes `b/`, which isn't slug-shaped, so `parseShareIds` drops it without a note. Done when 8 ("the same cafes should show, in the same order") fails with the code as it is. Neither `src/lib/lang.ts` nor the `withBase` change is in the files list.

## Other issues
- **A link inside a link.** `CafeCard` is one `<a>` (its comment says "The whole row is one link"). The plan's moved notice needs "a link to the new entry" inside that card. That is invalid HTML, and plan 05 already ran into it: "a button can't sit inside a link." Either the moved card links to the new entry as a whole, or the notice goes outside the card.
- **Closed cafes behave one way for the sender and another for the recipient.** `cafeIndex` keeps only `status === 'active'`, and `my-list.ts` skips the other ids. So a saved cafe that closes quietly disappears from the sender's My list, while the recipient sees it greyed with "This cafe has closed." The sender gets no notice at all.
- **A closed card opens a page that doesn't say closed.** `cafe/[id].astro` has no closed or moved handling (why-these-features: "Not yet: … closed or moved notices"). Tapping the greyed card opens a normal-looking cafe page. That page needs F3's closed and moved notices first, and it isn't in the files list.
- **Stale facts.** Cards show the badge but no checked date, and the 12-month stale note (§6) is only on the detail page. A list sent today and opened months later shows current data, which is good, but it gives the recipient no hint of how old each fact is. That matters more on a page meant for planning a trip.
- **Privacy.** The link holds only ids, so no person's data is in it, which is good. But the plan says nothing on whether a future analytics tool would record the full `?c=` query, and the About page's "stored nothing about you" line isn't reviewed.
- **The test crawl breaks on Windows.** `fileFor` turns `/en/list/?c=…` into a file name containing `?`, which Windows doesn't allow. The founder's machine runs Windows. `global-setup.ts` needs a mapping from query to file name, not only "Crawl `/en/list/?c=…`."
- **Done when items that can't be tested.** Items 1 and 2 (clipboard, "Link copied", text-field fallback, "only 20 were shared") are browser behaviour. The site tests read saved HTML, so the planned test is only "My list has the Share button." Item 2 also doesn't say which page shows the "only 20" message. It reads as the shared page, but §2 puts it on My list.
- **Test counts clash.** Plans 09, 10, 11 and 12 all say "before: 73". Plan 07 says 72. Whichever plan merges second has the wrong numbers.
- **Conflicts with other plans.** Plans 09 and 11 both add a closed cafe to `sample-data.json` and both change `global-setup.ts`. Plan 12 changes `CafeCard` (drops "→", new badge tokens), and plan 11 adds a greyed state that needs those tokens. Plan 12's name change also changes the shared page's `<title>`. The build order isn't stated.
- **The PRD edit is bigger than the plan says.** F7 also says the recipient sees "distance if they allow location". Decision 4 drops that, but §3's `docs/prd.md` row lists only F7, SC-01 and a decisions row. The F7 distance sentence needs changing too.

## Decisions for me — agree or not
1. **Share from My list (a): agree, with a caveat.** It is much less to build than (b). But it means the sharer must sign in with Google, and the plan should say plainly that sharing is for signed-in people only. Without sign-in, the existing filter URLs (F2) are the no-cost way to share.
2. **Newest saved first (a): disagree.** The recipient page promises "in that order", but newest-first reverses the order a person saved their plan in. Take (b) and switch My list to ascending too: one argument in `.order('created_at', …)`. Or drop the claim that order means anything.
3. **Limit of 20 (a): agree.** 20 slugs of about 25 characters each is about 500 characters, which is fine in chat apps. Say on which page the "first 20" message appears.
4. **No distance (a): agree.** Update F7 in the PRD to match.
5. **`noindex` (a): agree.** Also leave out `<link rel="alternate" hreflang>` on these pages, since Base adds it to every page.

## What would change my mind
- M0's go rule passes, or at least one espresso regular in the next interviews describes sending cafes to someone as part of finding espresso.
- A plan that sets up page counts is accepted (plan 10 rules GoatCounter out), so `/list` opens and new visitors who land there first can actually be counted.
- The plan is reframed around the core user, for example a visitor sending "espresso near our hotel" to a travel partner, with the language chosen for the recipient through a language-free `/list?c=…`.
- The switch bug, the link inside a link, and the closed-cafe gap on the sender's side are fixed in the plan, and the cafe page's closed and moved notices are added to its files.
