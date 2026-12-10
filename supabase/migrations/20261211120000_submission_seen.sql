-- Submissions say how the sender knows: at the cafe, or online (founder, 2026-12-11; PRD §21 decision 7).
-- "Online" still needs the link to the page they saw. "At the cafe" has no link: the founder looks for
-- one before anything is published, because every fact on the site still needs a source (decision 1 of v0.7).
-- Older rows all had a link, so they become 'online'.

alter table public.submissions
  add column seen text not null default 'online'
    constraint submissions_seen check (seen in ('in_person', 'online'));

alter table public.submissions drop constraint submissions_source_url;
alter table public.submissions add constraint submissions_source_url check (
  (seen = 'in_person' and source_url = '')
  or (source_url ~* '^https?://[^[:space:]]+$' and char_length(source_url) <= 500)
);
