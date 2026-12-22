alter table public.articles
  add column if not exists collaborator_ids uuid[] not null default '{}';
alter table public.articles drop constraint if exists articles_collaborators_max;
alter table public.articles
  add constraint articles_collaborators_max check (cardinality(collaborator_ids) <= 5);

alter table public.article_revisions
  add column if not exists collaborator_ids uuid[];
alter table public.article_revisions drop constraint if exists article_revisions_collaborators_max;
alter table public.article_revisions
  add constraint article_revisions_collaborators_max
  check (collaborator_ids is null or cardinality(collaborator_ids) <= 5);

create index if not exists articles_collaborator_ids_idx
  on public.articles using gin (collaborator_ids);

alter table public.notifications drop constraint if exists notifications_kind_check;
alter table public.notifications
  add constraint notifications_kind_check check (kind in (
    'article_comment',
    'comment_reply',
    'article_submitted',
    'article_published',
    'article_returned',
    'article_collaborator',
    'collab_invite',
    'collab_response',
    'team_request_approved',
    'team_request_rejected'
  ));

create table if not exists public.article_collab_invites (
  article_id   bigint      not null references public.articles (id) on delete cascade,
  user_id      uuid        not null references auth.users (id) on delete cascade,
  invited_by   uuid        not null references auth.users (id) on delete cascade,
  status       text        not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at   timestamptz not null default now(),
  responded_at timestamptz,
  primary key (article_id, user_id)
);

create index if not exists article_collab_invites_user_idx
  on public.article_collab_invites (user_id, status);

alter table public.article_collab_invites enable row level security;
revoke all on public.article_collab_invites from anon, authenticated;

drop function if exists public.collaborators_json(uuid[]);

create or replace function public.collaborators_json(p_article_id bigint, p_ids uuid[], p_public boolean)
returns json
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(json_agg(json_build_object(
    'username', pf.username,
    'name', coalesce(nullif(btrim(pf.full_name), ''), pf.username),
    'avatar_url', pf.avatar_url,
    'status', coalesce(i.status, 'pending')
  ) order by x.pos), '[]'::json)
  from unnest(coalesce(p_ids, '{}')) with ordinality as x(id, pos)
  join public.profiles pf on pf.id = x.id
  left join public.article_collab_invites i on i.article_id = p_article_id and i.user_id = x.id
  where pf.username is not null
    and (not p_public or i.status = 'accepted');
$$;

revoke execute on function public.collaborators_json(bigint, uuid[], boolean) from public, anon, authenticated;

create or replace function public.article_collaborator_ids(p_article_id bigint)
returns uuid[]
language sql
stable
security definer
set search_path = ''
as $$
  select array(
    select distinct x
    from public.articles a
    left join public.article_revisions r on r.article_id = a.id
    cross join lateral unnest(coalesce(a.collaborator_ids, '{}') || coalesce(r.collaborator_ids, '{}')) as x
    where a.id = p_article_id
  );
$$;

revoke execute on function public.article_collaborator_ids(bigint) from public, anon, authenticated;

create or replace function public.find_collaborator(p_username text)
returns json
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid  uuid := (select auth.uid());
  v_name text := lower(btrim(coalesce(p_username, '')));
  v_out  json;
begin
  if v_uid is null then
    raise exception 'not_signed_in' using errcode = '42501';
  end if;
  if v_name !~ '^[a-z0-9][a-z0-9_-]{1,28}[a-z0-9]$' then
    return null;
  end if;
  select json_build_object(
    'username', pf.username,
    'name', coalesce(nullif(btrim(pf.full_name), ''), pf.username),
    'avatar_url', pf.avatar_url,
    'is_me', pf.id = v_uid
  ) into v_out
  from public.profiles pf
  where pf.username = v_name;
  return v_out;
end;
$$;

revoke execute on function public.find_collaborator(text) from public, anon;
grant execute on function public.find_collaborator(text) to authenticated;

create or replace function public.set_my_article_collaborators(p_id bigint, p_usernames text[])
returns json
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid     uuid := (select auth.uid());
  v_a       public.articles;
  v_rev     text;
  v_names   text[];
  v_ids     uuid[] := '{}';
  v_name    text;
  v_id      uuid;
  v_me      text;
  v_title   text;
begin
  if v_uid is null then
    raise exception 'not_signed_in' using errcode = '42501';
  end if;

  select array_agg(n order by pos) into v_names
  from (
    select n, min(pos) as pos
    from unnest(coalesce(p_usernames, '{}')) with ordinality as t(raw, pos)
    cross join lateral (select lower(btrim(coalesce(t.raw, ''))) as n) c
    where c.n <> ''
    group by n
  ) s;
  v_names := coalesce(v_names, '{}');

  if cardinality(v_names) > 5 then
    raise exception 'too_many_collaborators' using errcode = '22023';
  end if;

  foreach v_name in array v_names loop
    select pf.id into v_id from public.profiles pf where pf.username = v_name;
    if v_id is null then
      raise exception 'collaborator_not_found' using errcode = '22023', detail = v_name;
    end if;
    if v_id = v_uid then
      raise exception 'collaborator_self' using errcode = '22023';
    end if;
    v_ids := v_ids || v_id;
  end loop;

  select * into v_a from public.articles a where a.id = p_id and a.user_id = v_uid for update;
  if not found then
    raise exception 'not_found' using errcode = '22023';
  end if;
  v_title := v_a.title;

  if v_a.status in ('draft', 'returned') then
    update public.articles a set collaborator_ids = v_ids where a.id = p_id;
  elsif v_a.status = 'published' then
    select r.status, r.title into v_rev, v_title from public.article_revisions r where r.article_id = p_id for update;
    if v_rev is null then
      v_title := v_a.title;
      if v_ids is distinct from v_a.collaborator_ids then
        raise exception 'locked' using errcode = '22023';
      end if;
    elsif v_rev in ('draft', 'returned') then
      update public.article_revisions r
      set collaborator_ids = v_ids, updated_at = now()
      where r.article_id = p_id;
    else
      raise exception 'locked' using errcode = '22023';
    end if;
  else
    raise exception 'locked' using errcode = '22023';
  end if;

  delete from public.article_collab_invites i
  where i.article_id = p_id
    and i.status in ('pending', 'declined')
    and not (i.user_id = any (public.article_collaborator_ids(p_id)));

  select coalesce(nullif(btrim(pf.full_name), ''), pf.username) into v_me
  from public.profiles pf where pf.id = v_uid;

  foreach v_id in array v_ids loop
    insert into public.article_collab_invites (article_id, user_id, invited_by)
    values (p_id, v_id, v_uid)
    on conflict (article_id, user_id) do nothing;
    if found then
      perform public.push_notification(
        v_id,
        v_uid,
        'collab_invite',
        'Lời mời cộng tác bài viết',
        coalesce(v_me, 'Một tác giả') || ' mời bạn làm cộng tác viên bài “' || coalesce(nullif(btrim(v_title), ''), 'chưa đặt tên') || '”. Bạn chấp nhận thì tên mới hiện trong bài.',
        '/articles/write#loi-moi'
      );
    end if;
  end loop;

  return public.collaborators_json(p_id, v_ids, false);
end;
$$;

revoke execute on function public.set_my_article_collaborators(bigint, text[]) from public, anon;
grant execute on function public.set_my_article_collaborators(bigint, text[]) to authenticated;

create or replace function public.respond_collab_invite(p_id bigint, p_accept boolean)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid    uuid := (select auth.uid());
  v_inv    public.article_collab_invites;
  v_a      public.articles;
  v_next   text := case when p_accept then 'accepted' else 'declined' end;
  v_me     text;
begin
  if v_uid is null then
    raise exception 'not_signed_in' using errcode = '42501';
  end if;
  if p_accept is null then
    raise exception 'bad_action' using errcode = '22023';
  end if;

  select * into v_inv from public.article_collab_invites i
  where i.article_id = p_id and i.user_id = v_uid for update;
  if not found or not (v_uid = any (public.article_collaborator_ids(p_id))) then
    raise exception 'invite_not_found' using errcode = '22023';
  end if;
  if v_inv.status = v_next then
    return v_next;
  end if;
  if v_inv.status = 'declined' then
    raise exception 'invite_closed' using errcode = '22023';
  end if;

  update public.article_collab_invites i
  set status = v_next, responded_at = now()
  where i.article_id = p_id and i.user_id = v_uid;

  select * into v_a from public.articles a where a.id = p_id;
  select coalesce(nullif(btrim(pf.full_name), ''), pf.username) into v_me
  from public.profiles pf where pf.id = v_uid;

  perform public.push_notification(
    v_a.user_id,
    v_uid,
    'collab_response',
    case when p_accept then 'Lời mời cộng tác được chấp nhận'
         when v_inv.status = 'accepted' then 'Cộng tác viên đã gỡ tên'
         else 'Lời mời cộng tác bị từ chối' end,
    coalesce(v_me, 'Cộng tác viên') ||
      case when p_accept then ' đã nhận lời cộng tác bài “'
           when v_inv.status = 'accepted' then ' đã gỡ tên khỏi bài “'
           else ' đã từ chối cộng tác bài “' end ||
      v_a.title || '”.',
    '/articles/write'
  );

  return v_next;
end;
$$;

revoke execute on function public.respond_collab_invite(bigint, boolean) from public, anon;
grant execute on function public.respond_collab_invite(bigint, boolean) to authenticated;

create or replace function public.my_collab_invites()
returns json
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(json_agg(json_build_object(
    'article_id', a.id,
    'title', coalesce(r.title, a.title),
    'topic', coalesce(r.topic, a.topic),
    'article_status', a.status,
    'author_name', a.author_name,
    'author_username', pf.username,
    'status', i.status,
    'invited_at', i.created_at
  ) order by (i.status = 'pending') desc, i.created_at desc), '[]'::json)
  from public.article_collab_invites i
  join public.articles a on a.id = i.article_id
  left join public.article_revisions r on r.article_id = a.id
  left join public.profiles pf on pf.id = a.user_id
  where i.user_id = (select auth.uid())
    and i.status in ('pending', 'accepted')
    and a.status <> 'retracted'
    and i.user_id = any (coalesce(a.collaborator_ids, '{}') || coalesce(r.collaborator_ids, '{}'));
$$;

revoke execute on function public.my_collab_invites() from public, anon;
grant execute on function public.my_collab_invites() to authenticated;

create or replace function public.get_working_collaborators(p_id bigint)
returns json
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_a   public.articles;
  v_ids uuid[];
begin
  if v_uid is null then
    return '[]'::json;
  end if;
  select * into v_a from public.articles a where a.id = p_id;
  if not found or (v_a.user_id is distinct from v_uid and not public.is_reviewer()) then
    return '[]'::json;
  end if;
  select r.collaborator_ids into v_ids from public.article_revisions r where r.article_id = p_id;
  return public.collaborators_json(p_id, coalesce(v_ids, v_a.collaborator_ids), false);
end;
$$;

revoke execute on function public.get_working_collaborators(bigint) from public, anon;
grant execute on function public.get_working_collaborators(bigint) to authenticated;

create or replace function public.get_article_authors(p_ids bigint[])
returns json
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(json_agg(json_build_object(
    'id', a.id,
    'username', pf.username,
    'avatar_url', pf.avatar_url,
    'collaborators', public.collaborators_json(a.id, a.collaborator_ids, true)
  )), '[]'::json)
  from public.articles a
  join public.profiles pf on pf.id = a.user_id
  where a.id = any (p_ids)
    and (pf.username is not null or pf.avatar_url is not null)
    and (a.status = 'published' or a.user_id = (select auth.uid()) or (select public.is_reviewer()));
$$;

revoke execute on function public.get_article_authors(bigint[]) from public;
grant execute on function public.get_article_authors(bigint[]) to anon, authenticated;

create or replace function public.get_public_profile(p_username text)
returns json
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_name text := lower(btrim(coalesce(p_username, '')));
  v_id   uuid;
  v_out  json;
begin
  if v_name !~ '^[a-z0-9][a-z0-9_-]{1,28}[a-z0-9]$' then
    return null;
  end if;

  select pf.id into v_id from public.profiles pf where pf.username = v_name;
  if v_id is null then
    return null;
  end if;

  select json_build_object(
    'username', pf.username,
    'name', pf.full_name,
    'avatar_url', pf.avatar_url,
    'bio', pf.bio,
    'education_degree', pf.education_degree,
    'education_school', pf.education_school,
    'joined_at', u.created_at,
    'projects_count', (
      select count(*) from public.project_members m
      join public.projects pr on pr.id = m.project_id
      where m.user_id = v_id and pr.is_published
    ),
    'contributions_count', (
      select count(*) from public.articles a where a.user_id = v_id and a.status = 'published'
    ),
    'projects', (
      select coalesce(json_agg(json_build_object(
               'id', pr.id, 'title', pr.title, 'level', pr.level, 'tag_type', pr.tag_type,
               'tag_label', pr.tag_label, 'role', m.role, 'github_url', pr.github_url,
               'finished_on', pr.finished_on)
             order by pr.finished_on desc nulls last, pr.id desc), '[]'::json)
      from public.project_members m
      join public.projects pr on pr.id = m.project_id
      where m.user_id = v_id and pr.is_published
    ),
    'collaborations_count', (
      select count(*) from public.articles a
      join public.article_collab_invites i on i.article_id = a.id and i.user_id = v_id and i.status = 'accepted'
      where a.status = 'published' and v_id = any (a.collaborator_ids)
    ),
    'collaborations', (
      select coalesce(json_agg(json_build_object(
               'id', c.id, 'title', c.title, 'topic', c.topic, 'abstract', c.abstract, 'created_at', c.created_at,
               'author_name', c.author_name, 'author_username', c.author_username)
             order by c.created_at desc), '[]'::json)
      from (
        select a.id, a.title, a.topic, a.abstract, a.created_at, a.author_name, pa.username as author_username
        from public.articles a
        join public.article_collab_invites i on i.article_id = a.id and i.user_id = v_id and i.status = 'accepted'
        left join public.profiles pa on pa.id = a.user_id
        where a.status = 'published' and v_id = any (a.collaborator_ids)
        order by a.created_at desc limit 20
      ) c
    ),
    'articles', (
      select coalesce(json_agg(json_build_object('id', a.id, 'title', a.title, 'topic', a.topic, 'abstract', a.abstract, 'created_at', a.created_at)
             order by a.created_at desc), '[]'::json)
      from (
        select a.id, a.title, a.topic, a.abstract, a.created_at from public.articles a
        where a.user_id = v_id and a.status = 'published' order by a.created_at desc limit 20
      ) a
    )
  )
  into v_out
  from public.profiles pf
  join auth.users u on u.id = pf.id
  where pf.id = v_id;

  return v_out;
end;
$$;

revoke execute on function public.get_public_profile(text) from public;
grant execute on function public.get_public_profile(text) to anon, authenticated;

create or replace function public.submit_my_article(p_id bigint)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid     uuid := (select auth.uid());
  v_article public.articles;
  v_rev     public.article_revisions;
begin
  if v_uid is null then
    raise exception 'not_signed_in' using errcode = '42501';
  end if;
  if (select count(*) from public.articles a where a.user_id = v_uid and a.status = 'pending')
     + (select count(*) from public.article_revisions r join public.articles a on a.id = r.article_id
        where a.user_id = v_uid and r.status = 'pending') >= 5 then
    raise exception 'too_many_pending' using errcode = '22023';
  end if;

  select * into v_article from public.articles a where a.id = p_id and a.user_id = v_uid for update;
  if not found then
    raise exception 'locked' using errcode = '22023';
  end if;

  if v_article.status in ('draft', 'returned') then
    if v_article.topic <> 'Thông báo' then
      if char_length(btrim(coalesce(v_article.abstract, ''))) = 0 then
        raise exception 'need_abstract' using errcode = '22023';
      end if;
      if v_article.ai_use is null
         or (v_article.ai_use <> 'none' and char_length(btrim(coalesce(v_article.ai_detail, ''))) = 0)
         or char_length(btrim(coalesce(v_article.contribution, ''))) < 20
         or coalesce(v_article.sources_confirmed, false) = false then
        raise exception 'need_declaration' using errcode = '22023';
      end if;
    end if;
    update public.articles a set status = 'pending', submitted_at = now() where a.id = p_id;
    if to_regprocedure('public.push_notification(uuid,uuid,text,text,text,text)') is not null then
      perform public.push_notification(
        v_uid,
        v_uid,
        'article_submitted',
        'Đã gửi bài viết',
        'Bài viết “' || v_article.title || '” đã được gửi thành công và đang chờ duyệt.',
        '/articles/write'
      );
    end if;
    return;
  end if;

  if v_article.status <> 'published' then
    raise exception 'locked' using errcode = '22023';
  end if;
  select * into v_rev from public.article_revisions r where r.article_id = p_id for update;
  if not found or v_rev.status not in ('draft', 'returned') then
    raise exception 'locked' using errcode = '22023';
  end if;
  if v_rev.title = v_article.title and coalesce(v_rev.abstract, '') = coalesce(v_article.abstract, '')
     and v_rev.content = v_article.content and v_rev.topic = v_article.topic
     and coalesce(v_rev.ai_use, '') = coalesce(v_article.ai_use, '')
     and coalesce(v_rev.ai_detail, '') = coalesce(v_article.ai_detail, '')
     and coalesce(v_rev.tools_detail, '') = coalesce(v_article.tools_detail, '')
     and coalesce(v_rev.contribution, '') = coalesce(v_article.contribution, '')
     and coalesce(v_rev.collaborator_ids, v_article.collaborator_ids, '{}') = coalesce(v_article.collaborator_ids, '{}') then
    raise exception 'no_changes' using errcode = '22023';
  end if;
  if v_rev.topic <> 'Thông báo' then
    if char_length(btrim(coalesce(v_rev.abstract, ''))) = 0 then
      raise exception 'need_abstract' using errcode = '22023';
    end if;
    if v_rev.ai_use is null
       or (v_rev.ai_use <> 'none' and char_length(btrim(coalesce(v_rev.ai_detail, ''))) = 0)
       or char_length(btrim(coalesce(v_rev.contribution, ''))) < 20
       or coalesce(v_rev.sources_confirmed, false) = false then
      raise exception 'need_declaration' using errcode = '22023';
    end if;
  end if;
  if v_rev.bump is null then
    raise exception 'need_bump' using errcode = '22023';
  end if;
  if char_length(btrim(coalesce(v_rev.changelog, ''))) < 10 then
    raise exception 'need_changelog' using errcode = '22023';
  end if;

  update public.article_revisions r set status = 'pending', submitted_at = now(), updated_at = now()
  where r.article_id = p_id;
  if to_regprocedure('public.push_notification(uuid,uuid,text,text,text,text)') is not null then
    perform public.push_notification(
      v_uid,
      v_uid,
      'article_submitted',
      'Đã gửi bản sửa',
      'Bản sửa bài viết “' || v_rev.title || '” đã được gửi thành công và đang chờ duyệt.',
      '/articles/write'
    );
  end if;
end;
$$;

create or replace function public.review_article(p_id bigint, p_action text, p_note text, p_bump text default null)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid     uuid := (select auth.uid());
  v_note    text := nullif(btrim(coalesce(p_note, '')), '');
  v_a       public.articles;
  v_r       public.article_revisions;
  v_bump      text;
  v_version   text;
  v_pub_title text;
  v_old_ids   uuid[];
  v_new_ids   uuid[];
  v_collab    uuid;
begin
  if v_uid is null or not public.is_reviewer() then
    raise exception 'not_reviewer' using errcode = '42501';
  end if;
  if p_action not in ('publish', 'return') then
    raise exception 'bad_action' using errcode = '22023';
  end if;
  if p_action = 'return' and v_note is null then
    raise exception 'need_note' using errcode = '22023';
  end if;
  if char_length(coalesce(v_note, '')) > 3000 then
    raise exception 'note_too_long' using errcode = '22023';
  end if;

  select * into v_a from public.articles a where a.id = p_id for update;
  if not found then
    raise exception 'not_pending' using errcode = '22023';
  end if;
  if v_a.user_id = v_uid or v_uid = any (coalesce(v_a.collaborator_ids, '{}')) then
    raise exception 'own_article' using errcode = '42501';
  end if;

  v_old_ids := case when v_a.status = 'published' then coalesce(v_a.collaborator_ids, '{}') else '{}' end;

  if v_a.status = 'pending' then
    if p_action = 'publish' then
      v_new_ids := coalesce(v_a.collaborator_ids, '{}');
      update public.articles a
      set status = 'published', created_at = now(), reviewed_at = now(), reviewed_by = v_uid
      where a.id = p_id;
      v_version := public.publish_article_version(
        p_id, 'initial', 'Bản đầu tiên', v_uid,
        v_a.title, v_a.topic, v_a.author_name, v_a.abstract, v_a.content,
        v_a.ai_use, v_a.ai_detail, v_a.tools_detail, v_a.contribution);
      v_pub_title := v_a.title;
    else
      update public.articles a set status = 'returned', reviewed_at = now(), reviewed_by = v_uid where a.id = p_id;
    end if;

  elsif v_a.status = 'published' then
    select * into v_r from public.article_revisions r where r.article_id = p_id for update;
    if not found or v_r.status <> 'pending' then
      raise exception 'not_pending' using errcode = '22023';
    end if;
    if v_uid = any (coalesce(v_r.collaborator_ids, '{}')) then
      raise exception 'own_article' using errcode = '42501';
    end if;
    if p_action = 'publish' then
      v_new_ids := coalesce(v_r.collaborator_ids, v_a.collaborator_ids, '{}');
      v_bump := coalesce(nullif(btrim(coalesce(p_bump, '')), ''), v_r.bump);
      if v_bump is null or v_bump not in ('patch', 'minor', 'major') then
        raise exception 'bad_bump' using errcode = '22023';
      end if;
      v_version := public.publish_article_version(
        p_id, v_bump, v_r.changelog, v_uid,
        v_r.title, v_r.topic, v_a.author_name, v_r.abstract, v_r.content,
        v_r.ai_use, v_r.ai_detail, v_r.tools_detail, v_r.contribution);
      v_pub_title := v_r.title;
      update public.articles a
      set title = v_r.title, topic = v_r.topic, abstract = v_r.abstract, content = v_r.content,
          ai_use = v_r.ai_use, ai_detail = v_r.ai_detail, tools_detail = v_r.tools_detail,
          contribution = v_r.contribution, sources_confirmed = v_r.sources_confirmed,
          collaborator_ids = coalesce(v_r.collaborator_ids, a.collaborator_ids),
          reviewed_at = now(), reviewed_by = v_uid
      where a.id = p_id;
      delete from public.article_revisions r where r.article_id = p_id;
    else
      update public.article_revisions r set status = 'returned', updated_at = now() where r.article_id = p_id;
    end if;

  else
    raise exception 'not_pending' using errcode = '22023';
  end if;

  insert into public.article_reviews (article_id, reviewer_id, action, note)
  values (p_id, v_uid,
          case when p_action = 'publish' then 'published' else 'returned' end,
          case when v_version is not null and v_version <> '1.0.0'
               then left('[v' || v_version || '] ' || coalesce(v_note, ''), 3000)
               else v_note end);

  if to_regprocedure('public.push_notification(uuid,uuid,text,text,text,text)') is not null then
    if p_action = 'publish' then
      perform public.push_notification(
        v_a.user_id,
        v_uid,
        'article_published',
        'Bài viết đã được duyệt',
        'Bài viết “' || coalesce(v_pub_title, v_a.title) || '” (v' || v_version || ') đã được duyệt và đăng thành công.',
        '/articles/' || p_id
      );
      foreach v_collab in array coalesce(v_new_ids, '{}') loop
        if not (v_collab = any (v_old_ids)) and v_collab is distinct from v_a.user_id
           and exists (select 1 from public.article_collab_invites i
                       where i.article_id = p_id and i.user_id = v_collab and i.status = 'accepted') then
          perform public.push_notification(
            v_collab,
            v_a.user_id,
            'article_collaborator',
            'Bạn là cộng tác viên của một bài viết',
            'Bạn được ghi tên cộng tác viên trong bài “' || coalesce(v_pub_title, v_a.title) || '” vừa được đăng.',
            '/articles/' || p_id
          );
        end if;
      end loop;
    else
      perform public.push_notification(
        v_a.user_id,
        v_uid,
        'article_returned',
        'Bài viết cần chỉnh sửa',
        'Bài viết “' || v_a.title || '” được trả về kèm góp ý từ ban duyệt.',
        '/articles/write?id=' || p_id
      );
    end if;
  end if;

  return v_version;
end;
$$;

revoke execute on function public.submit_my_article(bigint) from public, anon;
grant execute on function public.submit_my_article(bigint) to authenticated;
revoke execute on function public.review_article(bigint, text, text, text) from public, anon;
grant execute on function public.review_article(bigint, text, text, text) to authenticated;

notify pgrst, 'reload schema';
