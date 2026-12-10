# Plan: Share a list of cafes with a link

Status: draft, waiting for the founder · Source: [PRD §7 SC-04, §8 F7, §10, §16 M2](../prd.md), [why-these-features.md](../why-these-features.md) row 10 · Builds on [plan 05](05-accounts.md) (My list)

*No real person's name or data in a plan or a prompt.*

## 1. The idea

- **The problem:**
  - A coffee person plans a cafe-hopping day and wants to send the plan to a friend who is coming along.
  - Today they can save cafes to My list, but only they can see it. To share it, they copy cafe links one by one, or send screenshots.
  - The friend may not have an account, and may not read the same language.
- **What it costs:**
  - The plan lives in a chat as loose links. The friend can't see at a glance which cafes have an espresso machine.
  - The site loses its best way to spread for free: one person sending it to another. The PRD names shareable lists for cafe-hopping days as one of its growth ideas (§16).
- **The change:**
  - On My list, a **Share** button makes one link, `/{lang}/list?c=id1,id2,…`, from the saved cafes in their order, and copies it.
  - Anyone who opens the link sees those cafes as a read-only list, in that order, with no sign-in.
  - This replaces the PRD's "Select" mode on the home list. My list already is a set of cafes the person chose, so the only new part on the sender's side is one button.
- **What gets better:**
  - One link carries a whole day's plan, in English or Japanese.
  - The friend sees the espresso badge first on every cafe, and which ones have closed or moved since.
  - You would see it as visits to `/list` pages (GoatCounter counts pages once F6 sets it up), and as new visitors who arrive there first.
- **Checked with a real person:** not yet. The cafe-hopping day comes from the PRD's growth list, not from someone asking for it. Nobody in the Reddit threads asked to share a list. This is the weakest-evidenced feature so far, which is why the PRD put it in M2.

## 2. What changes for the user

| Where | Now | After |
|---|---|---|
| My list (SC-07) | Saved cafes, each with "Remove" | Same, plus a **Share** button above the list. It copies the link and says "Link copied". With no saved cafes, there is no button. |
| Shared list (SC-04), new page `/{lang}/list?c=…` | — | Title "A shared list of cafes", the cafes as list cards (same card as the home list), in the link's order. No sign-in, no save or remove buttons. |
| A closed cafe on SC-04 | — | Stays in its place, greyed, with "This cafe has closed". |
| A moved cafe on SC-04 | — | Stays in its place, with "This cafe has moved" and a link to the new entry. |
| An unknown id in the link | — | Skipped. One note under the title: "1 cafe is no longer listed." |
| A link with no known cafes, or no `c=` | — | "This list is empty" and a link to the home list. |
| EN / JA switch on SC-04 | — | Keeps the same `?c=` list. |

**Limit:** the link holds up to **20 cafes** (PRD F7). If My list has more, Share uses the first 20, and says so.

**Order:** the order on My list, which is newest saved first (decision 2).

## 3. Files it touches

| File | Function or section | Add or change |
|---|---|---|
| `src/lib/share.ts` | `parseShareIds(query)`: split on commas, keep slug-shaped ids only, drop repeats, stop at 20. `shareLink(origin, base, lang, ids)`. | Add |
| `src/pages/[lang]/list.astro` | SC-04. Rendered on request: reads `?c=`, looks each id up in `getSiteData()`, draws active cafes with `CafeCard`, closed and moved ones with their notice, counts the skipped ones. Passes `rest="list/?c=…"` to `Base` so the language switch keeps the list. `noindex`, since every link is a different page. | Add |
| `src/layouts/Base.astro` | An optional `noindex` prop that adds `<meta name="robots" content="noindex">` (decision 5) | Change |
| `src/components/CafeCard.astro` | An optional `notice` prop ("closed" / "moved" + link) that greys the card | Change |
| `src/pages/[lang]/my-list.astro` | The Share button and its "Link copied" line, hidden until there is a list | Change |
| `src/client/my-list.ts` | Build the link from the shown rows with `shareLink`, copy it with `navigator.clipboard`. If copying fails, show the link in a text field to copy by hand. | Change |
| `src/i18n/strings.ts` | EN/JA: Share, Link copied, first 20 only, shared list title, closed, moved, "{n} cafe(s) no longer listed", empty list | Change |
| `tests/fixtures/sample-data.json` | One closed cafe and one moved cafe (moved to an existing sample cafe) | Change |
| `tests/support/global-setup.ts` | Crawl `/en/list/?c=…` and `/ja/list/?c=…` with a known order, one closed, one moved and one unknown id; and one with no `c=` | Change |
| `tests/unit/share.test.ts` | `parseShareIds` and `shareLink` | Add |
| `tests/site/share.test.ts` | SC-04 order, notices, skipped note, empty state, no Supabase code loaded; My list has the Share button | Add |
| `docs/prd.md` | F7 and SC-01: share from My list instead of the Select mode; SC-04 unchanged; a new founder-decisions row | Change |
| `docs/why-these-features.md` | Row 10 points to this plan | Change |

No database change. `saved_cafes` stays as it is, and the shared list stores nothing: the link is the list.

## 4. Done when

*Draft for the founder to edit.*

1. When a signed-in person with saved cafes presses Share on My list, it should copy a link `/{lang}/list?c=…` with their cafes in the order shown, and say "Link copied". When copying isn't allowed, it should show the link to copy by hand.
2. When My list has more than 20 cafes, the link should hold the first 20, and the page should say that only 20 were shared.
3. When anyone opens the link, signed in or not, it should show the cafes as list cards in the link's order, each with "Espresso machine" or "No espresso machine" first. No sign-in or Supabase code should load on that page.
4. When a cafe in the link has closed, it should stay in its place, greyed, with "This cafe has closed". When it has moved, it should say "This cafe has moved" with a link to the new entry.
5. When the link has ids that aren't in the data, they should be skipped, with one note: "1 cafe is no longer listed." (or the right number), in English and Japanese.
6. When the link has repeats, ids that aren't slug-shaped, or more than 20 ids, repeats and bad ids should be dropped and only the first 20 used. The page should never fail because of what is in `c=`.
7. When the link has no cafes left to show, the page should say the list is empty and link to the home list.
8. When the person switches EN / JA on the shared list, the same cafes should show, in the same order.
9. Test count before: 73 (53 site and unit + 20 DB). Test count when done: about 79 (59 + 20 DB): about 3 unit tests for `share.ts` and 3 site tests for SC-04 and the Share button. No DB tests change.

## 5. Not in this plan

- The "Select" mode on the home list (PRD F7 as first written). Decision 1.
- Reordering My list. A person who wants a different order removes and saves again. Drag to reorder can come later if anyone asks.
- Distance on the shared list. Cards show the station; distance can come with a "Near me" button later (decision 4).
- A name or note on the list ("Saturday in Harajuku"). That needs storing, and the PRD says no names in v1.
- Saving cafes from a shared list into the friend's own My list. Each card opens the cafe page, which already has Save.
- A short link or a stored list in the database.
- Share counts in analytics. Page visits come with F6's GoatCounter plan.

## 6. Decisions for me

1. **Where does a person make the link?**
   - (a) A Share button on My list. Sharing needs sign-in; opening the link doesn't.
   - (b) A "Select" mode on the home list, as the PRD wrote it: checkboxes on cards, a counter, a share bar. No sign-in.
   - (c) Both.
   - Recommendation: (a). It adds one button to a page that already holds a chosen set of cafes. (b) adds checkboxes, a counter, a limit and a bar to the busiest screen, next to the map, filters and sort.
2. **What order does the link use?**
   - (a) The order on My list: newest saved first.
   - (b) Oldest saved first, which is closer to the order a person planned in.
   - Recommendation: (a). The link then matches what the sender sees on screen, and no code changes on My list.
3. **More than 20 saved cafes?**
   - (a) Share the first 20 and say so.
   - (b) No limit.
   - Recommendation: (a). The PRD's limit keeps the link short enough for chat apps, and a day of cafe-hopping is well under 20.
4. **Distance on the shared list?**
   - (a) Not in this plan. Cards show the station.
   - (b) A "Near me" button that adds distance, as on the home list.
   - Recommendation: (a). The PRD asks for distance "if they allow location", but a friend planning from home doesn't need it, and the home list's location code is tied to that page.
5. **Can the shared list show up in search engines?**
   - (a) No: `noindex` on every `/list` page.
   - (b) Yes.
   - Recommendation: (a). Each link is a different mix of the same cafes, so search engines would see near-duplicate pages.
