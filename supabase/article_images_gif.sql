update storage.buckets
set file_size_limit = 5242880,
    allowed_mime_types = array['image/webp', 'image/gif']
where id = 'article-images';

create or replace function public.article_image_article_id(p_name text)
returns bigint
language sql
immutable
set search_path = ''
as $$
  select case
    when p_name ~ '^articles/[0-9]{1,15}/[0-9a-f]{32}\.(webp|gif)$' then split_part(p_name, '/', 2)::bigint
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
    return p_name ~ '^(articles|competitions)/[0-9]{1,15}/[0-9a-f]{32}\.(webp|gif)$';
  end if;
  if v_id is null or not public.article_is_editable_by(v_id, v_uid) then
    return false;
  end if;
  if (select count(*) from storage.objects o
      where o.bucket_id = 'article-images' and o.name like ('articles/' || v_id || '/%')) >= 20 then
    return false;
  end if;
  if (select count(*) from storage.objects o
      where o.bucket_id = 'article-images' and o.owner_id = v_uid::text
        and o.created_at > now() - interval '24 hours') >= 50 then
    return false;
  end if;
  return true;
end;
$$;

revoke execute on function public.article_image_article_id(text) from public, anon;
revoke execute on function public.can_upload_article_image(text) from public, anon;
grant  execute on function public.article_image_article_id(text) to authenticated;
grant  execute on function public.can_upload_article_image(text) to authenticated;

select id, public, file_size_limit, allowed_mime_types from storage.buckets where id = 'article-images';
