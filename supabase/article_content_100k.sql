alter table public.articles drop constraint if exists articles_content_length;
alter table public.articles
  add constraint articles_content_length
  check (char_length(content) between 1 and 100000);

do $$
declare
  r record;
begin
  for r in
    select conname
    from pg_constraint
    where conrelid = 'public.article_revisions'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) like '%char_length(content)%50000%'
  loop
    execute format('alter table public.article_revisions drop constraint %I', r.conname);
  end loop;
end $$;

alter table public.article_revisions drop constraint if exists article_revisions_content_length;
alter table public.article_revisions
  add constraint article_revisions_content_length
  check (char_length(content) between 1 and 100000);

do $$
declare
  r record;
begin
  for r in
    select p.oid
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.prokind = 'f'
      and pg_get_functiondef(p.oid) like '%char_length(v_content) > 50000%'
  loop
    execute replace(pg_get_functiondef(r.oid), 'char_length(v_content) > 50000', 'char_length(v_content) > 100000');
  end loop;
end $$;
