# Plan: Chain guide (F9, SC-06)

Status: draft, waiting for the founder · Evidence: [PRD F9 and SC-06](../prd.md), [reddit-reaction.md](../research/reddit-reaction.md), [chains.md](../research/chains.md) ([A](../research/chains-data-a.md), [B](../research/chains-data-b.md)), [why-these-features.md](../why-these-features.md) row 5

*No real person's name or data in a plan or a prompt.*

## 1. The idea

- **The problem:**
  - A chain store on the site only says "Chain store — information is for the chain as a whole", plus the chain's note. There is no page for the chain itself.
  - So nobody can answer the question the Reddit post asked: "Which coffee chains in Japan actually serve espresso?" The answer exists in our data (Tully's: yes; Doutor: yes, but not at every store), but only one store at a time.
  - The PRD already promises a chain guide (F9, SC-06) and a link "About {chain name}" on each chain store (F3). Neither exists.
  - Only 2 chains are in the database: Tully's and Doutor. The research covers 14 chains. At least 11 of them have stores in the launch area, and 2 more probably do.
- **What it costs:**
  - A visitor who walks past a Starbucks or a Doutor can't check it without finding one of its stores in the list first.
  - The chain research (done 2026-11-27) is mostly unused. One chain row explains many stores at once, which is the cheapest coverage the site has.
  - G3 in the PRD ("every chain with a store in the launch area has a guide entry") is not met.
- **The change:**
  - A list of chains at `/{lang}/chains`, each with the same badge as a cafe: **Espresso machine** / **No espresso machine**.
  - One page per chain at `/{lang}/chains/{chain_id}`: names, website, the badge, the machine type when a source names it, other methods, the note, sources and dates, and its stores in the area.
  - A "Chains" link in the header, and "About {chain name}" on every chain store's page.
- **What gets better:**
  - "Does this chain serve espresso?" has a one-tap answer, in English and Japanese.
  - The guide is something to show in the next Reddit post: the research found people answer from their own experience, and a list gets more votes than a bare question.
  - You would see it as the number of chains with a guide page (2 now, or 4 with decision 1) and as visits to `/chains` once analytics is on (F6).
- **Checked with a real person:** partly. The r/coffeejp post asked exactly this question, and 11 people answered it, naming Starbucks most. Nobody has seen a chain page yet.

## 2. What changes for the user

| Where | Now | After |
|---|---|---|
| Header (every page) | My list · Sign in · 日本語 | **Chains** · My list · Sign in · 日本語 |
| Chain list (SC-06, new) | — | One row per chain: name (EN/JA), badge, number of stores in the area. Sorted by store count, then name. |
| Chain page (SC-06, new) | — | Name (UI language first, the other below), official website, badge, machine type line when known, other methods as chips, the note, each with its source and checked date, the F9 line "This describes the chain as a whole; individual stores are not checked." / 「チェーン全体の情報です。店舗ごとの違いは確認していません。」, then its stores, each linking to its cafe page |
| Chain store page (SC-03) | "Chain store — information is for the chain as a whole: Tully's Coffee. {note}" | The same text and note, plus a link **"About Tully's Coffee"** to the chain page (decision 3) |
| List card (SC-01) | The chain's note | Unchanged |

**Which stores show on a chain page:** active stores only, sorted by station, then name. A chain with no active store in the area is left off the list, and its page still opens with "No stores in the area right now" (so old links don't break).

**The badge** uses the same rule as a cafe (plan 08): any of `espresso_machine`, `espresso_semi`, `espresso_auto` → "Espresso machine"; `espresso_none` → "No espresso machine". The semi/fully automatic line shows only when a source names it (Tully's: semi-automatic).

## 3. Files it touches

| File | Function or section | Add or change |
|---|---|---|
| `src/lib/chains.ts` | `chainStatus(chain)` (machine or none), `chainGuide(chains, cafes)` (active store count, sort, hide chains with none), `chainStores(chainId, cafes, stations)` | Add |
| `src/lib/load-data.ts` | `Chain` gets `checkedAt` (from `chains.checked_at`) | Change |
| `src/lib/site-data.ts` | `COLUMNS.chains` reads `checked_at` | Change |
| `src/pages/[lang]/chains/index.astro` | The chain list | Add |
| `src/pages/[lang]/chains/[id].astro` | The chain page; unknown id → 404, as for cafes | Add |
| `src/layouts/Base.astro` | "Chains" link in the header nav | Change |
| `src/pages/[lang]/cafe/[id].astro` | The `chain-note` paragraph gets the "About {chain}" link | Change |
| `src/i18n/strings.ts` | EN/JA: nav link, list title and intro, store count, the F9 line, "About {name}", "Stores in the area", "No stores in the area right now", "Note checked {date}" | Change |
| `src/lib/codes.ts` | Only with decision 4 (a): `SOURCE_LABELS.cafe_site` EN becomes "Official website" | Change |
| `supabase/migrations/*_chain_data.sql` | Only with decision 1 (b): Starbucks and Blue Bottle rows, their method rows with sources, and their active stores in the area | Add |
| `tests/fixtures/sample-data.json` | A third chain with no active store, and one closed chain store | Change |
| `tests/support/global-setup.ts` | `pathsToCrawl` adds `chains/`, each `chains/{id}/`, and an unknown chain id | Change |
| `tests/unit/chains.test.ts` | Status, store count and sort, chains with no store hidden | Add |
| `tests/site/chains.test.ts` | List page, chain page, 404, header link, "About" link on a chain store | Add |
| `docs/prd.md` | §7 SC-06 and §8 F9: the list shows the store count; a chain with no store is hidden but its page opens. §16 M1 note. | Change (text only) |
| `docs/why-these-features.md` | Row 5: plan 09 | Change (text only) |

The chain page reuses `EspressoBadge`, `MethodList` and `MACHINE_DETAIL` as they are. It does not share code with the cafe page's status block, so the cafe page changes in one place only.

## 4. Done when

*Draft for the founder to edit.*

1. When anyone taps "Chains" in the header, on any page and in either language, it should open `/{lang}/chains`.
2. When the chain list opens, each chain with an active store in the area should show its name in both languages, the badge, and its store count. Chains are sorted by store count, then by name in the UI language.
3. When a chain page opens, it should show both names, the official website, the badge, the semi/fully automatic line only when a source names it, other methods, the note, and the F9 line. Each method shows its source label, link and checked date, as on a cafe page.
4. When a chain page lists its stores, each store should link to its cafe page. Closed and moved stores are not listed.
5. When a chain has no active store in the area, it should not be on the list, and its page should say "No stores in the area right now".
6. When someone opens `/{lang}/chains/no-such-chain`, they should get the 404 page.
7. When someone opens a chain store's page, it should show "About {chain name}" linking to that chain's page. The chain's methods still show on the store's page, as now.
8. When the page is in Japanese, every new label should be in Japanese, and the language switch should go to the same chain page in English.
9. With decision 1 (b): when the data is loaded, Starbucks and Blue Bottle should be on the list with their stores, and `data_problems` should have no row for them.
10. Test count before: 73 (53 + 20 DB). Test count when done: about 80 (60 + 20 DB): 3 unit tests and 4 site tests added. The existing DB test that checks `data_problems` covers new chain rows, so no DB test is added.

## 5. Not in this plan

- Chains with no store in the launch area (% Arabica, Verve). The PRD keeps them for Later.
- Store-by-store exceptions, such as Starbucks Reserve with a semi-automatic machine. Still a PRD non-goal (§4).
- A chain filter on the list. Chain vs. independent is not a main axis (§5).
- Editing chains in the admin editor. Plan 07 leaves them in the dashboard.
- The chain name on the list card (PRD §7). The card keeps the chain's note for now.
- A "Which Japanese chains make espresso?" article (PRD §16 growth). The chain list is its first draft.
- The other researched chains (Excelsior, Komeda, Veloce, Pronto and the rest). They go in a data plan of their own (decision 1).

## 6. Decisions for me

1. **Which chains go in with the pages?**
   - (a) Only the 2 already in the database (Tully's, Doutor).
   - (b) Those 2, plus Starbucks and Blue Bottle: high confidence in the research, many stores in the area, and Starbucks was the chain named most on Reddit.
   - (c) All researched chains with stores in the area (about 13).
   - Recommendation: (b). A guide without Starbucks doesn't answer the question people asked. (c) includes 3 low-confidence chains (Veloce, Pronto, Crié) and many store locations to check, which is a plan of its own.
2. **What does the chain list show on each row?**
   - (a) Name, badge, and the number of stores in the area.
   - (b) Name and badge only.
   - Recommendation: (a). The list is sorted by store count already, so showing the number explains the order.
3. **What happens to the chain note on a chain store's page?**
   - (a) It moves to the chain page; the store page shows only "About {chain}".
   - (b) The store page keeps the note and adds the link.
   - Recommendation: (b). Doutor's note (espresso on the menu, but not at every store) answers a real question at the store itself. *If you pick (a), the §2 row changes: the note moves to the chain page.*
4. **The source label for a chain's own website.** Today `cafe_site` reads "Cafe website" in English, which is odd for Starbucks.
   - (a) Change the English label to "Official website" everywhere (the Japanese is already 公式サイト).
   - (b) Keep it.
   - Recommendation: (a). One string, and it reads right for cafes too.
5. **A chain with no store in the area: list it or not?**
   - (a) Hide it from the list; its page still opens.
   - (b) List it with "0 stores".
   - Recommendation: (a). The PRD scope is chains with a store in the area, and a page that opens avoids broken links when the last store closes.
