-- Plan 08 (2026-12-08): the main question is "is there an espresso machine?".
-- New code espresso_machine: espresso or an Americano made on a machine, type not known.
-- espresso_semi and espresso_auto stay, and also mean "has a machine".

alter table public.methods drop constraint methods_method;
alter table public.methods add constraint methods_method check (method in (
  'espresso_machine', 'espresso_semi', 'espresso_auto', 'espresso_none',
  'hand_drip', 'siphon', 'french_press', 'aeropress', 'batch_brew', 'premade'));

alter table public.submissions drop constraint submissions_espresso;
alter table public.submissions add constraint submissions_espresso check (
  espresso is null or espresso in ('espresso_machine', 'espresso_semi', 'espresso_auto', 'espresso_none'));

create or replace function public.check_method_rules()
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
  -- "Machine, type not known" can't sit with a known type (semi or auto): use the known one.
  if new.method in ('espresso_machine', 'espresso_semi', 'espresso_auto') and exists (
    select 1 from public.methods m
    where m.id is distinct from new.id
      and m.cafe_id is not distinct from new.cafe_id
      and m.chain_id is not distinct from new.chain_id
      and m.method in ('espresso_machine', 'espresso_semi', 'espresso_auto')
      and (m.method = 'espresso_machine') <> (new.method = 'espresso_machine')
  ) then
    raise exception '"espresso_machine" can''t be listed together with a known machine type' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;
