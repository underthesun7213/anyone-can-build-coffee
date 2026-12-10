# Data and API review — Plan 10

## Summary

I endorse the CTO review's same-origin Worker endpoint (`10-CTO.md:16-21`). The plan's write path still has three gaps that block building:

- If `answer_listed` stays executable by `anon`, the Worker's per-IP limit does nothing. The anon key ships to every browser (`src/lib/supabase.ts:9-10`), so anyone can skip the Worker and call the RPC directly.
- The two-tap "No" (Done when 3, plan line 77) needs a write model. The cleanest is a random id that the client makes per answer, with an upsert. That also gives retries for free (they don't create duplicates).
- `listed_as` must be worked out in SQL exactly as the page works it out (`load-data.ts:126`, `map.ts:35-36`). The rows must also keep the chain and the fact's checked date. Without that, the 80% metric mixes answers about different facts.

The other issues are about the metric's meaning, privacy, retention, limits and order. Three are must-fix.

## Schema and API as specified

Plan line 57 specifies:
- a table `listed_answers(id, cafe_id, listed_as, answer, reason, created_at)` with RLS on and no direct access;
- `answer_listed(cafe_id, answer, reason)`, security definer, which checks that the cafe is active, works out `listed_as`, and drops answers over 30 per cafe per 24 h;
- `listed_answer_counts`, for admins only.

The client writes to localStorage first and then calls Supabase directly (line 59). The plan names no return value, error codes, update path, retention or grants SQL.

## Issues

**1. [must fix] The function must not be executable by `anon` once the Worker endpoint exists.**
Postgres grants EXECUTE to PUBLIC, and Supabase's default privileges grant `anon`/`authenticated` on new `public` functions. The plan says nothing about grants for the function, only "anon … no direct access" for the table. With the endpoint in place, a direct `POST /rest/v1/rpc/answer_listed` with the public key skips the IP limit. Fix: the Worker proves itself with a server-only secret. This avoids putting the service-role key in the Worker, where a leak would expose every user's email.
```sql
create schema private;  -- not in the API's exposed schemas
revoke all on schema private from public, anon, authenticated;
create table private.listed_key (key text not null);
-- value set once in the dashboard SQL editor, never in a migration (public repo);
-- tests: one insert in supabase/seed.sql (local only)
create function public.answer_listed(p_key text, p_id uuid, p_cafe text, p_shown text, p_answer text, p_reason text)
returns text language plpgsql security definer set search_path = '' as $$ ... $$;
revoke execute on function public.answer_listed(text,uuid,text,text,text,text) from public, anon, authenticated;
grant  execute on function public.answer_listed(text,uuid,text,text,text,text) to anon; -- the key check is the gate
```
The first statement in the body is `if p_key is distinct from (select key from private.listed_key limit 1) then raise exception 'forbidden' using errcode = '42501'; end if;`. The Worker keeps the key as a `wrangler secret` (`LISTED_KEY`). Every table and column reference is fully qualified, and `auth.uid()` is never read (Done when 2 test). Copy the revoke pattern from `20261204000000_accounts.sql:152-155`.

**2. [must fix] The write model for Yes / No + reason: one upsert keyed by a client-made random id.**
Instead of the CTO's server token (i) or skip-button (ii):
- The client calls `crypto.randomUUID()` for each answer and keeps it with the answer in localStorage.
- The No tap sends `{id, answer:'no'}`. The reason tap sends the same `id` with `reason`.
- A retry after a timeout sends the same `id`, so the database stores nothing twice.

```sql
create table public.listed_answers (
  id uuid primary key,
  cafe_id text not null references public.cafes (id) on update cascade on delete cascade,
  chain_id text,                       -- snapshot, null for independents (issue 3)
  listed_as text not null check (listed_as in ('machine','none')),
  listed_checked_at date not null,     -- issue 3
  answer text not null check (answer in ('yes','no')),
  reason text check (reason in ('status','closed','other')),
  created_at timestamptz not null default date_trunc('hour', now()),  -- issue 6
  constraint listed_reason_only_on_no check (answer = 'no' or reason is null)
);
create index listed_answers_cafe_time on public.listed_answers (cafe_id, created_at);
alter table public.listed_answers enable row level security;
revoke all on public.listed_answers from anon, authenticated;

-- in the function, after the checks:
insert into public.listed_answers (...) values (...)
on conflict (id) do update set reason = excluded.reason
  where public.listed_answers.reason is null and public.listed_answers.answer = 'no'
    and public.listed_answers.cafe_id = excluded.cafe_id and excluded.reason is not null;
```
The update needs no time window. Only the device holding the 122-bit id can set the reason, and only once. Don't link `methods` by FK: plan 07's `admin_save_cafe` "replaces its methods" (07 line 35), so method ids change on every edit. The function returns `'stored' | 'reason_added' | 'duplicate' | 'capped'`. Bad input raises `22023`; the checks in issue 3 raise `P0002`/`P0001`.

**3. [must fix] Derive `listed_as` like the page, refuse when it disagrees, and keep the chain and the date.**
The page takes the chain's rows for a chain store, otherwise its own rows (`load-data.ts:126`). "Machine" means any of the three machine codes (`map.ts:36`, `codes.ts:63`). A cafe with no espresso row still shows "No espresso machine" (`map.ts:36`), but it has no fact to confirm. A SQL sketch:
```sql
create function public.listed_fact(p_cafe text, out listed_as text, out chain_id text, out checked date)
language sql stable set search_path = '' as $$
  select case when bool_or(m.method in ('espresso_machine','espresso_semi','espresso_auto')) then 'machine' else 'none' end,
         c.chain_id, max(m.checked_at)
  from public.cafes c
  join public.methods m on m.method like 'espresso\_%'
   and ((c.chain_id is null and m.cafe_id = c.id) or (c.chain_id is not null and m.chain_id = c.chain_id))
  where c.id = p_cafe and c.status = 'active'
  group by c.chain_id $$;
```
- No row back means an unknown or inactive cafe, or one with no status: refuse with `P0002`.
- If `p_shown <> listed_as`, the cached page (`[id].astro:24`, `site-data.ts:12`) was stale: refuse with `P0001`.
- The page shows the question only when `cafe.status === 'active' && lead` (`[id].astro:33`). Plan line 60 tests only the status.
- Add a DB test that runs `listed_fact` on every fixture cafe and compares the result with `markerStatus`. This stops the SQL code list and `MACHINE_CODES` from drifting apart.
- Store `chain_id`, not the CTO's boolean, so Doutor answers can be summed per chain (plan 09's guide).

**4. [should fix] A "No" must not touch the fact. The view must count only answers about the current fact.**
Plan §5 rightly keeps status changes with the founder. But `listed_as` alone (decision 5) doesn't cover the commonest case: the founder rechecks after some Noes and the status *stays the same* with a new `checked_at`. Those old Noes then count against a fact that was just confirmed. Fix:
- Group the view by `(cafe_id, listed_as, listed_checked_at)`, and show only the group that matches `listed_fact()` now.
- Leave `reason = 'closed'` out of the yes share and show it in its own `closed_reports` column. It is a `cafes.status` problem, not an espresso one.
- State in the plan that answers never write `methods.checked_at` or `source_type` (PRD §6: every fact needs a link).
- The flow for a No: the view lists the cafe → the founder finds a source → plan 07's editor writes a new method row and date → the old answers drop out of the current group by themselves.

**5. [should fix] Spell out the view's access.**
Use `create view public.listed_answer_counts with (security_invoker = true)`, then `revoke all … from anon`. Either add a policy `for select to authenticated using ((select public.is_admin()))` on the table plus `grant select … to authenticated` (ready for plan 07's account page), or revoke it from `authenticated` too and use only the dashboard. Do not copy `cafes.sql:247-248` (every signed-in user can read). Show days that hit the cap (`count(*) >= 30` per cafe per day) as `capped_days`, so a spam day reads as spam and not as 30 honest Noes.

**6. [should fix] Privacy: timestamps and Worker logs.**
`wrangler.jsonc:10` turns on `observability`. Workers Logs record each invocation's time and request metadata, including the client IP. A row stored at microsecond precision can be joined to that log by time, which ties an IP to an answer. The About line (plan line 35) would then be wrong. Fix:
- Store `created_at` truncated to the hour (the issue 2 DDL already does).
- Never `console.log` the body.
- Change the About line to: "…stored with the cafe and the hour, without your IP or account. Cloudflare's request logs see your IP, as for any page."

The endpoint sends no Supabase session: the session lives in localStorage (`supabase.ts:17`), not in a cookie. That keeps signed-in users anonymous here. Keep it that way: no `Authorization` header from the client.

**7. [should fix] Retention is missing.**
The About page promises "how long" for every kind of data (`about.astro:3`). Pick one, for example: delete answers older than 24 months (`delete from public.listed_answers where created_at < now() - interval '24 months'`), run monthly by hand or by `pg_cron`. Say so on the About page.

**8. [should fix] The Worker endpoint, concretely.**
- **Route:** `src/pages/api/listed.ts` exporting `POST` only. Astro answers other methods with 405. The URL is `/api/listed/`: `trailingSlash: 'always'` (`astro.config.mjs:11`) would redirect a POST without the slash.
- **Request:** the `Origin` header must equal the site origin (403 otherwise). The content type must be `application/json` (415 otherwise; this also forces a CORS preflight that nobody answers). The body must be at most 512 bytes (413). Body shape: `{id:uuid, cafe:slug ≤80, shown:'machine'|'none', answer:'yes'|'no', reason?:'status'|'closed'|'other'}`; anything else is 400, with `reason` only allowed when `answer = 'no'`.
- **Limit:** a Workers Rate Limiting binding in `wrangler.jsonc`: `"ratelimits":[{"name":"LISTED_LIMIT","namespace_id":"1001","simple":{"limit":6,"period":60}}]`, keyed on `cf-connecting-ip`. This counter is held only by Cloudflare. The limit is approximate and per location; periods can be only 10 or 60 s. On 429, send `Retry-After: 60`.
- **Responses:** 200 `{result}` for `stored`, `reason_added`, `duplicate` and `capped`. Send 404 for `P0002`, 409 for a stale page (`P0001`), 400 for `22023`, and 503 when Supabase fails. Every response carries `Cache-Control: no-store`.
- **Client:** on 200 or 409 it shows "Thanks". On 429 or 503 it keeps the answer in localStorage, flags it as unsent, and retries once on the next page view.

**9. [should fix] Cap and lockout.**
Even with the IP limit, 30 per cafe per 24 h still lets a few IPs lock a cafe out. With honest traffic around 1 answer a week (`10-CTO.md:53`), raise the per-cafe cap to 100. Add a site-wide guard of about 2,000 rows a day to bound storage. Take `pg_advisory_xact_lock(hashtext(p_cafe))` before counting.

**10. [nice to have] Migration order against plans 07 and 09.**
This migration only needs `cafes`, `methods` and the plan 08 codes (`20261208000000`). It must sort after `20261210120000_doutor_espresso.sql` (CTO). It must come before plan 07's `admin_save_cafe` only if plan 07 reads `listed_answer_counts` on the account page. Plan 09's `*_chain_data.sql` is independent, but it adds chain stores, which issue 3's chain snapshot covers.

**11. [nice to have] DB test count.**
"+4 DB" (plan line 83) is too few. At least 9 are needed:
- anon can't run the RPC without the key;
- no table access for anon or a member;
- bad input refused;
- unknown, inactive or no-status cafe refused;
- stale `shown` refused;
- a retry is idempotent;
- a reason can be added once, and only to a No;
- the cap;
- the view's access.
