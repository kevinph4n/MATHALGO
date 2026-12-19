create table if not exists public.tree_layout (
  article_id bigint      primary key references public.articles (id) on delete cascade,
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  x          real        not null,
  y          real        not null,
  updated_at timestamptz not null default now()
);

alter table public.tree_layout drop constraint if exists tree_layout_in_frame;
alter table public.tree_layout
  add constraint tree_layout_in_frame check (x between 0 and 1000 and y between 0 and 1250);

create index if not exists tree_layout_user_idx on public.tree_layout (user_id);

alter table public.tree_layout enable row level security;
revoke all on public.tree_layout from anon, authenticated;

create table if not exists public.tree_settings (
  user_id    uuid        primary key default auth.uid() references auth.users (id) on delete cascade,
  style      text        not null default 'default',
  updated_at timestamptz not null default now()
);

alter table public.tree_settings drop constraint if exists tree_settings_style_valid;
alter table public.tree_settings
  add constraint tree_settings_style_valid check (style in ('default', 'spring', 'summer', 'autumn', 'winter'));

alter table public.tree_settings enable row level security;
revoke all on public.tree_settings from anon, authenticated;

create or replace function public.get_contribution_tree(p_username text)
returns json
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_name     text := lower(btrim(coalesce(p_username, '')));
  v_id       uuid;
  v_is_owner boolean;
begin
  if v_name !~ '^[a-z0-9][a-z0-9_-]{1,28}[a-z0-9]$' then
    return null;
  end if;

  select pf.id into v_id from public.profiles pf where pf.username = v_name;
  if v_id is null then
    return null;
  end if;
  v_is_owner := v_id = (select auth.uid());

  return (
    select json_build_object(
      'username', pf.username,
      'name', pf.full_name,
      'avatar_url', pf.avatar_url,
      'joined_at', u.created_at,
      'is_owner', v_is_owner,
      'tree_style', (select ts.style from public.tree_settings ts where ts.user_id = v_id),
      'articles', (
        select coalesce(json_agg(json_build_object(
                 'id', a.id,
                 'title', a.title,
                 'topic', a.topic,
                 'status', a.status,
                 'date', case when a.status = 'published' then a.created_at else a.updated_at end,
                 'stars', (select count(*) from public.article_stars s where s.article_id = a.id),
                 'views', case when a.status = 'published' then a.view_count else 0 end
               ) order by case when a.status = 'published' then a.created_at else a.updated_at end desc), '[]'::json)
        from public.articles a
        where a.user_id = v_id
          and (a.status = 'published' or v_is_owner)
      ),
      'layout', (
        select coalesce(json_agg(json_build_object('article_id', t.article_id, 'x', t.x, 'y', t.y)), '[]'::json)
        from public.tree_layout t
        join public.articles a on a.id = t.article_id
        where t.user_id = v_id and a.status = 'published'
      ),
      'champion_months', (
        with monthly as (
          select a.user_id,
                 to_char(a.created_at at time zone 'Asia/Ho_Chi_Minh', 'YYYY-MM') as m,
                 count(*) as c
          from public.articles a
          join public.profiles p2 on p2.id = a.user_id
          where a.status = 'published' and p2.username is not null
          group by 1, 2
        )
        select coalesce(json_agg(mine.m order by mine.m), '[]'::json)
        from monthly mine
        where mine.user_id = v_id
          and mine.c = (select max(o.c) from monthly o where o.m = mine.m)
      )
    )
    from public.profiles pf
    join auth.users u on u.id = pf.id
    where pf.id = v_id
  );
end;
$$;

drop function if exists public.save_tree_layout(jsonb);
create or replace function public.save_tree_layout(p_layout jsonb, p_style text default null)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
begin
  if v_uid is null then
    raise exception 'not_signed_in' using errcode = '42501';
  end if;
  if p_layout is null or jsonb_typeof(p_layout) <> 'array' or jsonb_array_length(p_layout) > 500 then
    raise exception 'bad_layout' using errcode = '22023';
  end if;
  if p_style is not null and p_style not in ('default', 'spring', 'summer', 'autumn', 'winter') then
    raise exception 'bad_style' using errcode = '22023';
  end if;

  if p_style is not null then
    insert into public.tree_settings (user_id, style, updated_at)
    values (v_uid, p_style, now())
    on conflict (user_id) do update set style = excluded.style, updated_at = now();
  end if;

  delete from public.tree_layout t where t.user_id = v_uid;

  insert into public.tree_layout (article_id, user_id, x, y)
  select distinct on ((e ->> 'article_id')::bigint)
         (e ->> 'article_id')::bigint, v_uid,
         least(1000, greatest(0, (e ->> 'x')::real)),
         least(1250, greatest(0, (e ->> 'y')::real))
  from jsonb_array_elements(p_layout) e
  join public.articles a on a.id = (e ->> 'article_id')::bigint
  where a.user_id = v_uid
    and a.status = 'published'
    and jsonb_typeof(e -> 'x') = 'number'
    and jsonb_typeof(e -> 'y') = 'number';
end;
$$;

revoke execute on function public.get_contribution_tree(text) from public;
revoke execute on function public.save_tree_layout(jsonb, text) from public, anon;
grant  execute on function public.get_contribution_tree(text) to anon, authenticated;
grant  execute on function public.save_tree_layout(jsonb, text) to authenticated;

notify pgrst, 'reload schema';

select public.get_contribution_tree('hdandz');
