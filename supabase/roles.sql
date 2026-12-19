create table if not exists public.user_roles (
  user_id    uuid        not null references auth.users (id) on delete cascade,
  role       text        not null,
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);

alter table public.user_roles drop constraint if exists user_roles_role_valid;
alter table public.user_roles
  add constraint user_roles_role_valid
  check (role in ('admin', 'reviewer', 'writer', 'problem_setter', 'developer', 'media'));

create or replace function public.user_roles_normalize()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.role := replace(lower(btrim(new.role)), ' ', '_');
  return new;
end;
$$;

drop trigger if exists user_roles_normalize on public.user_roles;
create trigger user_roles_normalize
  before insert or update on public.user_roles
  for each row execute function public.user_roles_normalize();

alter table public.user_roles enable row level security;
revoke all on public.user_roles from anon, authenticated;

create or replace function public.get_profile_badges(p_username text)
returns json
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_name text := lower(btrim(coalesce(p_username, '')));
  v_id   uuid;
begin
  if v_name !~ '^[a-z0-9][a-z0-9_-]{1,28}[a-z0-9]$' then
    return null;
  end if;

  select pf.id into v_id from public.profiles pf where pf.username = v_name;
  if v_id is null then
    return null;
  end if;

  return json_build_object(
    'roles', (
      select coalesce(json_agg(r.role order by
        case r.role
          when 'admin' then 0 when 'reviewer' then 1 when 'writer' then 2
          when 'problem_setter' then 3 when 'developer' then 4 else 5
        end), '[]'::json)
      from public.user_roles r
      where r.user_id = v_id
    ),
    'articles_count', (select count(*) from public.articles a where a.user_id = v_id and a.status = 'published')
  );
end;
$$;

revoke execute on function public.get_profile_badges(text) from public;
grant  execute on function public.get_profile_badges(text) to anon, authenticated;

create or replace function public.has_role(p_role text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles r
    where r.user_id = (select auth.uid()) and r.role = lower(btrim(p_role))
  );
$$;

revoke execute on function public.has_role(text) from public, anon;
grant  execute on function public.has_role(text) to authenticated;

notify pgrst, 'reload schema';

insert into public.user_roles (user_id, role)
select p.id, v.role
from (values
  ('hdandz', 'admin'), ('hdandz', 'writer'),
  ('kevinph4n', 'admin'), ('kevinph4n', 'developer')
) as v(username, role)
join public.profiles p on p.username = v.username
on conflict do nothing;

select u.email, pf.username, r.role
from public.user_roles r
join auth.users u on u.id = r.user_id
left join public.profiles pf on pf.id = r.user_id
order by u.email, r.role;
