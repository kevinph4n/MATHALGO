do $$
declare
  v_ds bigint;
begin
  if to_regclass('public.roadmap_resources') is null then
    raise exception 'Chạy supabase/roadmaps.sql (bản mới, có bảng roadmap_resources) trước rồi chạy file này';
  end if;

  select id into v_ds from public.roadmaps where slug = 'data-science';
  if v_ds is null then
    insert into public.roadmaps (slug, title, sort_order) values ('data-science', 'Data Science', 1)
    returning id into v_ds;
  end if;

  update public.roadmaps
  set description = 'Ưu tiên tư duy hệ thống và workflow (bài toán → dữ liệu → mô hình → sản phẩm) hơn là học thuộc tool. AI agent viết code được, nhưng mình phải hiểu cơ chế để giao việc đúng và kiểm tra kết quả.'
  where id = v_ds;

  delete from public.roadmap_items where roadmap_id = v_ds;

  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ds, 'high', 'Python Basics', 0, 1, 'Biến, kiểu dữ liệu, if/else, vòng lặp, hàm, list/dict. Học ở đâu cũng được, miễn là tự viết được chương trình nhỏ.', 10);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ds, 'high', 'Git & GitHub', 0, 1, 'Hiểu Git/GitHub hoạt động thế nào và cách làm việc nhóm: commit, branch, pull request, xử lý conflict.', 20);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ds, 'high', 'Problem framing', 0, 1, 'Biến một câu hỏi thực tế thành bài toán dữ liệu: cần dữ liệu gì, đo thành công bằng chỉ số nào.', 30);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ds, 'high', 'Pandas & NumPy', 1, 2, 'Đọc, lọc, gộp, group by, xử lý missing value; tính toán với mảng NumPy.', 10);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ds, 'high', 'Statistics & Probability', 1, 2, 'Thống kê mô tả, phân phối, xác suất, khoảng tin cậy: nền để hiểu dữ liệu và mô hình.', 20);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ds, 'high', 'End-to-end data workflow', 1, 2, 'Làm trọn 1 project nhỏ: thu thập → làm sạch → phân tích → trình bày kết quả.', 30);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ds, 'high', 'Scikit-learn', 2, 3, 'Các mô hình cơ bản (regression, classification, clustering) và cách dùng API fit / predict.', 10);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ds, 'high', 'Feature Engineering', 2, 3, 'Tạo và chọn đặc trưng: encoding, scaling, xử lý outlier, tạo biến mới từ domain.', 20);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ds, 'high', 'Model tuning & evaluation', 2, 3, 'Cross-validation, chỉnh hyperparameter, chọn metric phù hợp với bài toán.', 30);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ds, 'high', 'ML pipeline thinking', 2, 3, 'Chia train/test đúng, tránh data leakage, gói các bước thành pipeline chạy lại được.', 40);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ds, 'high', 'Data product system design', 3, 4, 'Thiết kế cả hệ thống: bài toán kinh doanh → dữ liệu → mô hình → triển khai → theo dõi.', 10);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ds, 'high', 'Working with AI agents', 3, 4, 'Viết yêu cầu rõ ràng cho AI, review và test code AI viết, biết khi nào không nên tin kết quả.', 20);

  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ds, 'medium', 'SQL Basics', 0, 1, 'SELECT, WHERE, ORDER BY, GROUP BY, các hàm tổng hợp.', 10);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ds, 'medium', 'Learning with AI', 0, 1, 'Dùng AI để hỏi và giải thích, nhưng luôn tự kiểm chứng, kg copy mù quáng.', 20);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ds, 'medium', 'SQL Intermediate', 1, 2, 'JOIN, subquery, CTE, window functions.', 10);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ds, 'medium', 'EDA', 1, 2, 'Exploratory Data Analysis: khám phá dữ liệu, tìm pattern, phát hiện dữ liệu bất thường trước khi làm mô hình.', 20);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ds, 'medium', 'Data Visualization', 1, 2, 'Matplotlib, Seaborn: chọn đúng loại biểu đồ cho câu hỏi cần trả lời.', 30);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ds, 'medium', 'Hypothesis testing', 1, 2, 'Kiểm định giả thuyết: t-test, chi-square, p-value và cách đọc kết quả cho đúng.', 40);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ds, 'medium', 'SQL Advanced', 2, 3, 'Tối ưu truy vấn, index, đọc execution plan, thiết kế bảng.', 10);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ds, 'medium', 'Data pipelines (ETL)', 2, 3, 'Tự động hóa luồng dữ liệu: lấy → biến đổi → lưu; làm quen Airflow hoặc dbt.', 20);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ds, 'medium', 'Reproducibility', 2, 3, 'Quản lý môi trường (venv/conda), lưu lại thí nghiệm (MLflow) để người khác chạy lại ra cùng kết quả.', 30);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ds, 'medium', 'MLOps', 3, 4, 'Đưa mô hình lên chạy thật (FastAPI, Docker), theo dõi hiệu năng và data drift.', 10);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ds, 'medium', 'Data storytelling', 3, 4, 'Trình bày kết quả cho người kg chuyên: dashboard, slide, đề xuất hành động.', 20);

  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ds, 'low', 'Deep Learning intro', 2, 3, 'Neural network cơ bản, làm quen PyTorch.', 10);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ds, 'low', 'Cloud basics', 2, 3, 'Lưu trữ và chạy code trên cloud (AWS / GCP) ở mức cơ bản.', 20);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ds, 'low', 'LLM apps', 3, 4, 'Xây ứng dụng dùng LLM: RAG, đánh giá chất lượng output.', 10);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ds, 'low', 'Domain specialization', 3, 4, 'Đào sâu 1 lĩnh vực (tài chính, y tế, thương mại điện tử...) để hiểu dữ liệu và bài toán.', 20);

  insert into public.roadmap_resources (item_id, title, url, cost, note, sort_order)
    select id, 'Python for Everybody (py4e.com)', 'https://www.py4e.com', 'free', 'Bản miễn phí của khóa Coursera cùng tên', 10
    from public.roadmap_items where roadmap_id = v_ds and title = 'Python Basics';
  insert into public.roadmap_resources (item_id, title, url, cost, note, sort_order)
    select id, 'Coursera - Python for Everybody', 'https://www.coursera.org/specializations/python', 'paid', 'Xem trước module 1 miễn phí, có thể xin Financial Aid', 20
    from public.roadmap_items where roadmap_id = v_ds and title = 'Python Basics';
  insert into public.roadmap_resources (item_id, title, url, cost, note, sort_order)
    select id, 'Python tutorials (MathAlgo)', '/professional-documents/python-tutorials', 'free', null, 30
    from public.roadmap_items where roadmap_id = v_ds and title = 'Python Basics';

  insert into public.roadmap_resources (item_id, title, url, cost, note, sort_order)
    select id, 'GitHub Skills - Introduction to GitHub', 'https://github.com/skills/introduction-to-github', 'free', null, 10
    from public.roadmap_items where roadmap_id = v_ds and title = 'Git & GitHub';

  insert into public.roadmap_resources (item_id, title, url, cost, note, sort_order)
    select id, 'Xóm Data', null, null, 'TODO: điền link + tag free/paid', 10
    from public.roadmap_items where roadmap_id = v_ds and title = 'SQL Basics';

  insert into public.roadmap_resources (item_id, title, url, cost, note, sort_order)
    select id, 'Coursera - Introduction to Data Science in Python', 'https://www.coursera.org/learn/python-data-analysis', 'paid', 'Xem trước module 1 miễn phí, có thể xin Financial Aid', 10
    from public.roadmap_items where roadmap_id = v_ds and title = 'Pandas & NumPy';
  insert into public.roadmap_resources (item_id, title, url, cost, note, sort_order)
    select id, 'Kaggle Learn - Pandas', 'https://www.kaggle.com/learn/pandas', 'free', null, 20
    from public.roadmap_items where roadmap_id = v_ds and title = 'Pandas & NumPy';

  insert into public.roadmap_resources (item_id, title, url, cost, note, sort_order)
    select id, 'Khan Academy - Statistics and probability', 'https://www.khanacademy.org/math/statistics-probability', 'free', null, 10
    from public.roadmap_items where roadmap_id = v_ds and title = 'Statistics & Probability';
end;
$$;

select i.priority, i.title, i.start_at, i.end_at, count(r.id) as links
from public.roadmap_items i
left join public.roadmap_resources r on r.item_id = i.id
where i.roadmap_id = (select id from public.roadmaps where slug = 'data-science')
group by i.id
order by case i.priority when 'high' then 0 when 'medium' then 1 else 2 end, i.start_at, i.sort_order;
