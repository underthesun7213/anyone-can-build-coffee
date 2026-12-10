# Design doc: Coffee brewing finder, Japan

- Status: current as of 2026-12-10 · Product rules: [docs/prd.md](../prd.md) · Plans: [docs/plans/](../plans/) · Build report: [build-report.md](../build-report.md)
- This is the one place to read how the system is built. Detail lives in the documents it links to: the ADRs for decisions, `architecture/` for the stack, data checks and design tokens.

## 1. What it has to do

A bilingual (EN/JA) list of cafes around Shibuya, Omotesando and Meiji-jingumae (Harajuku) that answers one question first: **is there an espresso machine?** The answer is shown as two states, "Espresso machine" or "No espresso machine"; whether the machine is semi- or fully automatic is a detail on the cafe page when it is known (PRD v0.8 §5, [plan 08](../plans/08-espresso-machine-or-not.md)). Every fact has a source link and a checked date (PRD §1, §6). Chain stores take their chain's status, with the chain's note shown under the badge (for example Doutor: espresso is on the menu, but not at every store).

Constraints that shape the design (PRD §1, §11, §15):

- One student, part time, no budget. Hosting and tools must be free and readable end to end.
- A few hundred pages at most (25–30 independent cafes, chain stores, 3 stations, × 2 languages).
- The user's location never leaves the device.

## 2. Architecture

```
Supabase Postgres ──► Cloudflare Worker (Astro, on each request) ──► HTML ──► browser
 cafes, chains,        src/lib/site-data.ts reads with the           espresso-japan      runs in the browser:
 methods, stations     public key, keeps it 60 s in memory           .juha.dev (HTTPS)   sort, filter, map,
 (RLS: anyone reads,                                                                     sign-in, My list
  only admins write;                                                                    (supabase-js)
  CHECKs + triggers
  hold the data rules)
```

| Part | Where | What it does |
|---|---|---|
| Data | `supabase/migrations/20261207000000_cafes.sql` | Tables `stations`, `chains`, `cafes`, `methods` with the PRD §9 columns, and `cafe_notes` (admin only). The data rules ([data-validation.md](../architecture/data-validation.md)) are `CHECK` constraints, foreign keys and triggers, so a bad row is refused however it's written. The view `data_problems` lists active cafes with no espresso status. [ADR-0009](../adr/0009-cafe-data-in-supabase-on-cloudflare.md). |
| Loading | `src/lib/site-data.ts`, `src/lib/load-data.ts` | Reads the four tables on the server and joins them: cafes with their methods, chain stores with their chain's methods, nearest station. Kept in the Worker's memory for 60 seconds. |
| Pages | `src/pages/[lang]/index.astro`, `src/pages/[lang]/cafe/[id].astro`, `src/pages/404.astro`, `src/pages/index.astro` | `/en/` and `/ja/` (PRD §10). Pages with cafe data render on each request; About, Account and the language picker are built once. An unknown cafe or language answers 404. |
| Shared UI | `src/layouts/Base.astro`, `src/components/` | Header with the language switch, status badges, method chips, cafe rows. |
| Accounts (ADR-0008) | `supabase/migrations/`, `src/lib/supabase.ts`, `src/lib/submission.ts`, `src/client/account.ts`, `my-list.ts`, `submit.ts`, `save-button.ts`, pages `account`, `my-list`, `submit`, `about` | Google sign-in through Supabase. Tables `saved_cafes`, `submissions`, `admins` with RLS on every one: each person reads and changes only their own rows; only admins review. Input is checked in the form and again by `CHECK` constraints. Public pages don't load Supabase. |
| Client scripts | `src/client/list.ts`, `src/client/map.ts` | Near me sort (location asked only on tap), filter dialog, Leaflet map, and the row ↔ marker highlight through `cafe:focus` / `cafe:select` / `cafe:filter` window events. |
| Pure logic | `src/lib/list.ts`, `src/lib/map.ts`, `src/lib/geo.ts`, `src/lib/lang.ts` | Everything the client scripts decide, kept free of the DOM so it can be unit-tested. |
| Strings | `src/i18n/strings.ts`, `src/lib/codes.ts` | Every UI string and code label in EN and JA, in one place. |
| Styles | `src/styles/tokens.css`, `base.css`, `map.css`, `fonts.css` | Colour, type and spacing tokens, light and dark ([design-system.md](../architecture/design-system.md)). Only `tokens.css` contains colour values. |

**Status codes.** `espresso_machine` means a machine whose type isn't known; `espresso_semi` and `espresso_auto` say the type; `espresso_none` means no machine. The trigger `check_method_rules` refuses `espresso_none` together with any machine code, and `espresso_machine` together with semi or auto. The list, the map and the badge show only machine / no machine (`MACHINE_CODES` in `src/lib/codes.ts`).

**Naming rule.** One code is used everywhere for each idea: method codes (`espresso_machine`, `espresso_semi`, `espresso_auto`, `espresso_none`, …) are the same in the database, the `CHECK` constraints, the CSS classes (`badge-espresso_semi`), the map markers and the tests.

## 3. Decisions

| ADR | Decision | Status |
|---|---|---|
| [0001](../adr/0001-static-site-and-light-pwa.md) | Static site with a light PWA, no backend | Changed by 0008 and 0009 |
| [0002](../adr/0002-four-sheet-data-model-and-csv-build.md) | Four sheets exported to CSV, built into the site | Replaced by 0009 (same four sheets, now tables) |
| [0003](../adr/0003-coordinates-from-osm-not-google.md) | Coordinates from OSM or geocoded addresses, never Google | Proposed |
| [0004](../adr/0004-analytics-goatcounter.md) | GoatCounter, cookie-less analytics | Proposed, not built yet |
| [0005](../adr/0005-static-site-generator-astro.md) | Astro, static output, no UI framework | Proposed |
| [0006](../adr/0006-hosting-github-pages.md) | GitHub Pages + GitHub Actions | Replaced by 0009; GitHub Pages only redirects the old address |
| [0007](../adr/0007-map-leaflet-osm.md) | Leaflet with OpenStreetMap tiles | Approved 2026-11-27 |
| [0008](../adr/0008-supabase-auth-and-user-data.md) | Supabase for Google login and per-user data (RLS); cafes stay in CSV | Approved 2026-12-04; plan [05-accounts](../plans/05-accounts.md). Decision 6 (cafes in CSV) replaced by 0009 |
| [0009](../adr/0009-cafe-data-in-supabase-on-cloudflare.md) | Cafe data in Supabase; Cloudflare Workers renders pages on request at espresso-japan.juha.dev | Approved 2026-12-07; plan [06-cafes-in-db](../plans/06-cafes-in-db.md) |

Why each was chosen over the alternatives: [architecture/tech-stack.md](../architecture/tech-stack.md).

## 4. Testing

`npm run check` builds the site, runs it in the local Workers runtime (`astro preview`) against a stand-in Supabase that serves `tests/fixtures/sample-data.json`, saves every page under `tests/.site/`, and runs Vitest ([`tests/support/global-setup.ts`](../../tests/support/global-setup.ts)). CI ([`.github/workflows/ci.yml`](../../.github/workflows/ci.yml)) runs it on every pull request, and a second job runs the database tests against a real local Supabase.

| Suite | Files | Checks |
|---|---|---|
| Unit | `tests/unit/` | Language routing, map logic (bounds, markers, gestures, escaping), list logic (distance sort, filter, dates) |
| Database | `tests/db/` | RLS, `CHECK` and trigger rules for accounts and cafe data against a local Supabase (`npm run test:db`; CI job `db`) |
| Site | `tests/site/` | The pages as the Worker serves them: both languages, 404s, espresso first, chain notes, map markup, design tokens and contrast table, the 04-ui layout rules |

Each plan's "Done when" lines have a matching test; plans list the test count before and after. On 2026-12-10, `npm test` runs 53 unit and site tests (10 files) and `tests/db/` holds 24 database tests, which run in CI only (Docker isn't needed locally for the rest).

## 5. Deployment

`main` → Cloudflare Workers Builds (connected to this repository in the Cloudflare dashboard) runs `npm run build` and `npx wrangler deploy` → `https://espresso-japan.juha.dev`, over HTTPS ([`wrangler.jsonc`](../../wrangler.jsonc)). The two `PUBLIC_SUPABASE_*` values are build variables in Cloudflare. Pull requests never deploy to the live address.

Cafe data changes don't need a deploy: the admin edits the tables in the Supabase dashboard and the pages show it within about a minute.

The old address `underthesun7213.github.io/anyone-can-build-coffee/` stays on GitHub Pages as a redirect to the same page on the new address ([`.github/workflows/deploy.yml`](../../.github/workflows/deploy.yml), `github-pages-redirect/`).

## 6. Security and privacy

- **Accounts:** Google sign-in; the only personal data is the Google email and id, saved cafes and submissions, protected by RLS (ADR-0008). "Delete my account" removes all of it. The privacy notice is on the About page (APPI).
- **Secrets:** none in the repository (tested). The public Supabase URL and key are Cloudflare build variables; the service role key is used only in the dashboard and in local tests.
- **Location** is used only in the browser to sort the list (PRD F1).
- **Untrusted text:** cafe names in the map data are escaped before they go into the page (`jsonForScript`, `escapeHtml` in `src/lib/map.ts`).
- **Links:** source and cafe links must be `http(s)` (validator), so data can't inject `javascript:` links.

## 7. What it costs to run

For the people it is for (a few hundred visitors a month at first), the running cost is the domain only:

| Part | Plan | Limit that matters | Cost |
|---|---|---|---|
| Cloudflare Workers | Free | 100,000 requests a day; pages are cached 60 s in memory | ¥0 |
| Supabase | Free | 500 MB database, 50,000 monthly active users; a project with no activity for a week is paused | ¥0 |
| OpenStreetMap tiles | Public tile server | Fair use; no offline prefetching | ¥0 |
| Domain `juha.dev` | Already owned | Yearly renewal | the only cash cost |

The real cost is the founder's time to check cafes (visits and re-checks), which the PRD treats as a hobby budget (PRD §1).

## 8. Open items

- **Going live** needs the founder's dashboard steps in [plan 06 §6](../plans/06-cafes-in-db.md): `npx supabase db push` on the hosted project (migrations from plans 06 and 08 and the Doutor update), the Supabase redirect URLs, the Cloudflare Workers Builds connection with the two `PUBLIC_SUPABASE_*` build variables, and the Google OAuth origin.
- **Real cafe data** replacing the samples (being collected; staged under `docs/research/cafe-data/` for review).
- **Planned, under review, not built:** admin cafe editor ([07](../plans/07-admin-cafe-editor.md)), chain guide ([09](../plans/09-chain-guide.md)), "Was it as listed?" ([10](../plans/10-was-it-as-listed.md)), shareable list ([11](../plans/11-shareable-list.md)), design refresh ([12](../plans/12-design-refresh.md)). Reviews: `docs/reviews/plans/`.
- **Known bug:** a cafe page doesn't read the cafe's closed/moved status, so a closed cafe still shows Directions (found in the functional review of plan 07).
- PWA, offline screen and GoatCounter: in the PRD, not built.
