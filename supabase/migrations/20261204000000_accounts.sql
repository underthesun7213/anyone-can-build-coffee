-- Accounts, My list and cafe submissions (docs/plans/05-accounts.md, ADR-0008).
--
-- The browser talks to these tables directly with the public key, so RLS is the
-- security boundary: every table has RLS on, and each policy names who may do what.
-- Input rules live here as CHECK constraints too, so a row that skips the form is
-- still rejected (Done when 5).

-- ---------------------------------------------------------------------------
-- Admins: who may accept or reject submissions. Rows are added by the founder in
-- the dashboard (service role); there is no insert/update/delete policy.
-- ---------------------------------------------------------------------------
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admins enable row level security;

create policy "admins: read own row"
  on public.admins for select to authenticated
  using (user_id = (select auth.uid()));

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

-- ---------------------------------------------------------------------------
-- My list: one row per saved cafe. Cafe ids are the slugs from data/cafes.csv.
-- ---------------------------------------------------------------------------
create table public.saved_cafes (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  cafe_id text not null
    constraint saved_cafes_cafe_id_slug check (cafe_id ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(cafe_id) <= 80),
  created_at timestamptz not null default now(),
  primary key (user_id, cafe_id)
);
alter table public.saved_cafes enable row level security;

create policy "saved_cafes: read own"
  on public.saved_cafes for select to authenticated
  using (user_id = (select auth.uid()));

create policy "saved_cafes: add own"
  on public.saved_cafes for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "saved_cafes: remove own"
  on public.saved_cafes for delete to authenticated
  using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Submissions: a new cafe or a correction, reviewed by an admin.
-- ---------------------------------------------------------------------------
create table public.submissions (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null
    constraint submissions_kind check (kind in ('new_cafe', 'correction')),
  cafe_id text
    constraint submissions_cafe_id_slug check (cafe_id is null or (cafe_id ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(cafe_id) <= 80)),
  cafe_name text not null
    constraint submissions_cafe_name_length check (char_length(btrim(cafe_name)) between 1 and 120),
  location text not null
    constraint submissions_location_length check (char_length(btrim(location)) between 1 and 200),
  espresso text
    constraint submissions_espresso check (espresso is null or espresso in ('espresso_semi', 'espresso_auto', 'espresso_none')),
  details text not null default ''
    constraint submissions_details_length check (char_length(details) <= 2000),
  source_url text not null
    constraint submissions_source_url check (source_url ~* '^https?://[^[:space:]]+$' and char_length(source_url) <= 500),
  status text not null default 'pending'
    constraint submissions_status check (status in ('pending', 'accepted', 'rejected')),
  review_note text
    constraint submissions_review_note_length check (review_note is null or char_length(review_note) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint submissions_correction_needs_cafe check (kind <> 'correction' or cafe_id is not null)
);
alter table public.submissions enable row level security;

create index submissions_user_id_idx on public.submissions (user_id);

-- Read: your own, or all of them if you're an admin.
create policy "submissions: read own or admin"
  on public.submissions for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

-- Add: only as yourself, only as pending, with no review note.
create policy "submissions: add own pending"
  on public.submissions for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'pending' and review_note is null);

-- Edit your own while it's pending; it must stay pending and yours.
create policy "submissions: edit own pending"
  on public.submissions for update to authenticated
  using (user_id = (select auth.uid()) and status = 'pending')
  with check (user_id = (select auth.uid()) and status = 'pending' and review_note is null);

-- Admins review: set the status and a note.
create policy "submissions: admin review"
  on public.submissions for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- Delete your own while it's pending.
create policy "submissions: delete own pending"
  on public.submissions for delete to authenticated
  using (user_id = (select auth.uid()) and status = 'pending');

-- Nobody rewrites who sent a submission or when.
create function public.submissions_keep_origin()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.user_id := old.user_id;
  new.created_at := old.created_at;
  new.updated_at := now();
  return new;
end;
$$;

create trigger submissions_keep_origin
  before update on public.submissions
  for each row execute function public.submissions_keep_origin();

-- ---------------------------------------------------------------------------
-- Delete my account (APPI, Done when 7): removes the login, and with it every
-- saved cafe and submission (on delete cascade).
-- ---------------------------------------------------------------------------
create function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'not signed in';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

-- Signed-out visitors get nothing from these tables or functions.
revoke all on public.admins, public.saved_cafes, public.submissions from anon;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;
