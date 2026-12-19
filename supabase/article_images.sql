create table if not exists public.site_editors (
  user_id    uuid        primary key references auth.users (id) on delete cascade,
  note       text,
  created_at timestamptz not null default now()
);

alter table public.site_editors enable row level security;
revoke all on public.site_editors from anon, authenticated;

create or replace function public.is_site_editor()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.site_editors e where e.user_id = (select auth.uid()));
$$;

revoke execute on function public.is_site_editor() from public, anon;
grant  execute on function public.is_site_editor() to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('article-images', 'article-images', true, 2097152, array['image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create or replace function public.article_image_article_id(p_name text)
returns bigint
language sql
immutable
set search_path = ''
as $$
  select case
    when p_name ~ '^articles/[0-9]{1,15}/[0-9a-f]{32}\.webp$' then split_part(p_name, '/', 2)::bigint
  end;
$$;

create or replace function public.can_upload_article_image(p_name text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid   := (select auth.uid());
  v_id  bigint := public.article_image_article_id(p_name);
begin
  if v_uid is null then
    return false;
  end if;

  if public.is_site_editor() then
    return p_name ~ '^(articles|competitions)/[0-9]{1,15}/[0-9a-f]{32}\.webp$';
  end if;

  if v_id is null then
    return false;
  end if;

  if not exists (
    select 1 from public.articles a
    where a.id = v_id and a.user_id = v_uid and a.status in ('draft', 'returned')
  ) then
    return false;
  end if;

  if (
    select count(*) from storage.objects o
    where o.bucket_id = 'article-images' and o.name like ('articles/' || v_id || '/%')
  ) >= 20 then
    return false;
  end if;

  if (
    select count(*) from storage.objects o
    where o.bucket_id = 'article-images'
      and o.owner_id = v_uid::text
      and o.created_at > now() - interval '24 hours'
  ) >= 50 then
    return false;
  end if;

  return true;
end;
$$;

create or replace function public.can_manage_article_image(p_name text, p_delete boolean)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid   := (select auth.uid());
  v_id  bigint := public.article_image_article_id(p_name);
begin
  if v_uid is null then
    return false;
  end if;
  if public.is_site_editor() or public.is_reviewer() then
    return true;
  end if;
  if v_id is null then
    return false;
  end if;
  return exists (
    select 1 from public.articles a
    where a.id = v_id and a.user_id = v_uid
      and (not p_delete or a.status in ('draft', 'returned'))
  );
end;
$$;

revoke execute on function public.article_image_article_id(text) from public, anon;
revoke execute on function public.can_upload_article_image(text) from public, anon;
revoke execute on function public.can_manage_article_image(text, boolean) from public, anon;
grant  execute on function public.article_image_article_id(text) to authenticated;
grant  execute on function public.can_upload_article_image(text) to authenticated;
grant  execute on function public.can_manage_article_image(text, boolean) to authenticated;

drop policy if exists "article_images_insert_editor" on storage.objects;
drop policy if exists "article_images_insert" on storage.objects;
create policy "article_images_insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'article-images' and public.can_upload_article_image(name));

drop policy if exists "article_images_select_editor" on storage.objects;
drop policy if exists "article_images_select" on storage.objects;
create policy "article_images_select"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'article-images' and public.can_manage_article_image(name, false));

drop policy if exists "article_images_delete_editor" on storage.objects;
drop policy if exists "article_images_delete" on storage.objects;
create policy "article_images_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'article-images' and public.can_manage_article_image(name, true));

select id, public, file_size_limit, allowed_mime_types from storage.buckets where id = 'article-images';
