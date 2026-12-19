create or replace function public.get_article_authors(p_ids bigint[])
returns json
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(json_agg(json_build_object('id', a.id, 'username', pf.username, 'avatar_url', pf.avatar_url)), '[]'::json)
  from public.articles a
  join public.profiles pf on pf.id = a.user_id
  where a.id = any (p_ids)
    and (pf.username is not null or pf.avatar_url is not null)
    and (a.status = 'published' or a.user_id = (select auth.uid()));
$$;

revoke execute on function public.get_article_authors(bigint[]) from public;
grant execute on function public.get_article_authors(bigint[]) to anon, authenticated;

notify pgrst, 'reload schema';
