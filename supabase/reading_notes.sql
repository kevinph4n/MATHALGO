-- Ghi chú & highlight cá nhân khi đọc bài ở Góc Học Tập và Bài viết
-- Mỗi người chỉ xem, tạo, sửa, xoá được ghi chú của chính mình (RLS).
-- Chạy file này trong Supabase SQL Editor.

create table if not exists public.reading_notes (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  target_id      text not null,
  exact          text not null,
  prefix         text not null default '',
  suffix         text not null default '',
  fallback_start integer,
  color          text not null default 'butter',
  note           text,
  note_number    integer,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

alter table public.reading_notes drop constraint if exists reading_notes_target_id_format;
alter table public.reading_notes
  add constraint reading_notes_target_id_format
  check (target_id ~ '^(doc|article):[A-Za-z0-9_./@-]{1,200}$');

alter table public.reading_notes drop constraint if exists reading_notes_exact_valid;
alter table public.reading_notes
  add constraint reading_notes_exact_valid
  check (char_length(exact) between 1 and 5000 and exact ~ '\S');

alter table public.reading_notes drop constraint if exists reading_notes_prefix_len;
alter table public.reading_notes
  add constraint reading_notes_prefix_len
  check (char_length(prefix) <= 120);

alter table public.reading_notes drop constraint if exists reading_notes_suffix_len;
alter table public.reading_notes
  add constraint reading_notes_suffix_len
  check (char_length(suffix) <= 120);

alter table public.reading_notes drop constraint if exists reading_notes_fallback_start_valid;
alter table public.reading_notes
  add constraint reading_notes_fallback_start_valid
  check (fallback_start is null or fallback_start >= 0);

alter table public.reading_notes drop constraint if exists reading_notes_color_valid;
alter table public.reading_notes
  add constraint reading_notes_color_valid
  check (color in ('butter', 'lavender', 'mint', 'peach', 'sky'));

alter table public.reading_notes drop constraint if exists reading_notes_note_len;
alter table public.reading_notes
  add constraint reading_notes_note_len
  check (note is null or char_length(note) <= 4000);

alter table public.reading_notes drop constraint if exists reading_notes_note_number_valid;
alter table public.reading_notes
  add constraint reading_notes_note_number_valid
  check (note_number is null or note_number > 0);

create index if not exists reading_notes_user_target_idx
  on public.reading_notes (user_id, target_id, created_at);

alter table public.reading_notes enable row level security;

drop policy if exists "reading_notes_select_own" on public.reading_notes;
create policy "reading_notes_select_own"
  on public.reading_notes for select
  to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "reading_notes_insert_own" on public.reading_notes;
create policy "reading_notes_insert_own"
  on public.reading_notes for insert
  to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists "reading_notes_update_own" on public.reading_notes;
create policy "reading_notes_update_own"
  on public.reading_notes for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "reading_notes_delete_own" on public.reading_notes;
create policy "reading_notes_delete_own"
  on public.reading_notes for delete
  to authenticated
  using (user_id = (select auth.uid()));

revoke all on public.reading_notes from anon, authenticated;
grant select, insert, update, delete on public.reading_notes to authenticated;

notify pgrst, 'reload schema';

select count(*) as so_ghi_chu from public.reading_notes;
