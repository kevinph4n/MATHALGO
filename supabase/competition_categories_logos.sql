alter table public.competitions drop constraint if exists competitions_category_valid;

update public.competitions set category = 'Programming Contest' where category = 'Competitive Programming';
update public.competitions set category = 'Startup / Startup Ideation' where category = 'Others';

alter table public.competitions
  add constraint competitions_category_valid
  check (category in (
    'Hackathon',
    'Business Case',
    'Quant',
    'Mathematics Contest',
    'Programming Contest',
    'Startup / Startup Ideation'
  ));

alter table public.competitions add column if not exists organizer text;
alter table public.competitions add column if not exists logo text;

alter table public.competitions drop constraint if exists competitions_organizer_length;
alter table public.competitions
  add constraint competitions_organizer_length
  check (organizer is null or char_length(btrim(organizer)) between 1 and 120);

alter table public.competitions drop constraint if exists competitions_logo_valid;
alter table public.competitions
  add constraint competitions_logo_valid
  check (logo is null or public.valid_static_images(array[logo]));

grant select (organizer, logo) on public.competitions to anon, authenticated;

update public.competitions c
set organizer = coalesce(c.organizer, v.organizer),
    logo = coalesce(c.logo, v.logo)
from (
  values
    ('Startup Challenge 2027%', null, 'img/competitions/logos/startup-challenge.webp'),
    ('%IT GOT TALENT%', 'HUTECH', 'img/competitions/logos/hutech.webp'),
    ('Momo TechDay%', 'MoMo', 'img/competitions/logos/momo.webp'),
    ('%NASA Space Apps%', 'NASA Space Apps', 'img/competitions/logos/nasa-space-apps.webp'),
    ('Avalanche Team1%', 'Team1 Vietnam', 'img/competitions/logos/avalanche-team1.webp'),
    ('RMIT Hack-a-Venture%', 'RMIT Vietnam FinTech Club', 'img/competitions/logos/rmit-hack-a-venture.webp'),
    ('RMIT Hackathon%', 'RMIT', 'img/competitions/logos/rmit.webp'),
    ('Swin-Biz-Rockstar%', null, 'img/competitions/logos/swin-biz-rockstar.webp'),
    ('Regional Codex Hackathon%', 'Sea', 'img/competitions/logos/sea.webp')
) as v(pattern, organizer, logo)
where c.title ilike v.pattern;

notify pgrst, 'reload schema';

select id, category, organizer, logo, title
from public.competitions
order by id;
