create table if not exists public.article_stars (
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  article_id bigint      not null references public.articles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, article_id)
);

create index if not exists article_stars_article_idx on public.article_stars (article_id);

alter table public.article_stars enable row level security;
revoke all on public.article_stars from anon, authenticated;
grant select on public.article_stars to authenticated;

drop policy if exists "article_stars_select_own" on public.article_stars;
create policy "article_stars_select_own"
  on public.article_stars for select
  to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.toggle_article_star(p_article_id bigint)
returns json
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid     uuid := (select auth.uid());
  v_author  uuid;
  v_starred boolean;
begin
  if v_uid is null then
    raise exception 'not_signed_in' using errcode = '42501';
  end if;

  select a.user_id into v_author
  from public.articles a where a.id = p_article_id and a.status = 'published';
  if not found then
    raise exception 'not_found' using errcode = 'P0002';
  end if;
  if v_author = v_uid then
    raise exception 'own_article_star' using errcode = '42501';
  end if;

  delete from public.article_stars s where s.user_id = v_uid and s.article_id = p_article_id;
  if found then
    v_starred := false;
  else
    insert into public.article_stars (user_id, article_id) values (v_uid, p_article_id);
    v_starred := true;
  end if;

  return json_build_object(
    'starred', v_starred,
    'count', (select count(*) from public.article_stars s where s.article_id = p_article_id)
  );
end;
$$;

create or replace function public.get_article_stars(p_ids bigint[])
returns json
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(json_agg(json_build_object(
           'id', a.id,
           'count', (select count(*) from public.article_stars s where s.article_id = a.id),
           'starred', exists (
             select 1 from public.article_stars s
             where s.article_id = a.id and s.user_id = (select auth.uid())
           ),
           'is_mine', a.user_id = (select auth.uid())
         )), '[]'::json)
  from public.articles a
  where a.id = any (p_ids[1:200])
    and a.status = 'published';
$$;

create or replace function public.my_starred_articles()
returns json
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(json_agg(json_build_object(
           'id', a.id,
           'title', a.title,
           'author_name', a.author_name,
           'topic', a.topic,
           'is_pinned', false,
           'view_count', a.view_count,
           'created_at', a.created_at,
           'starred_at', s.created_at
         ) order by s.created_at desc), '[]'::json)
  from public.article_stars s
  join public.articles a on a.id = s.article_id
  where s.user_id = (select auth.uid())
    and a.status = 'published';
$$;

revoke execute on function public.toggle_article_star(bigint)  from public, anon;
revoke execute on function public.get_article_stars(bigint[])  from public;
revoke execute on function public.my_starred_articles()        from public, anon;
grant  execute on function public.toggle_article_star(bigint)  to authenticated;
grant  execute on function public.get_article_stars(bigint[])  to anon, authenticated;
grant  execute on function public.my_starred_articles()        to authenticated;

notify pgrst, 'reload schema';

select a.id, a.title, count(s.*) as so_sao
from public.articles a
left join public.article_stars s on s.article_id = a.id
where a.status = 'published'
group by a.id, a.title
order by so_sao desc, a.id desc
limit 10;
