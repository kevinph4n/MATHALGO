alter default privileges for role postgres in schema public
  revoke execute on functions from public, anon, authenticated;

do $$
begin
  if to_regprocedure('public.valid_static_images(text[])') is not null then
    revoke execute on function public.valid_static_images(text[]) from public, anon, authenticated;
  end if;
end $$;

do $$
declare
  f record;
begin
  for f in
    select p.oid::regprocedure as sig
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.prorettype = 'trigger'::regtype
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', f.sig);
  end loop;
end $$;

alter table public.articles drop constraint if exists articles_content_not_blank;
alter table public.articles
  add constraint articles_content_not_blank check (content ~ '\S') not valid;

notify pgrst, 'reload schema';

select p.proname
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and has_function_privilege('anon', p.oid, 'EXECUTE')
  and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
order by 1;
