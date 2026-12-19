create table if not exists public.lesson_progress (
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  lesson_id    text not null,
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

alter table public.lesson_progress drop constraint if exists lesson_progress_lesson_id_format;
alter table public.lesson_progress
  add constraint lesson_progress_lesson_id_format
  check (lesson_id ~ '^[A-Za-z0-9_./-]{1,200}$');

alter table public.lesson_progress enable row level security;

drop policy if exists "lesson_progress_select_own" on public.lesson_progress;
create policy "lesson_progress_select_own"
  on public.lesson_progress for select
  to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "lesson_progress_insert_own" on public.lesson_progress;
create policy "lesson_progress_insert_own"
  on public.lesson_progress for insert
  to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists "lesson_progress_delete_own" on public.lesson_progress;
create policy "lesson_progress_delete_own"
  on public.lesson_progress for delete
  to authenticated
  using (user_id = (select auth.uid()));

revoke all on public.lesson_progress from anon, authenticated;
grant select, insert, delete on public.lesson_progress to authenticated;

select count(*) as so_dong from public.lesson_progress;
