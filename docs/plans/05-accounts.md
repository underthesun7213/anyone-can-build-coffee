# Plan: Accounts, My list and cafe submissions

Status: decided, ready to build · Decision record: [ADR-0008](../adr/0008-supabase-auth-and-user-data.md)

*No real person's name or data in a plan or a prompt.*

## 1. The idea

- **The problem:**
  - A coffee person who finds a few cafes they want to try has nowhere to keep them. They have to screenshot them or come back later and search again.
  - Someone who knows a cafe that isn't listed can only fill in a Google Form (PRD F5). They never hear what happened to it, and anyone could flood the form.
- **What it costs:**
  - The person loses track of cafes between planning at home and walking in Shibuya.
  - The founder gets anonymous submissions that can't be followed up, and the list grows slowly.
- **The change:**
  - Browsing stays open to everyone, with no login.
  - A person can sign in to save cafes to **My list**, which they can see on any device.
  - A signed-in person can also **submit a cafe** (a new cafe, or a correction to a listed one).
  - **Adding, editing and deleting all need permission.** Each person can change or delete only their own list and their own submissions. Only the founder can accept a submission.
- **What gets better:**
  - A saved cafe is still there on the phone the next day.
  - The founder sees each submission with who sent it and its source link, and can tell the sender it was accepted or rejected.
  - You would see this in the number of saved cafes and of submissions with working source links.
- **Checked with a real person:** not yet.

## 2. Files it touches

| File | Function or section | Add or change |
|---|---|---|
| `supabase/migrations/*.sql` | Tables `saved_cafes`, `submissions`, `admins`; RLS policies; `check` constraints | Add |
| `supabase/config.toml` | Local Supabase for tests (Supabase CLI) | Add |
| `src/lib/supabase.ts` | One browser client from `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_ANON_KEY` | Add |
| `src/lib/submission.ts` | Pure input checks for a submission, shared by the form and the tests | Add |
| `src/client/auth.ts` | Sign in, sign out, show the signed-in state in the header | Add |
| `src/client/my-list.ts` | Save and unsave buttons on rows and the cafe page; the My list page | Add |
| `src/pages/[lang]/my-list.astro` | My list page (SC-07) | Add |
| `src/pages/[lang]/submit.astro` | Submit a cafe / correction form (SC-08) | Add |
| `src/pages/[lang]/account.astro` | My submissions with their state; delete my account and data | Add |
| `src/pages/[lang]/about.astro` | Privacy notice under APPI (SC-05, first version) | Add |
| `src/layouts/Base.astro` | Sign-in link or account menu in the header | Change |
| `src/components/CafeCard.astro`, `src/pages/[lang]/cafe/[id].astro` | Save button | Change |
| `src/i18n/strings.ts` | EN/JA strings for all of the above | Change |
| `.github/workflows/ci.yml` | Start local Supabase, run the RLS tests | Change |
| `.github/workflows/deploy.yml` | Pass the two `PUBLIC_` values from repository secrets | Change |
| `tests/db/*.test.ts` | RLS tests against local Supabase | Add |
| `tests/unit/submission.test.ts` | Input check tests | Add |
| `docs/prd.md`, `docs/design-doc/README.md` | New screens SC-07, SC-08; F5 moves from Google Form to submissions | Change |

## 3. Done when

*Written from the founder's answers to §5.*

1. When a person isn't signed in, the list, map and cafe pages work as before, and nothing on them needs Supabase. If the Supabase project is paused, only the sign-in, My list and submission features stop.
2. When a person taps "Sign in with Google" on the live site, they come back signed in. The header shows that they're signed in and offers "Sign out".
3. When a signed-in person taps Save on a cafe page, the cafe appears on My list, and it's still there after signing in on another device. Unsave removes it.
4. When user B asks the database for user A's saved cafes or submissions, B gets nothing. B also can't add, change or delete rows as A. This is shown by tests against a local Supabase in CI.
5. When a signed-in person sends the submission form, they choose "new cafe" or "correction". A source link (http or https), a cafe name, and a station or address are required. *(2026-12-11, PRD §21 decision 7: they also say how they know. "I saw it online" needs the link; "I saw it at the cafe" needs none.)* The form says what's missing, and the database rejects a bad row even when the form is bypassed (tested).
6. When a submission is still pending, its sender can edit or delete it. Once it's accepted or rejected, they can't. Nobody but an admin can change a submission's status (tested).
7. When a person taps "Delete my account", their saved cafes, submissions and login are removed.
8. When the repository is searched, no key is found. The URL and the public key reach the built site only from repository secrets at build time, and the service role key appears nowhere in the site (tested).
9. When a person opens About, they read in English and Japanese what is stored (Google account email and id, saved cafes, submissions), why, for how long, and how to delete it (APPI).
- Test count before: 49 . Test count when done: 71 (61 in `npm test`, 10 database tests in `npm run test:db`; lines 2 and 3 are also checked by hand on the live site). If building shows a test is needed that isn't listed, add it, name it here, and update this number.
- Built (2026-12-06): Save sits on the cafe page and My list, not on list rows, because a list row is one link and a button can't sit inside a link. Added on the way: a test that a crafted `?next=` after sign-in can't send people to another site.

## 4. Not in this plan

- Moving the cafe data itself into the database. Cafes stay in the CSVs, and accepted submissions are copied into them through a PR (ADR-0002).
- Shared lists stored in the database. F7 share links keep working from the URL, without login.
- "Was it as listed?" (F6), the chain guide (F9), the PWA.
- Real cafe data. That's a separate step.

## 5. Decisions for me

Answers so far (2026-12-04):

1. Sign-in: **Google account.** Decided.
2. Permission: **as recommended below, and the cafes stay in CSV.** The founder asked whether login with a database fits cafes kept in CSV. Decided to keep them in CSV: the public pages then keep working when the free Supabase project pauses, and the existing validation, PR review and tests stay as they are. Accepted submissions reach the site through a PR.
3. Submissions: **one form for both kinds.** The person picks "new cafe" or "correction" in the form itself, and both go into one `submissions` table. Decided.
4. RLS tests: **local Supabase in CI.** Decided.
5. Supabase project and 6. account deletion: the recommendations stand unless the founder says otherwise.

The questions as asked:

1. **How do people sign in?**
   - **(a) Google account (recommended).** One button, no email to send, works on phones.
   - (b) Email link. Needs a separate email service: Supabase's built-in mail only reaches the project team and is heavily limited.
   - (c) Both.
2. **What does "permission" cover?** Recommended:
   - A signed-in person can add, edit and delete **their own** saved cafes.
   - They can add submissions, and can edit or delete **their own** submission while it's still pending.
   - Only the founder (listed in `admins`) can see every submission and accept or reject it.
   - Nobody can change the live cafe data from the site.
3. **Submissions: a new cafe only, or corrections too?**
   - **(a) Both (recommended).** One `submissions` table with a `kind` column, replacing the Google Form in PRD F5.
   - (b) New cafes only; corrections stay on the Google Form.
4. **How are the RLS rules tested?**
   - **(a) A local Supabase started by the Supabase CLI in CI (recommended).** It needs Docker, which GitHub's runners have. Locally it needs Docker Desktop.
   - (b) A separate hosted test project. No Docker needed, but CI then needs that project's keys and depends on it being awake.
5. **Which Supabase project?** Recommended: a **new free project** only for this site. The free plan allows two active projects, and an inactive one pauses after a week.
6. **Deleting an account.** Recommended: the account page has "Delete my account", which removes the person's saved cafes, submissions and login (APPI). Accepted submissions already copied into the CSVs stay, without the person's details.
