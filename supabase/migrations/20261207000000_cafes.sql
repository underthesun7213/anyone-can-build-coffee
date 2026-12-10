-- Cafe data in the database (docs/plans/06-cafes-in-db.md, ADR-0009).
--
-- The four sheets of PRD §9 become four tables with the same column names. The
-- rules that scripts/validate-data.ts used to check on the CSV files are here now,
-- as constraints and triggers, so a bad row is refused however it is written
-- (dashboard, SQL or API). Anyone may read; only an admin may write.

-- Shared checks ------------------------------------------------------------
create function public.is_slug(value text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select value ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(value) <= 80;
$$;

create function public.is_web_url(value text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select value ~* '^https?://[^[:space:]]+$' and char_length(value) <= 500;
$$;

-- Inside Japan, so swapped lat/lng is caught (data-validation.md V-C05).
create function public.in_japan(lat double precision, lng double precision)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select lat between 20 and 46 and lng between 122 and 154;
$$;

-- Who changed a row, and when (the git history the CSV files used to have).
create function public.stamp_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end;
$$;

-- Stations ------------------------------------------------------------------
create table public.stations (
  id text primary key constraint stations_id_slug check (public.is_slug(id)),
  name_en text not null constraint stations_name_en check (char_length(btrim(name_en)) between 1 and 120),
  name_ja text not null constraint stations_name_ja check (char_length(btrim(name_ja)) between 1 and 120),
  lat double precision not null,
  lng double precision not null,
  source text not null constraint stations_source check (char_length(btrim(source)) between 1 and 300),
  updated_at timestamptz not null default now(),
  updated_by uuid,
  constraint stations_in_japan check (public.in_japan(lat, lng))
);

-- Chains --------------------------------------------------------------------
create table public.chains (
  id text primary key constraint chains_id_slug check (public.is_slug(id)),
  name_en text not null constraint chains_name_en check (char_length(btrim(name_en)) between 1 and 120),
  name_ja text not null constraint chains_name_ja check (char_length(btrim(name_ja)) between 1 and 120),
  site_url text not null constraint chains_site_url check (public.is_web_url(site_url)),
  note_en text not null default '' constraint chains_note_en check (char_length(note_en) <= 500),
  note_ja text not null default '' constraint chains_note_ja check (char_length(note_ja) <= 500),
  checked_at date not null,
  updated_at timestamptz not null default now(),
  updated_by uuid
);

-- Cafes ---------------------------------------------------------------------
create table public.cafes (
  id text primary key constraint cafes_id_slug check (public.is_slug(id)),
  name_en text not null constraint cafes_name_en check (char_length(btrim(name_en)) between 1 and 120),
  name_ja text not null constraint cafes_name_ja check (char_length(btrim(name_ja)) between 1 and 120),
  address_en text not null default '' constraint cafes_address_en check (char_length(address_en) <= 200),
  address_ja text not null default '' constraint cafes_address_ja check (char_length(address_ja) <= 200),
  lat double precision not null,
  lng double precision not null,
  coord_source text not null constraint cafes_coord_source check (coord_source in ('osm', 'geocoded')),
  osm_id text not null default '' constraint cafes_osm_id check (osm_id = '' or osm_id ~ '^(node|way|relation)/[0-9]+$'),
  station_id text references public.stations (id) on update cascade,
  status text not null default 'active' constraint cafes_status check (status in ('active', 'closed', 'moved')),
  moved_to text references public.cafes (id) on update cascade,
  chain_id text references public.chains (id) on update cascade,
  cafe_url text not null default '' constraint cafes_cafe_url check (cafe_url = '' or public.is_web_url(cafe_url)),
  social_url text not null default '' constraint cafes_social_url check (social_url = '' or public.is_web_url(social_url)),
  updated_at timestamptz not null default now(),
  updated_by uuid,
  constraint cafes_in_japan check (public.in_japan(lat, lng)),
  constraint cafes_has_address check (btrim(address_en) <> '' or btrim(address_ja) <> ''),
  constraint cafes_moved_needs_target check (status <> 'moved' or moved_to is not null),
  constraint cafes_not_moved_to_self check (moved_to is null or moved_to <> id)
);

-- Notes for the admin only (was cafes.csv internal_note, which was public).
create table public.cafe_notes (
  cafe_id text primary key references public.cafes (id) on update cascade on delete cascade,
  note text not null constraint cafe_notes_note check (char_length(note) <= 2000),
  updated_at timestamptz not null default now(),
  updated_by uuid
);

-- Methods -------------------------------------------------------------------
create table public.methods (
  id bigint generated always as identity primary key,
  cafe_id text references public.cafes (id) on update cascade on delete cascade,
  chain_id text references public.chains (id) on update cascade on delete cascade,
  method text not null constraint methods_method check (method in (
    'espresso_semi', 'espresso_auto', 'espresso_none',
    'hand_drip', 'siphon', 'french_press', 'aeropress', 'batch_brew', 'premade')),
  source_type text not null constraint methods_source_type check (source_type in ('cafe_site', 'cafe_social', 'owner', 'third_party')),
  source_url text not null constraint methods_source_url check (public.is_web_url(source_url)),
  source_url_2 text not null default '' constraint methods_source_url_2 check (source_url_2 = '' or public.is_web_url(source_url_2)),
  checked_at date not null,
  updated_at timestamptz not null default now(),
  updated_by uuid,
  constraint methods_one_owner check ((cafe_id is null) <> (chain_id is null))
);
-- The same method twice for one cafe or chain (V-M09).
create unique index methods_unique_per_owner on public.methods (coalesce(cafe_id, ''), coalesce(chain_id, ''), method);

-- Rules that look at other rows --------------------------------------------
create function public.check_cafe_rules()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  next_id text := new.moved_to;
  hops int := 0;
begin
  -- moved_to must not loop (V-CA08, V-CA09).
  while next_id is not null loop
    if next_id = new.id then
      raise exception 'moved_to loops back to "%"', new.id using errcode = 'check_violation';
    end if;
    hops := hops + 1;
    exit when hops > 100;
    select c.moved_to into next_id from public.cafes c where c.id = next_id;
  end loop;
  -- A chain store uses its chain's methods and has none of its own.
  if new.chain_id is not null and exists (select 1 from public.methods m where m.cafe_id = new.id) then
    raise exception 'cafe "%" has its own methods, so it can''t become a chain store', new.id using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create function public.check_method_rules()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.checked_at > (now() at time zone 'Asia/Tokyo')::date + 1 then
    raise exception 'checked_at % is in the future', new.checked_at using errcode = 'check_violation';
  end if;
  if new.cafe_id is not null and exists (select 1 from public.cafes c where c.id = new.cafe_id and c.chain_id is not null) then
    raise exception '"%" is a chain store; it uses its chain''s methods', new.cafe_id using errcode = 'check_violation';
  end if;
  -- "No espresso machine" can't sit with a machine (data-validation.md §4.6).
  if new.method like 'espresso_%' and exists (
    select 1 from public.methods m
    where m.id is distinct from new.id
      and m.cafe_id is not distinct from new.cafe_id
      and m.chain_id is not distinct from new.chain_id
      and m.method like 'espresso_%'
      and (m.method = 'espresso_none') <> (new.method = 'espresso_none')
  ) then
    raise exception '"espresso_none" can''t be listed together with an espresso machine' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create function public.check_chain_rules()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.checked_at > (now() at time zone 'Asia/Tokyo')::date + 1 then
    raise exception 'checked_at % is in the future', new.checked_at using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger cafes_rules before insert or update on public.cafes for each row execute function public.check_cafe_rules();
create trigger methods_rules before insert or update on public.methods for each row execute function public.check_method_rules();
create trigger chains_rules before insert or update on public.chains for each row execute function public.check_chain_rules();

create trigger stations_stamp before insert or update on public.stations for each row execute function public.stamp_change();
create trigger chains_stamp before insert or update on public.chains for each row execute function public.stamp_change();
create trigger cafes_stamp before insert or update on public.cafes for each row execute function public.stamp_change();
create trigger cafe_notes_stamp before insert or update on public.cafe_notes for each row execute function public.stamp_change();
create trigger methods_stamp before insert or update on public.methods for each row execute function public.stamp_change();

-- An active independent cafe or a chain with no espresso status can't be refused
-- row by row (the cafe is added before its methods), so the admin sees it here.
create view public.data_problems
with (security_invoker = true)
as
  select 'cafe'::text as kind, c.id, 'no espresso status'::text as problem
  from public.cafes c
  where c.status = 'active' and c.chain_id is null
    and not exists (select 1 from public.methods m where m.cafe_id = c.id and m.method like 'espresso_%')
  union all
  select 'chain', ch.id, 'no espresso status'
  from public.chains ch
  where not exists (select 1 from public.methods m where m.chain_id = ch.id and m.method like 'espresso_%');

-- Who may read and write ----------------------------------------------------
alter table public.stations enable row level security;
alter table public.chains enable row level security;
alter table public.cafes enable row level security;
alter table public.cafe_notes enable row level security;
alter table public.methods enable row level security;

create policy "stations: anyone reads" on public.stations for select to anon, authenticated using (true);
create policy "chains: anyone reads" on public.chains for select to anon, authenticated using (true);
create policy "cafes: anyone reads" on public.cafes for select to anon, authenticated using (true);
create policy "methods: anyone reads" on public.methods for select to anon, authenticated using (true);

create policy "stations: admin writes" on public.stations for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "chains: admin writes" on public.chains for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "cafes: admin writes" on public.cafes for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "methods: admin writes" on public.methods for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "cafe_notes: admin only" on public.cafe_notes for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- Who changed a row is for the admin, not the public.
revoke all on public.stations, public.chains, public.cafes, public.methods, public.cafe_notes from anon, authenticated;
grant select (id, name_en, name_ja, lat, lng, source, updated_at) on public.stations to anon, authenticated;
grant select (id, name_en, name_ja, site_url, note_en, note_ja, checked_at, updated_at) on public.chains to anon, authenticated;
grant select (id, name_en, name_ja, address_en, address_ja, lat, lng, coord_source, osm_id, station_id, status, moved_to,
              chain_id, cafe_url, social_url, updated_at) on public.cafes to anon, authenticated;
grant select (id, cafe_id, chain_id, method, source_type, source_url, source_url_2, checked_at, updated_at) on public.methods to anon, authenticated;
-- Admins write through RLS; the column grants below let the policies apply.
grant insert, update, delete on public.stations, public.chains, public.cafes, public.methods, public.cafe_notes to authenticated;
grant select on public.cafe_notes to authenticated;
revoke all on public.data_problems from anon;
grant select on public.data_problems to authenticated;

revoke execute on function public.check_cafe_rules(), public.check_method_rules(), public.check_chain_rules(), public.stamp_change() from public, anon, authenticated;
