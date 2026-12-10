# Build report

- Status: draft, as of 2026-12-04 · Compiles the PRD, plans, design doc, tests and tracker into one view
- Live site: <https://espresso-japan.juha.dev> (Cloudflare Workers, after the setup in [plan 06 §6](plans/06-cafes-in-db.md); the old GitHub Pages address redirects there)

## 1. The product in one paragraph

A bilingual (EN/JA) list of cafes around Shibuya, Omotesando and Meiji-jingumae (Harajuku). It answers one question first: does this cafe make espresso on a machine, and is it semi-automatic or fully automatic? Every fact links to its source and shows when it was checked. It's an Astro site on Cloudflare Workers that reads four Supabase tables when a page is visited; the data rules are database constraints ([design doc](design-doc/README.md)).

## 2. How it was made

| Stage | What happened | Where it is |
|---|---|---|
| Idea and problem | "I want coffee made on an espresso machine", and no map or review site answers it | [prd.md](prd.md) §1–§2 |
| Requirements | PRD v0.1 → v0.7, each version reviewed by a five-persona council (CEO, CPO, CMO, CFO, CTO), with every objection decided | [prd/](prd/), [reviews/](reviews/), [prd.md](prd.md) §17–§20 |
| Design | Stack and data checks, 7 ADRs, design system | [design-doc/](design-doc/README.md) |
| Build | One plan per piece of work, each with "Done when" lines from the founder's answers | [plans/](plans/) |
| Test | Each "Done when" line has an automated test; CI runs validation, build and tests on every PR | [design-doc §4](design-doc/README.md#4-testing) |
| Release | `main` is built and deployed by Cloudflare; cafe data changes need no deploy | [design-doc §5](design-doc/README.md#5-deployment) |
| Log | Decisions and weekly journal | [tracker.md](tracker.md) |

## 3. Feature list

| Feature (PRD §8) | State | Plan / PR |
|---|---|---|
| Data: four sheets, validation before every build | Live | [01-skeleton](plans/01-skeleton.md), #7 |
| F4 Language: `/en/` and `/ja/`, switch keeps the page, root picks the language | Live | 01-skeleton, #7 |
| Design tokens, light and dark, espresso status badges | Live; redesigned in 04-ui | [02-design](plans/02-design.md), #8 |
| F3 Cafe detail | Live (first version); status block with source and checked date in review | 01-skeleton; [04-ui](plans/04-ui.md), #12 |
| Chain stores show their chain's methods and note | In review | #9 |
| F10 Map: Leaflet + OSM, status markers, popups, gesture rules | In review | [03-map](plans/03-map.md), #10 |
| F1 Near me (location only on tap) / by station | In review | 04-ui, #12 |
| F2 Filters: espresso setup and methods | Removed 2026-12-11 (founder decision; the list already shows only cafes with a machine) | 04-ui, #12 |
| Desktop split: list and map highlight each other | In review | 04-ui, #12 |
| F8 Empty states | Partly: 404, "no cafes match", location off | 01-skeleton, 04-ui |
| SC-02 Station picker | Not built | — |
| F5 Corrections | Built as signed-in submissions (05-accounts) | 05-accounts |
| F6 "Was it as listed?" | Not built | — |
| F7 Shareable list | Not built | — |
| F9 Chain guide | Not built (research done) | — |
| SC-05 About and privacy notice (APPI) | Built (first version) | [05-accounts](plans/05-accounts.md) |
| PWA and offline screen | Not built | — |
| Google sign-in, My list, cafe submissions and admin review, with RLS | Built; goes live once the Supabase project and secrets are set | [05-accounts](plans/05-accounts.md), ADR-0008 |
| Real cafe data (25–30 independent cafes) | Being collected; the site still shows sample data | `docs/research/cafe-data/` (staged) |

"In review" means the work is in an open pull request that has passed CI but isn't on `main` yet. They merge in the order #9 → #10 → #11 → #12.

## 4. Numbers

- Tests: 103, all passing: 58 site and unit (`npx vitest run`), 21 database (`npm run test:db`, real RLS and constraints), 24 in real browsers (`npx playwright test`, run on a desktop Chrome and an iPhone engine). CI runs all three on every pull request. (49 on 2026-12-04; 39 before 04-ui.)
- Pull requests: 37 merged, as of 2026-12-11.
- Commits: 108 on `main`, from 2026-11-20 to 2026-12-11.

### Live end-to-end check (2026-12-11)

What the automated tests can't cover: real Google sign-in and the real database. Run on espresso-japan.juha.dev with two signed-in browsers, one admin and one ordinary account. Test submissions were deleted afterwards.

| # | What | Who | Result |
|---|---|---|---|
| 1 | Delete an account: two steps, email typed | Founder | Tried by the founder |
| 2 | Admin accepts a submission; the sender sees "Accepted" and the note; no cafe data changes | Claude | Passed |
| 3 | Send a new cafe "seen online" with a link | Claude | Passed |
| 4 | Edit a pending submission: the form opens filled in, saving changes the same row | Claude | Passed |
| 5 | Sign in from a cafe page: Google's account chooser, then back to that cafe page with "Account" in the header | Claude | Passed |
| 6 | A real phone, in Japanese | Founder | Tried by the founder |
| – | Save → My list → remove; a correction "seen at the cafe" with no link; admin rejects with a note; the review section hidden from a non-admin | Claude | Passed |

Found and fixed during the check: Google signed in with the last account without asking ([#36](https://github.com/underthesun7213/anyone-can-build-coffee/pull/36)); submission dates showed the UTC day ([#37](https://github.com/underthesun7213/anyone-can-build-coffee/pull/37)).
- PRD versions: 7; council review rounds: 4.

## 5. What's next

See the not-yet list in [tracker.md](tracker.md).
