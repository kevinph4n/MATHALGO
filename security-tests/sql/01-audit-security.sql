-- kiểm tra bảo mật database (CHỈ ĐỌC, kg sửa gì)
-- chạy trên Supabase > SQL Editor, copy cả file rồi Run -> ra 1 bảng duy nhất
-- cột status: FAIL = phải sửa, WARN = xem lại, OK = ổn, INFO = để biết

with
public_tables as (
  select c.oid, c.relname, c.relrowsecurity as rls
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind in ('r', 'p')
),
policy_count as (
  select tablename, count(*) as n from pg_policies where schemaname = 'public' group by tablename
),
-- tables that are public on purpose (read only)
expected_public(tbl) as (
  values ('articles'), ('competitions'), ('people'), ('people_teams'), ('people_sections'),
         ('roadmaps'), ('roadmap_items'), ('roadmap_resources')
),
-- rpc functions that anon may call on purpose
expected_anon_fn(fn) as (
  values ('record_article_view'), ('record_competition_view'), ('get_article_authors'), ('get_public_profile'),
         ('get_profile_badges'), ('get_leaderboard'), ('get_projects'), ('is_reviewer'), ('valid_static_images')
),
fns as (
  select p.oid, p.proname, p.prosecdef as definer, p.proconfig,
         pg_get_function_identity_arguments(p.oid) as args,
         pg_get_function_result(p.oid) as result
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.prokind = 'f'
    -- skip functions that belong to an extension (pgcrypto...)
    and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
)

-- 1) rls off on a public table = anyone with the anon key may read / write it (if granted)
select 1 as ord, 'RLS' as check_name, t.relname as item,
       case when t.rls then 'bật' else 'TẮT' end as value,
       case when t.rls then 'OK' else 'FAIL' end as status
from public_tables t

union all
-- 2) policies per table (0 policies + rls on = nobody reads it from the api, fine for private tables)
select 2, 'Số policy', t.relname, coalesce(pc.n, 0)::text,
       case when coalesce(pc.n, 0) = 0 and t.relname in (select tbl from expected_public) then 'WARN' else 'INFO' end
from public_tables t left join policy_count pc on pc.tablename = t.relname

union all
-- 3) table grants to anon / authenticated
select 3, 'Quyền bảng (' || g.grantee || ')', g.table_name, string_agg(g.privilege_type, ', ' order by g.privilege_type),
       case
         when bool_or(g.privilege_type in ('INSERT', 'UPDATE', 'DELETE', 'TRUNCATE')) and g.grantee = 'anon' then 'FAIL'
         when bool_or(g.privilege_type in ('INSERT', 'UPDATE', 'DELETE', 'TRUNCATE')) then 'WARN'
         else 'INFO'
       end
from information_schema.role_table_grants g
where g.table_schema = 'public' and g.grantee in ('anon', 'authenticated')
group by g.grantee, g.table_name

union all
-- 4) column grants (select) for anon: which columns the public can read
select 4, 'Cột anon đọc được', c.table_name, string_agg(c.column_name, ', ' order by c.column_name),
       case when c.table_name in (select tbl from expected_public) then 'INFO' else 'WARN' end
from information_schema.column_privileges c
where c.table_schema = 'public' and c.grantee = 'anon' and c.privilege_type = 'SELECT'
group by c.table_name

union all
-- 5) functions anon can execute (trigger functions cannot be called through the api)
select 5, 'Hàm anon gọi được', f.proname || '(' || f.args || ')',
       case when f.definer then 'security definer' else 'invoker' end,
       case
         when f.result = 'trigger' then 'INFO'
         when f.proname in (select fn from expected_anon_fn) then 'OK'
         else 'WARN'
       end
from fns f
where has_function_privilege('anon', f.oid, 'EXECUTE')

union all
-- 6) security definer without a fixed search_path = can be hijacked
select 6, 'search_path của hàm definer', f.proname || '(' || f.args || ')', coalesce(array_to_string(f.proconfig, ' '), '(kg có)'),
       case when f.proconfig is null or not exists (select 1 from unnest(f.proconfig) x where x like 'search_path=%') then 'FAIL' else 'OK' end
from fns f
where f.definer

union all
-- 7) default privileges: new functions / tables auto-granted to anon?
select 7, 'Quyền mặc định cho object mới', pg_get_userbyid(d.defaclrole) || ' / ' ||
       case d.defaclobjtype when 'r' then 'bảng' when 'f' then 'hàm' when 'S' then 'sequence' else d.defaclobjtype::text end,
       array_to_string(d.defaclacl, ' '),
       case when array_to_string(d.defaclacl, ' ') ~ '(^| )anon=' then 'WARN' else 'OK' end
from pg_default_acl d join pg_namespace n on n.oid = d.defaclnamespace
where n.nspname = 'public'

union all
-- 8) storage buckets
select 8, 'Bucket', b.id,
       'public=' || b.public || ', max=' || coalesce(pg_size_pretty(b.file_size_limit::bigint), 'kg giới hạn') || ', mime=' || coalesce(array_to_string(b.allowed_mime_types, ','), 'mọi loại'),
       case when b.file_size_limit is null or b.allowed_mime_types is null then 'WARN' else 'OK' end
from storage.buckets b

union all
-- 9) storage policies
select 9, 'Policy storage', p.policyname, p.cmd || ' to ' || array_to_string(p.roles, ','),
       case when 'anon' = any (p.roles) or 'public' = any (p.roles) then 'WARN' else 'INFO' end
from pg_policies p where p.schemaname = 'storage'

union all
-- 10) accounts
select 10, 'Tài khoản', 'tổng / chưa xác nhận email / tạo 7 ngày qua',
       (select count(*) from auth.users)::text || ' / ' ||
       (select count(*) from auth.users where email_confirmed_at is null)::text || ' / ' ||
       (select count(*) from auth.users where created_at > now() - interval '7 days')::text,
       'INFO'

union all
-- 11) who has power
select 11, 'Vai trò', coalesce(pf.username, '(chưa có username)') || ' – ' || r.role, '', 'INFO'
from public.user_roles r left join public.profiles pf on pf.id = r.user_id

union all
select 11, 'Site editor', coalesce(pf.username, '(chưa có username)'), '', 'INFO'
from public.site_editors e left join public.profiles pf on pf.id = e.user_id

union all
-- 12) extensions that widen the api
select 12, 'Extension', e.extname, e.extversion,
       case when e.extname in ('pg_graphql', 'pg_net', 'http', 'dblink') then 'INFO' else 'INFO' end
from pg_extension e

order by ord, status, item;
