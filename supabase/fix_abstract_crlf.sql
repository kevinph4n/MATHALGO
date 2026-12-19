update public.articles a
set abstract = left(btrim((regexp_split_to_array(
      btrim(regexp_replace(replace(a.content, E'\r', ''), '(^|\n)(#{2,3} [^\n]*|\[(hình|hinh|image) [^\n]*\])', '', 'gi')),
      '\n[ \t]*\n'))[1]), 600)
where a.status = 'published'
  and a.abstract = left(btrim(split_part(
      btrim(regexp_replace(a.content, '(^|\n)(#{2,3} [^\n]*|\[(hình|hinh|image) [^\n]*\])', '', 'gi')),
      E'\n\n', 1)), 600);

select id, title, abstract from public.articles where status = 'published' order by id;
