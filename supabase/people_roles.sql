begin;

insert into public.people_teams (slug, name, responsibility, kind, sort_order)
values
  ('tpm', 'Technical Product Manager (TPM)', '', 'contributor', 1),
  ('research-fellows', 'Research Fellows', '', 'contributor', 2),
  ('engineering', 'Engineering', '', 'contributor', 3),
  ('pd-xd', 'Product Design and Experience Design (PD & XD)', '', 'contributor', 4),
  ('executive-assistants', 'Executive Assistants', '', 'contributor', 5),
  ('advisory-board', 'Advisory Board', '', 'contributor', 6),
  ('alumni', 'Alumni', '', 'contributor', 7)
on conflict (slug) do update
  set name = excluded.name,
      responsibility = excluded.responsibility,
      kind = excluded.kind,
      sort_order = excluded.sort_order;

update public.people set team_slug = 'tpm', role = 'Co-Founder & Technical Product Manager | K26 FMCS - HCMUS' where id = 1;
update public.people set team_slug = 'tpm', role = 'Co-Founder & Technical Product Manager | K26 FMCS - HCMUS' where id = 2;
update public.people set team_slug = 'engineering', role = 'Software Engineer | K26 FMCS - HCMUS' where id = 3;
update public.people set team_slug = 'pd-xd', role = 'Product & Experience Designer | K26 FMCS - HCMUS' where id = 4;
update public.people set team_slug = 'engineering', role = 'Software Engineer | K26 FMCS - HCMUS' where id = 5;
update public.people set team_slug = 'research-fellows', role = 'Research Assistant | K26 FIT - HCMUS' where id = 6;
update public.people set team_slug = 'pd-xd', role = 'Marketing & Media | K52 SIBM - UEH' where id = 7;

delete from public.people_teams
where slug in (
  'founding-team', 'advisors', 'technical-writers', 'problem-set-contributors',
  'developers', 'media-contributors', 'academic-reviewers', 'research-assistants'
);

commit;

select t.sort_order, t.name, p.id, p.vietnamese_name, p.role
from public.people_teams t
left join public.people p on p.team_slug = t.slug
order by t.sort_order, p.sort_order, p.id;
