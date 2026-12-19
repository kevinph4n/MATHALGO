-- 15 câu query tốn thời gian nhất (CHỈ ĐỌC), cần extension pg_stat_statements (Supabase bật sẵn)
-- cũng xem được ở Supabase > Reports > Query Performance
-- mean_ms = thời gian trung bình mỗi lần, total_ms = tổng thời gian đã tốn
select
  round(s.mean_exec_time::numeric, 2)  as mean_ms,
  round(s.max_exec_time::numeric, 2)   as max_ms,
  s.calls,
  round(s.total_exec_time::numeric)    as total_ms,
  round(100.0 * s.shared_blks_hit / nullif(s.shared_blks_hit + s.shared_blks_read, 0), 1) as cache_hit_pct,
  left(regexp_replace(s.query, '\s+', ' ', 'g'), 160) as query
from extensions.pg_stat_statements s
join pg_roles r on r.oid = s.userid
where r.rolname in ('anon', 'authenticated', 'authenticator')
order by s.total_exec_time desc
limit 15;
