# Plan: "Is there an espresso machine?" as the main question

Status: built 2026-12-08 (founder: "Yes, use them") · Founder direction (2026-12-07): "반자동 전자동이고 자시고 '에스프레소 머신' 이라는 거" · Evidence: [PRD §2](../prd.md), [reddit-reaction.md](../research/reddit-reaction.md), [cafe-data/README.md](../research/cafe-data/README.md) (PRD §14 test 2)

*No real person's name or data in a plan or a prompt.*

## 1. The idea

- **The problem:**
  - The site asks one question first: is the espresso semi-automatic or fully automatic? The status codes, the badge, the map colours and the first filter all hang on it.
  - The people looking for espresso don't ask that question.
    - The r/coffeejp post asked which chains serve espresso. 11 people answered, and every answer was about where you can get espresso at all. Nobody mentioned semi vs fully automatic.
    - The same was true in 9 earlier threads.
  - The web rarely says which kind of machine a cafe has.
    - In the launch area, 11 independent cafes clearly serve espresso. No page says which machine they use.
    - Because a cafe can only be listed with a status, those 11 are left off the site.
- **What it costs:**
  - The list has 5 independent cafes instead of 16.
  - The cafes most worth listing, the ones that do serve espresso, are exactly the ones left off.
  - The first filter ("Hand-made espresso only") answers a question nobody asked.
- **The change:**
  - The main question becomes **"Can I get espresso made on an espresso machine here?"** with the answer yes or no.
  - Semi-automatic and fully automatic stay as a detail on the cafe page, shown only when a source says which.
  - The 11 cafes that serve espresso with no named machine are added as "yes".
- **What gets better:**
  - The list roughly triples in the launch area.
  - The first filter matches what people ask.
  - You would see it as the number of active independent cafes with an espresso status: 5 now. And as the `data_problems` view staying empty while cafes are added.
- **Checked with a real person:** partly. The 11 people who answered the Reddit post asked about espresso yes or no, not about the machine type. Nobody has seen the new screen yet.

## 2. What changes for the user

| Where | Now | After |
|---|---|---|
| Badge on a card (SC-01) and on a cafe page (SC-02) | Semi-automatic / Fully automatic / No espresso machine | **Espresso machine** / **No espresso machine** |
| Cafe page detail | — | Under the badge, when known: "Semi-automatic (barista-pulled)" or "Fully automatic (push-button)", with its source |
| Map markers (F10) | 3 colours | 2 colours: machine, no machine |
| Filter bar (F2) | "Any espresso" / "Hand-made espresso only" | One toggle: **"Serves espresso"** |
| Send a cafe (SC-08) | Pick one of 3 statuses | "Can you get espresso here?" Yes / No / Not sure |
| Chain guide (SC-06) | Status per chain | Same badge; the machine type stays in the chain's note |

**Labels:**

| Code | EN | JA |
|---|---|---|
| `espresso_machine` (new) | Espresso machine | エスプレッソマシンあり |
| `espresso_semi` | Espresso machine · semi-automatic | エスプレッソマシンあり・セミオート |
| `espresso_auto` | Espresso machine · fully automatic | エスプレッソマシンあり・全自動 |
| `espresso_none` | No espresso machine | エスプレッソマシンなし |

The badge shows the first part only ("Espresso machine"). The detail line shows the part after the dot.

**What counts as "yes":** the cafe sells espresso or an Americano made on an espresso machine. The PRD §5 rule stays: a latte or café au lait alone doesn't make a "yes". Under this rule Doutor stays `espresso_none` (decision 3).

## 3. Files it touches

| File | Function or section | Add or change |
|---|---|---|
| `supabase/migrations/*_espresso_machine.sql` | Allow `espresso_machine` in the `methods` check and in `submissions_espresso`. `check_method_rules`: `espresso_machine` never with a known type, and `espresso_none` never with any machine. | Add |
| `supabase/migrations/*_espresso_cafes.sql` | The 11 cafes below, with `espresso_machine`, sources, coordinates and notes | Add |
| `src/lib/codes.ts` | `espresso_machine` in `METHOD_GROUPS.espresso`; labels; `hasMachine(code)` (the detail text is `MACHINE_DETAIL` in `icons.ts`) | Change |
| `src/lib/icons.ts`, `src/components/EspressoBadge.astro` | Two badge states; the semi and auto codes show the "machine" badge | Change |
| `src/components/MethodList.astro`, `src/pages/[lang]/cafe/[id].astro` | The detail line with its source | Change |
| `src/lib/list.ts`, `src/pages/[lang]/index.astro` | `EspressoFilter` becomes `'all' \| 'yes'` | Change |
| `src/lib/map.ts`, `src/styles/map.css`, `src/styles/tokens.css` | Two marker colours | Change |
| `src/lib/submission.ts`, `src/pages/[lang]/submit.astro`, `src/client/submit.ts` | Yes / No / Not sure (`espresso_machine` / `espresso_none` / empty) | Change |
| `src/i18n/strings.ts` | EN/JA strings for the badge, detail, filter and form | Change |
| `src/pages/[lang]/about.astro` | The "what the badges mean" text | Change |
| `tests/fixtures/sample-data.json` | One sample cafe with `espresso_machine` | Change |
| `tests/unit/list.test.ts`, `tests/unit/map.test.ts`, `tests/unit/submission.test.ts` | New filter, colours, form values | Change |
| `tests/site/*.test.ts` | Two badge states and their colour tokens | Change |
| `tests/db/cafes.test.ts` | `espresso_machine` accepted; not together with `espresso_none`; not two machine statuses at once | Change |
| `docs/prd.md` | v0.8: §1, §4 G2, §5, §7 list card, F2, F10, §14 test 2 note, new §21 decisions | Change |
| `docs/research/cafe-data/README.md` | Mark the 11 cafes as added | Change |
| Plan 07 (`docs/plans/07-admin-cafe-editor.md`) | The editor's status picker uses the same 4 codes | Change (text only) |

### The 11 cafes to add

From [cafe-data/README.md](../research/cafe-data/README.md), "serves espresso, but no page says what kind of machine". Each one is checked again before it goes in: still open (no "閉店" on Tabelog, the cafe's own site or social account still active), and a source that names espresso or Americano.

- **Shibuya:** The Local · PELLS coffee (open status unclear) · Valley Park Stand · 虎へび珈琲
- **Omotesando:** HIGUMA Doughnuts × Coffee Wrights
- **Meiji-jingumae:** Chop Coffee · Double Tall Cafe Harajuku · No Free Coffee · NOA Coffee · Be A Good Neighbor Coffee Kiosk (may have moved outside 800 m) · the deck coffee & pie

A cafe that fails the check is left out and noted in the research file.

## 4. Done when

*Draft for the founder to edit.*

1. When anyone opens the list, each cafe shows "Espresso machine" or "No espresso machine" first, in English and Japanese. No card says "semi-automatic" or "fully automatic".
2. When a cafe's source names the machine type, its cafe page shows "semi-automatic" or "fully automatic" under the badge, with that source. When no source names it, there is no detail line.
3. When "Serves espresso" is on, every cafe without a machine is hidden. Chain stores follow their chain.
4. ~~Old filter links open with "Serves espresso" on.~~ Dropped while building: the filter was never kept in the URL, so there are no old filter links.
5. When the map shows, markers have two colours, the same as the two badges. (The map has no legend; the badge text in the list and in popups says what each colour means.)
6. When someone sends a cafe, they answer "Can you get espresso here?" with Yes / No / Not sure.
7. When a row lists `espresso_none` together with any machine status, or `espresso_machine` together with a known type (semi or fully automatic), the database refuses it (tested). A cafe may still list both semi and fully automatic, as now.
8. When the data is loaded, the cafes that pass the check are listed, and `data_problems` has no active cafe in it. **Result: 6 of 11 added** (Valley Park Stand, 虎へび珈琲, HIGUMA × Coffee Wrights, No Free Coffee, NOA Coffee, the deck coffee & pie). Left out: The Local and PELLS (can't tell if they're open), Chop Coffee and Be A Good Neighbor (no source names espresso or an Americano), Double Tall (a chain, 10 shops). Details in [cafe-data/README.md](../research/cafe-data/README.md).
9. Test count before: 72 (53 + 19 DB). Test count when done: 73 (53 + 20 DB). Site and unit tests were changed, not added; one DB test was added. DB tests run only in CI (no Docker here); the new SQL was checked in PGlite.

## 5. Not in this plan

- New chains (Starbucks, Blue Bottle, Streamer and the rest from the Reddit answers and the research). They need store locations and their own sources. **Next plan.**
- Machine brands and models (still a PRD non-goal).
- Finding out the machine type of the 11 cafes. It can be added later through a correction or the admin editor (plan 07).
- Roast level, flat white, opening hours. They came up on Reddit but are separate questions.

## 6. Decisions for me

1. **What happens to semi and fully automatic?**
   - (a) Keep them as a detail on the cafe page. The main question is yes or no.
   - (b) Drop them. One "machine" code, and the 5 semi rows become `espresso_machine`.
   - (c) Keep them as they are now, as the main question.
   - Recommendation: (a). No data is lost. The sources that name a machine already exist, and the detail costs one line on the cafe page.
2. **The filter.**
   - (a) One toggle, "Serves espresso".
   - (b) The toggle, plus "Semi-automatic only" behind "More methods".
   - Recommendation: (a). Only 5 cafes and 1 chain have a known type, so a semi-only filter would show almost nothing.
3. **What counts as "yes"?**
   - (a) Espresso or an Americano made on an espresso machine is on the menu (the PRD §5 rule as it is). Doutor stays "no".
   - (b) Any espresso machine in the cafe, including one used only for lattes. Doutor becomes "yes".
   - Recommendation: (a). The people asking want to drink espresso or an Americano. A latte-only machine doesn't help them.
4. **Should the code be named `espresso_machine`?**
   - It sits next to `espresso_semi` and `espresso_auto`, which also mean "has a machine". The database rule makes the three mutually exclusive.
   - Recommendation: yes. Renaming the existing codes would touch every row and every submission for no gain.
5. **Add the 11 cafes in this plan, or later?**
   - Recommendation: in this plan. They are the reason for the change, and they show it working.

**Answers (2026-12-08):** 1. (a) keep semi and fully automatic as a detail. 2. (a) one toggle. 3. (a) espresso or Americano on the menu; Doutor stays "no". 4. Yes, `espresso_machine`. 5. In this plan.
