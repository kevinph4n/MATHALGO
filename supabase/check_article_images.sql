with input as (
  select 'email-cua-ban@gmail.com'::text as email, 0::bigint as article_id
),
u as (
  select au.id as uid from auth.users au, input where au.email = input.email
)
select 'policy mới đã có (article_images_insert)' as kiem_tra,
       exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects'
               and policyname = 'article_images_insert')::text as ket_qua
union all
select 'policy cũ vẫn còn (article_images_insert_editor, phải là false)',
       exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects'
               and policyname = 'article_images_insert_editor')::text
union all
select 'hàm can_upload_article_image đã có',
       exists (select 1 from pg_proc where proname = 'can_upload_article_image')::text
union all
select 'tìm thấy tài khoản theo email', exists (select 1 from u)::text
union all
select 'bài: tác giả là tài khoản này / trạng thái',
       coalesce((select (a.user_id = u.uid)::text || ' / ' || a.status
                 from public.articles a, u, input where a.id = input.article_id), 'kg thấy bài')
union all
select 'số ảnh đang có trong bài (tối đa 20)',
       (select count(*) from storage.objects o, input
        where o.bucket_id = 'article-images' and o.name like ('articles/' || input.article_id || '/%'))::text
union all
select 'số ảnh đã up 24 giờ qua (tối đa 50)',
       (select count(*) from storage.objects o, u
        where o.bucket_id = 'article-images' and o.owner_id = u.uid::text
          and o.created_at > now() - interval '24 hours')::text;
