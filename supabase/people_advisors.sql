alter table public.people_teams drop constraint if exists people_teams_valid;
alter table public.people_teams
  add constraint people_teams_valid
  check (
    slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
    and char_length(slug) <= 40
    and char_length(btrim(name)) between 1 and 80
    and char_length(responsibility) <= 300
    and kind in ('founding', 'advisor', 'contributor')
  );

insert into public.people_teams (slug, name, responsibility, kind, sort_order)
values ('advisors', 'Advisors', 'Faculty members who advise MathAlgo on academic direction and content quality.', 'advisor', 0)
on conflict (slug) do nothing;

select slug, name, kind, sort_order from public.people_teams order by kind, sort_order;
