create or replace function public.get_leaderboard(
  p_period text,
  p_year   int,
  p_index  int,
  p_sort   text default 'articles'
)
returns json
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_first_month int;
  v_months      int;
  v_end_date    date;
  v_start       timestamptz;
  v_end         timestamptz;
  v_sort        text := coalesce(p_sort, 'articles');
begin
  if p_year is null or p_year not between 2020 and 2100 or v_sort not in ('articles', 'views') then
    return null;
  end if;

  if p_period = 'month' and p_index between 1 and 12 then
    v_first_month := p_index;
    v_months := 1;
  elsif p_period = 'quarter' and p_index between 1 and 4 then
    v_first_month := (p_index - 1) * 3 + 1;
    v_months := 3;
  else
    return null;
  end if;

  v_end_date := (make_date(p_year, v_first_month, 1) + make_interval(months => v_months))::date;
  v_start := make_timestamptz(p_year, v_first_month, 1, 0, 0, 0, 'Asia/Ho_Chi_Minh');
  v_end := make_timestamptz(
    extract(year from v_end_date)::int, extract(month from v_end_date)::int, 1, 0, 0, 0, 'Asia/Ho_Chi_Minh');

  return (
    select coalesce(json_agg(json_build_object(
             'position', s.place,
             'username', s.username,
             'name', s.full_name,
             'avatar_url', s.avatar_url,
             'articles', s.articles,
             'views', s.views,
             'total_articles', s.total_articles
           ) order by s.pos), '[]'::json)
    from (
      select
        g.*,
        rank() over (
          order by case when v_sort = 'views' then g.views else g.articles end desc
        ) as place,
        row_number() over (
          order by
            case when v_sort = 'views' then g.views else g.articles end desc,
            case when v_sort = 'views' then g.articles else g.views end desc,
            g.first_post asc,
            g.username asc
        ) as pos
      from (
        select
          pf.username,
          pf.full_name,
          pf.avatar_url,
          count(*)                       as articles,
          coalesce(sum(a.view_count), 0) as views,
          min(a.created_at)              as first_post,
          (select count(*) from public.articles t where t.user_id = pf.id) as total_articles
        from public.articles a
        join public.profiles pf on pf.id = a.user_id
        where a.created_at >= v_start
          and a.created_at < v_end
          and pf.username is not null
        group by pf.id, pf.username, pf.full_name, pf.avatar_url
      ) g
    ) s
    where s.pos <= 6
  );
end;
$$;

revoke execute on function public.get_leaderboard(text, int, int, text) from public;
grant  execute on function public.get_leaderboard(text, int, int, text) to anon, authenticated;

alter table public.profiles drop constraint if exists profiles_username_not_leaderboard;
alter table public.profiles
  add constraint profiles_username_not_leaderboard
  check (username is null or username <> 'leaderboard') not valid;

notify pgrst, 'reload schema';

select public.get_leaderboard(
  'month',
  extract(year from now() at time zone 'Asia/Ho_Chi_Minh')::int,
  extract(month from now() at time zone 'Asia/Ho_Chi_Minh')::int
);
