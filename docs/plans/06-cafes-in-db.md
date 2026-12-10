# Plan: Cafe data in Supabase, served from Cloudflare

Status: built 2026-12-07 (founder: "Yes, use them"; domain `juha.dev`) · Decision record: [ADR-0009](../adr/0009-cafe-data-in-supabase-on-cloudflare.md)

*No real person's name or data in a plan or a prompt.*

## 1. The idea

- **The problem:**
  - Cafe data lives in CSV files in the repository.
  - When the admin accepts a submission (plan 05), nothing changes on the site. The admin still has to edit the CSV, open a PR and redeploy.
- **What it costs:**
  - Corrections take days to show, so people see wrong espresso statuses for longer.
  - The admin skips small fixes because each one is a PR.
- **The change:**
  - Cafes, chains, methods and stations move into Supabase tables.
  - The site runs on Cloudflare Workers under the founder's own subdomain. It reads those tables when a page is visited and caches the result for a few minutes.
  - When the admin accepts a submission and edits the cafe, the change shows on the site within minutes.
- **What gets better:**
  - Time from an accepted correction to the live page drops from a PR cycle to a few minutes.
  - You would see this as the gap between a submission's `updated_at` and the cafe row's `updated_at`.
- **Checked with a real person:** not yet.

## 2. Files it touches

| File | Function or section | Add or change |
|---|---|---|
| `supabase/migrations/*_cafes.sql` | Tables `stations`, `chains`, `cafes`, `methods`, `cafe_notes` (admin only); `check` constraints and triggers ported from `validate.ts`; RLS: anon reads, admin writes | Add |
| `tests/fixtures/sample-data.json`, `tests/support/` | Sample cafes, a stand-in Supabase REST server, and the setup that runs the Worker and saves its pages for the tests; `npm run dev:sample` | Add |
| `scripts/import-csv.ts` | One-time: turned the collected CSVs into `supabase/migrations/20261207000100_cafe_data.sql` and the test fixture | Added, run, deleted |
| `src/lib/site-data.ts`, `src/lib/load-data.ts` | `getSiteData()` reads Supabase on the server; `buildSiteData` stays | Add, change |
| `src/lib/tables.ts`, `src/lib/validate.ts`, `scripts/validate-data.ts`, `data/` | CSV reading and checking | Remove |
| `astro.config.mjs` | `output: 'server'`, Cloudflare adapter, `site` = subdomain, `base: '/'` | Change |
| `wrangler.jsonc` | Worker name, assets, custom domain route | Add |
| `src/pages/**` | Cache headers; 404 for an unknown cafe id | Change |
| `.github/workflows/deploy.yml`, `github-pages-redirect/` | GitHub Pages now only redirects the old address | Change |
| `.github/workflows/ci.yml` | Page tests run against local Supabase | Change |
| `tests/build/*` → `tests/site/*` | Read pages from a running server instead of `dist/` | Change |
| `tests/db/cafes.test.ts` | Anyone reads, only admin writes, bad rows rejected, notes hidden | Add |
| `docs/prd.md`, `docs/design-doc/README.md`, `docs/tracker.md` | Hosting, data and pipeline sections | Change |

## 3. Done when

*Draft for the founder to edit. Lines 1, 2 and 6 can only be checked on the live site, after the setup steps below.*

1. When anyone opens the list or a cafe page on the subdomain, the page is full HTML built from the Supabase tables, served over HTTPS.
2. When the admin changes a cafe row, the live page shows it within 2 minutes, with no deploy (60 s in the Worker's memory, 60 s in the browser).
3. When anyone who isn't an admin tries to add, change or delete a cafe, chain, method or station, the database refuses (tested). `internal_note` can't be read by anyone else (tested).
4. When a row breaks a data rule (bad status, slug, coordinates, link, or a chain store with its own methods), the database rejects it (tested, one test per rule that `validate.ts` checked).
5. When a cafe id doesn't exist, the site returns a 404 page.
6. When the repository is searched, there is no `data/` folder, no CSV reader and no key. The two public values reach Cloudflare only from its environment settings.
7. When someone opens an old GitHub Pages link, they are sent to the new address.
8. Test count before: 71 (61 + 10 DB). Test count when done: 72 (53 unit and site + 19 DB). The 9 CSV validator tests are gone; their rules are now tested against the database in `tests/db/cafes.test.ts`.

## 4. Not in this plan

- Showing a new cafe before the admin accepts it.
- An offline copy of the data in case Supabase is paused.
- Map tiles, analytics, and the look of the pages: unchanged.

## 5. Decisions for me

1. **The subdomain.** What is your domain, and which name goes in front of it? It must be on your Cloudflare account.
   - Recommendation: `espresso-japan.<your domain>`.
   - Avoid "esso", which is ExxonMobil's fuel brand.
2. **How deploys happen.**
   - (a) Cloudflare builds from the GitHub repo itself (Workers Builds). No Cloudflare token goes into GitHub.
   - (b) GitHub Actions deploys with a Cloudflare API token kept in repository secrets.
   - Recommendation: (a).
3. **Which collected data goes in first.**
   - The research has 5 independent cafes and 19 chain stores.
   - Doutor is `espresso_none` in PRD v0.7 but `espresso_auto` in `main`.
   - Recommendation: import all 24, with Doutor set to `espresso_none` as in PRD v0.7.
4. **How the admin edits cafes.**
   - (a) In the Supabase dashboard's table editor for now.
   - (b) An edit form on the account page.
   - Recommendation: (a) first, then (b) in a later plan.

**Answers (2026-12-07):** 1. `espresso-japan.juha.dev`. 2. (a) Workers Builds. 3. All 24, Doutor `espresso_none`. 4. (a) the dashboard first.

## 6. Setup only the founder can do

1. **Supabase:** run the two new migrations on the hosted project (`npx supabase link`, then `npx supabase db push`). Under Authentication → URL Configuration, set the site URL to `https://espresso-japan.juha.dev/` and add `https://espresso-japan.juha.dev/**` to the redirect URLs.
2. **Cloudflare:** Workers & Pages → Create → Import a repository → this repository. Build command `npm run build`, deploy command `npx wrangler deploy`. Add the build variables `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_ANON_KEY`. `juha.dev` must be a zone on the same account; `wrangler.jsonc` adds the custom domain on the first deploy.
3. **Google OAuth:** add `https://espresso-japan.juha.dev` to the authorised JavaScript origins if the Google client lists origins.
4. **Check on the live site:** Done when 1, 2 and 6.
