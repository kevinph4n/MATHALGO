alter table public.articles add column if not exists ai_use            text;
alter table public.articles add column if not exists ai_detail         text;
alter table public.articles add column if not exists tools_detail      text;
alter table public.articles add column if not exists contribution      text;
alter table public.articles add column if not exists sources_confirmed boolean;

alter table public.articles drop constraint if exists articles_ai_use_valid;
alter table public.articles
  add constraint articles_ai_use_valid
  check (ai_use is null or ai_use in ('none', 'language', 'assist', 'drafting'));

alter table public.articles drop constraint if exists articles_declaration_length;
alter table public.articles
  add constraint articles_declaration_length
  check (
    char_length(coalesce(ai_detail, '')) <= 500
    and char_length(coalesce(tools_detail, '')) <= 500
    and char_length(coalesce(contribution, '')) <= 1000
  );

grant select (ai_use, ai_detail, tools_detail, contribution, sources_confirmed)
  on public.articles to anon, authenticated;

create or replace function public.save_my_article_declaration(
  p_id                bigint,
  p_ai_use            text,
  p_ai_detail         text,
  p_tools_detail      text,
  p_contribution      text,
  p_sources_confirmed boolean
)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_ai_use text := nullif(btrim(coalesce(p_ai_use, '')), '');
begin
  if (select auth.uid()) is null then
    raise exception 'not_signed_in' using errcode = '42501';
  end if;
  if v_ai_use is not null and v_ai_use not in ('none', 'language', 'assist', 'drafting') then
    raise exception 'bad_declaration' using errcode = '22023';
  end if;
  if char_length(coalesce(p_ai_detail, '')) > 500
     or char_length(coalesce(p_tools_detail, '')) > 500
     or char_length(coalesce(p_contribution, '')) > 1000 then
    raise exception 'bad_declaration' using errcode = '22023';
  end if;

  update public.articles a
  set ai_use            = v_ai_use,
      ai_detail         = nullif(btrim(coalesce(p_ai_detail, '')), ''),
      tools_detail      = nullif(btrim(coalesce(p_tools_detail, '')), ''),
      contribution      = nullif(btrim(coalesce(p_contribution, '')), ''),
      sources_confirmed = coalesce(p_sources_confirmed, false)
  where a.id = p_id and a.user_id = (select auth.uid()) and a.status in ('draft', 'returned');
  if not found then
    raise exception 'locked' using errcode = '22023';
  end if;
end;
$$;

revoke execute on function public.save_my_article_declaration(bigint, text, text, text, text, boolean) from public, anon;
grant  execute on function public.save_my_article_declaration(bigint, text, text, text, text, boolean) to authenticated;

create or replace function public.submit_my_article(p_id bigint)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_row public.articles;
begin
  if v_uid is null then
    raise exception 'not_signed_in' using errcode = '42501';
  end if;
  if (select count(*) from public.articles a where a.user_id = v_uid and a.status = 'pending') >= 5 then
    raise exception 'too_many_pending' using errcode = '22023';
  end if;

  select * into v_row from public.articles a where a.id = p_id and a.user_id = v_uid;
  if found and v_row.topic <> 'Thông báo' then
    if char_length(btrim(coalesce(v_row.abstract, ''))) = 0 then
      raise exception 'need_abstract' using errcode = '22023';
    end if;
    if v_row.ai_use is null
       or (v_row.ai_use <> 'none' and char_length(btrim(coalesce(v_row.ai_detail, ''))) = 0)
       or char_length(btrim(coalesce(v_row.contribution, ''))) < 20
       or coalesce(v_row.sources_confirmed, false) = false then
      raise exception 'need_declaration' using errcode = '22023';
    end if;
  end if;

  update public.articles a
  set status = 'pending', submitted_at = now()
  where a.id = p_id and a.user_id = v_uid and a.status in ('draft', 'returned');
  if not found then
    raise exception 'locked' using errcode = '22023';
  end if;
end;
$$;

notify pgrst, 'reload schema';
