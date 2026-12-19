alter table public.competitions add column if not exists description text;

alter table public.competitions drop constraint if exists competitions_description_length;
alter table public.competitions
  add constraint competitions_description_length
  check (description is null or char_length(description) <= 2000);

grant select (description) on public.competitions to anon, authenticated;

notify pgrst, 'reload schema';
