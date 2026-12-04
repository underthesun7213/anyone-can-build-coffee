# Design doc: Coffee brewing finder, Japan

- Status: current as of 2026-12-04 · Product rules: [docs/prd.md](../prd.md) · Plans: [docs/plans/](../plans/) · Build report: [build-report.md](../build-report.md)
- This is the one place to read how the system is built. Detail lives in the documents it links to: the ADRs for decisions, `architecture/` for the stack, data checks and design tokens.

## 1. What it has to do

A bilingual (EN/JA) list of cafes around Shibuya, Omotesando and Meiji-jingumae (Harajuku) that answers one question first: **does this cafe make espresso on a machine, and is it semi-automatic or fully automatic?** Every fact has a source link and a checked date (PRD §1, §6).

Constraints that shape the design (PRD §1, §11, §15):

- One student, part time, no budget. Hosting and tools must be free and readable end to end.
- A few hundred pages at most (25–30 independent cafes, chain stores, 3 stations, × 2 languages).
- The user's location never leaves the device.

## 2. Architecture

```
data/*.csv ──► scripts/validate-data.ts ──► astro build ──► dist/ (static HTML) ──► GitHub Pages
 (4 sheets)     (src/lib/validate.ts)        (src/pages)       + small client JS        (HTTPS)
                     │                                                  │
                 fails the build                               runs in the browser:
                 on any error                                  sort, filter, map
```

| Part | Where | What it does |
|---|---|---|
| Data | `data/cafes.csv`, `chains.csv`, `methods.csv`, `stations.csv` | Four sheets (PRD §9, [ADR-0002](../adr/0002-four-sheet-data-model-and-csv-build.md)). Data changes go through a PR like code. |
| Validation | `src/lib/validate.ts`, `scripts/validate-data.ts` | Checks codes, required fields, links, dates and references before every build ([data-validation.md](../architecture/data-validation.md)). A bad row stops the deploy. |
| Loading | `src/lib/tables.ts`, `src/lib/load-data.ts` | Parses the CSVs once and joins them: cafes with their methods, chain stores with their chain's methods, nearest station. |
| Pages | `src/pages/[lang]/index.astro`, `src/pages/[lang]/cafe/[id].astro`, `src/pages/404.astro`, `src/pages/index.astro` | Static pages in `/en/` and `/ja/` (PRD §10). The root page sends people to their language. |
| Shared UI | `src/layouts/Base.astro`, `src/components/` | Header with the language switch, status badges, method chips, cafe rows. |
| Client scripts | `src/client/list.ts`, `src/client/map.ts` | Near me sort (location asked only on tap), filter dialog, Leaflet map, and the row ↔ marker highlight through `cafe:focus` / `cafe:select` / `cafe:filter` window events. |
| Pure logic | `src/lib/list.ts`, `src/lib/map.ts`, `src/lib/geo.ts`, `src/lib/lang.ts` | Everything the client scripts decide, kept free of the DOM so it can be unit-tested. |
| Strings | `src/i18n/strings.ts`, `src/lib/codes.ts` | Every UI string and code label in EN and JA, in one place. |
| Styles | `src/styles/tokens.css`, `base.css`, `map.css`, `fonts.css` | Colour, type and spacing tokens, light and dark ([design-system.md](../architecture/design-system.md)). Only `tokens.css` contains colour values. |

**Naming rule.** One code is used everywhere for each idea: method codes (`espresso_semi`, `espresso_auto`, `espresso_none`, …) are the same in the CSV, the validator, the CSS classes (`badge-espresso_semi`), the map markers and the tests.

## 3. Decisions

| ADR | Decision | Status |
|---|---|---|
| [0001](../adr/0001-static-site-and-light-pwa.md) | Static site with a light PWA, no backend | Proposed; to revisit for login (§7) |
| [0002](../adr/0002-four-sheet-data-model-and-csv-build.md) | Four sheets exported to CSV, built into the site | Proposed |
| [0003](../adr/0003-coordinates-from-osm-not-google.md) | Coordinates from OSM or geocoded addresses, never Google | Proposed |
| [0004](../adr/0004-analytics-goatcounter.md) | GoatCounter, cookie-less analytics | Proposed, not built yet |
| [0005](../adr/0005-static-site-generator-astro.md) | Astro, static output, no UI framework | Proposed |
| [0006](../adr/0006-hosting-github-pages.md) | GitHub Pages + GitHub Actions | Approved 2026-11-27 |
| [0007](../adr/0007-map-leaflet-osm.md) | Leaflet with OpenStreetMap tiles | Approved 2026-11-27 |
| [0008](../adr/0008-supabase-auth-and-user-data.md) | Supabase for Google login and per-user data (RLS); cafes stay in CSV | Approved 2026-12-04; plan [05-accounts](../plans/05-accounts.md) |

Why each was chosen over the alternatives: [architecture/tech-stack.md](../architecture/tech-stack.md).

## 4. Testing

`npm run check` runs validation, the build and Vitest. CI ([`.github/workflows/ci.yml`](../../.github/workflows/ci.yml)) runs the same three steps on every pull request.

| Suite | Files | Checks |
|---|---|---|
| Unit | `tests/unit/` | Validator rules, language routing, map logic (bounds, markers, gestures, escaping), list logic (distance sort, filter, dates) |
| Build | `tests/build/` | The built HTML in `dist/`: both languages, espresso first, chain notes, map markup, design tokens and contrast table, the 04-ui layout rules |

Each plan's "Done when" lines have a matching test; plans list the test count before and after.

## 5. Deployment

`main` → [`.github/workflows/deploy.yml`](../../.github/workflows/deploy.yml) → GitHub Pages at `https://underthesun7213.github.io/anyone-can-build-coffee/`, over HTTPS. Pull requests never deploy.

## 6. Security and privacy

- **No user accounts and no personal data stored today.** Location is used only in the browser to sort the list (PRD F1).
- **No secrets** in the repository; the site needs none yet.
- **Untrusted text:** cafe names in the map data are escaped before they go into the page (`jsonForScript`, `escapeHtml` in `src/lib/map.ts`).
- **Links:** source and cafe links must be `http(s)` (validator), so data can't inject `javascript:` links.

## 7. Open items

- **Login and per-user data with row-level security.** Needed by the course rubric. It changes ADR-0001 (no backend): a hosted database with auth (e.g. Supabase) would hold one per-user feature, such as a saved "My list" (PRD F7). Needs a founder decision, then its own ADR and plan.
- **Privacy notice under APPI** (PRD SC-05), required once any personal data is stored.
- **Real cafe data** replacing the samples (being collected; staged under `docs/research/cafe-data/` for review).
- PWA, offline screen, GoatCounter, correction form (F5), "Was it as listed?" (F6), chain guide (F9): in the PRD, not built.
