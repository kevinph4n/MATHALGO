alter table public.articles add column if not exists abstract text;

alter table public.articles drop constraint if exists articles_abstract_length;
alter table public.articles
  add constraint articles_abstract_length
  check (abstract is null or char_length(abstract) <= 2000);

grant select (abstract) on public.articles to anon, authenticated;

update public.articles a
set abstract = left(btrim((regexp_split_to_array(
      btrim(regexp_replace(replace(a.content, E'\r', ''), '(^|\n)(#{2,3} [^\n]*|\[(hình|hinh|image) [^\n]*\])', '', 'gi')),
      '\n[ \t]*\n'))[1]), 600)
where a.abstract is null and a.status = 'published';

alter table public.articles alter column topic set default 'Mathematics';

drop function if exists public.save_my_article(bigint, text, text, text);

create or replace function public.save_my_article(
  p_id       bigint,
  p_title    text,
  p_topic    text,
  p_content  text,
  p_abstract text default null
)
returns bigint
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid      uuid := (select auth.uid());
  v_name     text;
  v_title    text := btrim(coalesce(p_title, ''));
  v_topic    text := btrim(coalesce(p_topic, ''));
  v_content  text := coalesce(p_content, '');
  v_abstract text := nullif(btrim(coalesce(p_abstract, '')), '');
  v_status   text;
  v_author   uuid;
  v_id       bigint;
begin
  if v_uid is null then
    raise exception 'not_signed_in' using errcode = '42501';
  end if;

  select coalesce(nullif(btrim(pf.full_name), ''), pf.username) into v_name
  from public.profiles pf where pf.id = v_uid and pf.username is not null;
  if v_name is null then
    raise exception 'need_username' using errcode = '22023';
  end if;
  v_name := left(v_name, 50);

  if char_length(v_title) not between 1 and 200 then
    raise exception 'bad_title' using errcode = '22023';
  end if;
  if char_length(btrim(v_content)) = 0 or char_length(v_content) > 100000 then
    raise exception 'bad_content' using errcode = '22023';
  end if;
  if char_length(coalesce(v_abstract, '')) > 2000 then
    raise exception 'bad_abstract' using errcode = '22023';
  end if;
  if v_topic not in ('AI/ML', 'Algorithms', 'Mathematics', 'Programming')
     and not (v_topic = 'Thông báo' and public.is_reviewer()) then
    raise exception 'bad_topic' using errcode = '22023';
  end if;

  if p_id is null then
    if (select count(*) from public.articles a
        where a.user_id = v_uid and a.status <> 'published') >= 20 then
      raise exception 'too_many_drafts' using errcode = '22023';
    end if;

    insert into public.articles (user_id, author_name, topic, title, abstract, content, status, is_pinned)
    values (v_uid, v_name, v_topic, v_title, v_abstract, v_content, 'draft', false)
    returning id into v_id;
    return v_id;
  end if;

  select a.user_id, a.status into v_author, v_status
  from public.articles a where a.id = p_id for update;
  if not found or v_author is distinct from v_uid then
    raise exception 'not_found' using errcode = 'P0002';
  end if;
  if v_status not in ('draft', 'returned') then
    raise exception 'locked' using errcode = '22023';
  end if;

  update public.articles a
  set title = v_title, topic = v_topic, abstract = v_abstract, content = v_content, author_name = v_name
  where a.id = p_id;
  return p_id;
end;
$$;

create or replace function public.submit_my_article(p_id bigint)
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
  if (select count(*) from public.articles a where a.user_id = v_uid and a.status = 'pending') >= 5 then
    raise exception 'too_many_pending' using errcode = '22023';
  end if;
  if exists (
    select 1 from public.articles a
    where a.id = p_id and a.user_id = v_uid
      and a.topic <> 'Thông báo' and char_length(btrim(coalesce(a.abstract, ''))) = 0
  ) then
    raise exception 'need_abstract' using errcode = '22023';
  end if;

  update public.articles a
  set status = 'pending', submitted_at = now()
  where a.id = p_id and a.user_id = v_uid and a.status in ('draft', 'returned');
  if not found then
    raise exception 'locked' using errcode = '22023';
  end if;
end;
$$;

revoke execute on function public.save_my_article(bigint, text, text, text, text) from public, anon;
grant  execute on function public.save_my_article(bigint, text, text, text, text) to authenticated;

notify pgrst, 'reload schema';
