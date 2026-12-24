create table if not exists public.team_requests (
  id                    bigint generated always as identity primary key,
  user_id               uuid        not null references auth.users (id) on delete cascade,
  contact_email         text        not null,
  competition_name      text        not null,
  competition_link      text        not null,
  registration_deadline date        not null,
  competition_summary   text        not null,
  teammates_wanted      text        not null,
  slots                 smallint    not null,
  idea                  text        not null,
  status                text        not null default 'pending',
  review_note           text,
  reviewed_by           uuid        references auth.users (id) on delete set null,
  reviewed_at           timestamptz,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now() 
);

alter table public.team_requests drop constraint if exists team_requests_valid;
alter table public.team_requests
  add constraint team_requests_valid
  check (
    contact_email ~ '^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$'
    and char_length(contact_email) <= 254
    and char_length(btrim(competition_name)) between 3 and 120
    and competition_link ~ '^https://[^\s<>"]+$'
    and char_length(competition_link) <= 2000
    and char_length(btrim(competition_summary)) between 20 and 400
    and char_length(btrim(teammates_wanted)) between 20 and 600
    and slots between 1 and 10
    and char_length(btrim(idea)) between 20 and 1000
    and status in ('pending', 'approved', 'rejected', 'closed')
    and (review_note is null or char_length(review_note) <= 500)
  );

create index if not exists team_requests_status_idx
  on public.team_requests (status, registration_deadline);
create index if not exists team_requests_user_idx
  on public.team_requests (user_id, created_at desc);

alter table public.team_requests enable row level security;
revoke all on public.team_requests from anon, authenticated;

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

create or replace function public.team_request_json(p_r public.team_requests, p_with_email boolean)
returns json
language sql
stable
security definer
set search_path = ''
as $$
  select json_build_object(
    'id', p_r.id,
    'competition_name', p_r.competition_name,
    'competition_link', p_r.competition_link,
    'registration_deadline', p_r.registration_deadline,
    'competition_summary', p_r.competition_summary,
    'teammates_wanted', p_r.teammates_wanted,
    'slots', p_r.slots,
    'idea', p_r.idea,
    'status', p_r.status,
    'review_note', p_r.review_note,
    'created_at', p_r.created_at,
    'reviewed_at', p_r.reviewed_at,
    'contact_email', case when p_with_email then p_r.contact_email end,
    'author_username', pf.username,
    'author_name', coalesce(nullif(btrim(pf.full_name), ''), pf.username),
    'author_avatar', pf.avatar_url
  )
  from public.profiles pf
  where pf.id = p_r.user_id;
$$;

revoke execute on function public.team_request_json(public.team_requests, boolean) from public, anon, authenticated;

create or replace function public.submit_team_request(
  p_contact_email         text,
  p_competition_name      text,
  p_competition_link      text,
  p_registration_deadline date,
  p_competition_summary   text,
  p_teammates_wanted      text,
  p_slots                 int,
  p_idea                  text,
  p_confirmed             boolean
)
returns bigint
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid   uuid := (select auth.uid());
  v_today date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  v_id    bigint;
begin
  if v_uid is null then
    raise exception 'not_signed_in' using errcode = '42501';
  end if;
  if not exists (select 1 from public.profiles pf where pf.id = v_uid and pf.username is not null) then
    raise exception 'need_username' using errcode = '22023';
  end if;
  if p_confirmed is not true then
    raise exception 'need_confirm' using errcode = '22023';
  end if;
  if p_registration_deadline is null or p_registration_deadline < v_today then
    raise exception 'deadline_passed' using errcode = '22023';
  end if;
  if (select count(*) from public.team_requests r where r.user_id = v_uid and r.status = 'pending') >= 3 then
    raise exception 'too_many_pending' using errcode = '22023';
  end if;
  if (select count(*) from public.team_requests r where r.user_id = v_uid and r.created_at > now() - interval '1 day') >= 5 then
    raise exception 'rate_limited' using errcode = '22023';
  end if;

  insert into public.team_requests (
    user_id, contact_email, competition_name, competition_link, registration_deadline,
    competition_summary, teammates_wanted, slots, idea
  )
  values (
    v_uid,
    lower(btrim(coalesce(p_contact_email, ''))),
    btrim(coalesce(p_competition_name, '')),
    btrim(coalesce(p_competition_link, '')),
    p_registration_deadline,
    btrim(coalesce(p_competition_summary, '')),
    btrim(coalesce(p_teammates_wanted, '')),
    p_slots,
    btrim(coalesce(p_idea, ''))
  )
  returning id into v_id;

  return v_id;
exception
  when check_violation then
    raise exception 'invalid_team_request' using errcode = '22023';
end;
$$;

revoke execute on function public.submit_team_request(text, text, text, date, text, text, int, text, boolean) from public, anon;
grant execute on function public.submit_team_request(text, text, text, date, text, text, int, text, boolean) to authenticated;

create or replace function public.list_team_requests()
returns json
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(json_agg(public.team_request_json(r, (select auth.uid()) is not null)
           order by r.registration_deadline, r.reviewed_at desc), '[]'::json)
  from public.team_requests r
  where r.status = 'approved'
    and r.registration_deadline >= (now() at time zone 'Asia/Ho_Chi_Minh')::date;
$$;

revoke execute on function public.list_team_requests() from public;
grant execute on function public.list_team_requests() to anon, authenticated;

create or replace function public.my_team_requests()
returns json
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(json_agg(public.team_request_json(r, true) order by r.created_at desc), '[]'::json)
  from public.team_requests r
  where r.user_id = (select auth.uid());
$$;

revoke execute on function public.my_team_requests() from public, anon;
grant execute on function public.my_team_requests() to authenticated;

create or replace function public.close_my_team_request(p_id bigint)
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
  update public.team_requests r
  set status = 'closed', updated_at = now()
  where r.id = p_id and r.user_id = v_uid and r.status in ('pending', 'approved');
  if not found then
    raise exception 'not_found' using errcode = '22023';
  end if;
end;
$$;

revoke execute on function public.close_my_team_request(bigint) from public, anon;
grant execute on function public.close_my_team_request(bigint) to authenticated;

create or replace function public.team_request_queue()
returns json
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_reviewer() then
    raise exception 'not_reviewer' using errcode = '42501';
  end if;
  return (
    select coalesce(json_agg(public.team_request_json(r, true) order by r.created_at), '[]'::json)
    from public.team_requests r
    where r.status = 'pending'
  );
end;
$$;

revoke execute on function public.team_request_queue() from public, anon;
grant execute on function public.team_request_queue() to authenticated;

create or replace function public.review_team_request(p_id bigint, p_action text, p_note text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid  uuid := (select auth.uid());
  v_r    public.team_requests;
  v_note text := nullif(left(btrim(coalesce(p_note, '')), 500), '');
begin
  if v_uid is null or not public.is_reviewer() then
    raise exception 'not_reviewer' using errcode = '42501';
  end if;
  if p_action not in ('approve', 'reject') then
    raise exception 'bad_action' using errcode = '22023';
  end if;
  if p_action = 'reject' and v_note is null then
    raise exception 'need_note' using errcode = '22023';
  end if;

  select * into v_r from public.team_requests r where r.id = p_id for update;
  if not found or v_r.status <> 'pending' then
    raise exception 'not_pending' using errcode = '22023';
  end if;
  if v_r.user_id = v_uid then
    raise exception 'own_article' using errcode = '42501';
  end if;

  update public.team_requests r
  set status = case when p_action = 'approve' then 'approved' else 'rejected' end,
      review_note = v_note,
      reviewed_by = v_uid,
      reviewed_at = now(),
      updated_at = now()
  where r.id = p_id;

  perform public.push_notification(
    v_r.user_id,
    v_uid,
    case when p_action = 'approve' then 'team_request_approved' else 'team_request_rejected' end,
    case when p_action = 'approve' then 'Bài tìm đồng đội đã được duyệt' else 'Bài tìm đồng đội chưa được duyệt' end,
    case when p_action = 'approve'
      then 'Bài tìm đồng đội cho “' || v_r.competition_name || '” đã hiện trên trang Dự án.'
      else 'Bài tìm đồng đội cho “' || v_r.competition_name || '” chưa được duyệt. Lý do: ' || v_note
    end,
    case when p_action = 'approve' then '/projects#tim-dong-doi' else '/projects/team#bai-cua-toi' end
  );
end;
$$;

revoke execute on function public.review_team_request(bigint, text, text) from public, anon;
grant execute on function public.review_team_request(bigint, text, text) to authenticated;

notify pgrst, 'reload schema';
