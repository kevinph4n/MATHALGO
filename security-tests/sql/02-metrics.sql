-- số liệu sức khoẻ database (CHỈ ĐỌC)
-- Supabase > SQL Editor > Run -> 1 bảng: nhóm, chỉ số, giá trị, ngưỡng tham khảo

with db as (
  select * from pg_stat_database where datname = current_database()
),
io as (
  select sum(heap_blks_hit) as hit, sum(heap_blks_read) as read,
         sum(idx_blks_hit) as ihit, sum(idx_blks_read) as iread
  from pg_statio_user_tables
)

select 1 as ord, 'Dung lượng' as nhom, 'Database' as chi_so,
       pg_size_pretty(pg_database_size(current_database())) as gia_tri,
       'gói Free tối đa 500 MB' as nguong
union all
select 2, 'Dung lượng', 'Bảng ' || c.relname,
       pg_size_pretty(pg_total_relation_size(c.oid)) || ' · ~' || greatest(c.reltuples, 0)::bigint || ' dòng', ''
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r'
union all
select 3, 'Dung lượng', 'Storage (tất cả bucket)',
       pg_size_pretty(coalesce(sum((o.metadata ->> 'size')::bigint), 0)) || ' · ' || count(*) || ' file',
       'gói Free tối đa 1 GB'
from storage.objects o
union all
select 4, 'Hiệu năng', 'Cache hit (bảng)',
       round(100.0 * io.hit / nullif(io.hit + io.read, 0), 2) || ' %', '≥ 99 % là tốt'
from io
union all
select 5, 'Hiệu năng', 'Cache hit (index)',
       round(100.0 * io.ihit / nullif(io.ihit + io.iread, 0), 2) || ' %', '≥ 99 % là tốt'
from io
union all
select 6, 'Hiệu năng', 'Bảng ' || s.relname || ' – seq scan / index scan',
       s.seq_scan || ' / ' || coalesce(s.idx_scan, 0),
       case when s.n_live_tup > 10000 and s.seq_scan > coalesce(s.idx_scan, 0) then 'bảng lớn mà quét tuần tự nhiều: thiếu index?' else '' end
from pg_stat_user_tables s where s.schemaname = 'public'
union all
select 7, 'Độ tin cậy', 'Commit / rollback',
       db.xact_commit || ' / ' || db.xact_rollback || ' (' || round(100.0 * db.xact_rollback / nullif(db.xact_commit + db.xact_rollback, 0), 2) || ' % rollback)',
       'rollback cao = nhiều request lỗi'
from db
union all
select 8, 'Độ tin cậy', 'Deadlock / conflict', db.deadlocks || ' / ' || db.conflicts, 'nên = 0'
from db
union all
select 9, 'Độ tin cậy', 'Postgres chạy liên tục từ',
       to_char(pg_postmaster_start_time() at time zone 'Asia/Ho_Chi_Minh', 'YYYY-MM-DD HH24:MI') || ' (' ||
       date_part('day', now() - pg_postmaster_start_time()) || ' ngày)',
       'restart gần đây = có bảo trì / sự cố'
union all
select 10, 'Độ tin cậy', 'Số liệu thống kê tính từ',
       coalesce(to_char(db.stats_reset at time zone 'Asia/Ho_Chi_Minh', 'YYYY-MM-DD HH24:MI'), 'lúc khởi động'), ''
from db
union all
select 11, 'Kết nối', 'Đang mở / tối đa',
       (select count(*) from pg_stat_activity)::text || ' / ' || current_setting('max_connections'), 'gần chạm trần = cần pooler'
union all
select 12, 'Bảo trì', 'Bảng ' || s.relname || ' – dòng chết',
       s.n_dead_tup || ' (' || round(100.0 * s.n_dead_tup / nullif(s.n_live_tup + s.n_dead_tup, 0), 1) || ' %), autovacuum lần cuối ' ||
       coalesce(to_char(s.last_autovacuum at time zone 'Asia/Ho_Chi_Minh', 'MM-DD HH24:MI'), 'chưa'),
       case when s.n_live_tup + s.n_dead_tup > 1000 and s.n_dead_tup > 0.2 * (s.n_live_tup + s.n_dead_tup)
            then '> 20 % dòng chết: autovacuum chưa theo kịp' else 'ổn (bảng nhỏ, Postgres tự dọn)' end
from pg_stat_user_tables s where s.schemaname = 'public' and s.n_dead_tup > 0
union all
select 13, 'Nội dung', 'Bài viết theo trạng thái', string_agg(a.status || ': ' || a.n, ' · ' order by a.status), ''
from (select status, count(*) as n from public.articles group by status) a
union all
select 14, 'Nội dung', 'Bài trong thùng rác', count(*)::text, '' from public.deleted_articles
union all
select 15, 'Nội dung', 'Dòng chống spam lượt xem (view_hits)', count(*)::text, 'tự xoá dòng > 1 ngày' from public.view_hits

order by ord, chi_so;
