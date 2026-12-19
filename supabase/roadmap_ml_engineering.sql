do $$
declare
  v_ml bigint;
begin
  if to_regclass('public.roadmap_resources') is null then
    raise exception 'Chạy supabase/roadmaps.sql (bản mới, có bảng roadmap_resources) trước rồi chạy file này';
  end if;

  select id into v_ml from public.roadmaps where slug = 'machine-learning-engineering';
  if v_ml is null then
    insert into public.roadmaps (slug, title, sort_order) values ('machine-learning-engineering', 'Machine Learning Engineering', 2)
    returning id into v_ml;
  end if;

  update public.roadmaps
  set description = 'Ưu tiên nền tảng (toán, lập trình, cơ chế ML) và tư duy hệ thống (dữ liệu → huấn luyện → triển khai → theo dõi) hơn là chạy theo framework. AI viết code được, nhưng mình phải hiểu để thiết kế, review và sửa.'
  where id = v_ml;

  delete from public.roadmap_items where roadmap_id = v_ml;

  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ml, 'high', 'Python & OOP', 0, 1, 'Viết Python sạch: hàm, class, module, xử lý lỗi. Đây là nền để đọc và sửa code (kể cả code AI viết).', 10);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ml, 'high', 'Math for ML', 0, 1, 'Đại số tuyến tính (vector, ma trận), giải tích (đạo hàm, gradient): hiểu vì sao mô hình học được.', 20);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ml, 'high', 'Git & GitHub', 0, 1, 'Commit, branch, pull request, review code và làm việc nhóm trên cùng 1 repo.', 30);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ml, 'high', 'Problem framing for ML', 0, 1, 'Khi nào cần ML, khi nào kg; chọn baseline đơn giản và chỉ số đo thành công trước khi làm mô hình.', 40);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ml, 'high', 'Probability & Statistics', 1, 2, 'Phân phối, kỳ vọng, phương sai, likelihood: ngôn ngữ để nói về dữ liệu và sai số.', 10);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ml, 'high', 'ML fundamentals', 1, 2, 'Loss, gradient descent, overfitting, bias-variance, regularization: hiểu cơ chế trước khi dùng thư viện.', 20);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ml, 'high', 'Data Structures & Algorithms', 1, 2, 'Độ phức tạp, mảng, hash map, cây, đồ thị: nền để viết code hiệu quả và đi phỏng vấn.', 30);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ml, 'high', 'End-to-end ML workflow', 1, 2, 'Làm trọn 1 project: dữ liệu → chia train/test (tránh data leakage) → huấn luyện → đánh giá → script dự đoán.', 40);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ml, 'high', 'Deep Learning fundamentals', 2, 3, 'Neural network, backpropagation, optimizer, CNN / Transformer ở mức hiểu cơ chế.', 10);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ml, 'high', 'Evaluation & error analysis', 2, 3, 'Chọn metric đúng, đọc confusion matrix, tìm mô hình sai ở đâu và vì sao.', 20);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ml, 'high', 'ML system design', 2, 3, 'Ghép các mảnh thành hệ thống: thu dữ liệu → huấn luyện → phục vụ (serving) → theo dõi → huấn luyện lại.', 30);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ml, 'high', 'Trade-offs at scale', 3, 4, 'Cân bằng độ chính xác, độ trễ, chi phí; chọn kiến trúc phù hợp cho từng bài toán thật.', 10);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ml, 'high', 'Working with AI agents', 3, 4, 'Viết yêu cầu rõ ràng cho AI, review và test code AI viết, biết khi nào kg nên tin kết quả.', 20);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ml, 'high', 'Leading ML projects', 3, 4, 'Chia nhỏ bài toán, ước lượng thời gian, giải thích kết quả và rủi ro cho người kg chuyên.', 30);

  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ml, 'medium', 'SQL Basics', 0, 1, 'SELECT, WHERE, JOIN, GROUP BY: lấy dữ liệu cần dùng để huấn luyện.', 10);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ml, 'medium', 'Linux & Shell', 0, 1, 'Terminal, file, quyền, biến môi trường, chạy script: dùng hằng ngày trên server.', 20);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ml, 'medium', 'Learning with AI', 0, 1, 'Dùng AI để hỏi và giải thích, nhưng luôn tự kiểm chứng, kg copy mù quáng.', 30);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ml, 'medium', 'NumPy & Pandas', 1, 2, 'Xử lý mảng và bảng dữ liệu: bước chuẩn bị dữ liệu trước khi đưa vào mô hình.', 10);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ml, 'medium', 'Scikit-learn', 1, 2, 'Các mô hình cổ điển và Pipeline API: công cụ để thực hành phần ML fundamentals.', 20);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ml, 'medium', 'Software engineering basics', 1, 2, 'Viết test, chia module, đặt tên rõ ràng, đóng gói code để người khác dùng được.', 30);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ml, 'medium', 'PyTorch', 2, 3, 'Framework deep learning phổ biến nhất: tensor, autograd, training loop.', 10);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ml, 'medium', 'Model serving', 2, 3, 'Đưa mô hình thành API (FastAPI) và đóng gói bằng Docker.', 20);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ml, 'medium', 'Data pipelines', 2, 3, 'Tự động hóa luồng dữ liệu và huấn luyện theo lịch (Airflow, Prefect...).', 30);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ml, 'medium', 'Reproducibility', 2, 3, 'Quản lý môi trường, version dữ liệu và mô hình, lưu thí nghiệm (MLflow).', 40);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ml, 'medium', 'MLOps', 3, 4, 'CI/CD cho ML, model registry, theo dõi hiệu năng và data drift khi chạy thật.', 10);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ml, 'medium', 'LLM systems', 3, 4, 'Xây ứng dụng dùng LLM: RAG, đánh giá output, khi nào cần fine-tune.', 20);

  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ml, 'low', 'Cloud basics', 1, 2, 'Chạy code và lưu dữ liệu trên cloud (AWS / GCP) ở mức cơ bản.', 10);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ml, 'low', 'Distributed training', 2, 3, 'Huấn luyện trên nhiều GPU / nhiều máy khi mô hình và dữ liệu lớn.', 10);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ml, 'low', 'Big data (Spark)', 2, 3, 'Xử lý dữ liệu quá lớn cho 1 máy.', 20);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ml, 'low', 'Model optimization', 3, 4, 'Làm mô hình nhẹ và nhanh hơn: quantization, pruning, distillation.', 10);
  insert into public.roadmap_items (roadmap_id, priority, title, start_at, end_at, description, sort_order) values (v_ml, 'low', 'Reading research papers', 3, 4, 'Đọc và tái hiện paper để theo kịp các phương pháp mới.', 20);

  insert into public.roadmap_resources (item_id, title, url, cost, note, sort_order)
    select id, 'Python for Everybody (py4e.com)', 'https://www.py4e.com', 'free', null, 10
    from public.roadmap_items where roadmap_id = v_ml and title = 'Python & OOP';
  insert into public.roadmap_resources (item_id, title, url, cost, note, sort_order)
    select id, 'Python tutorials (MathAlgo)', '/professional-documents/python-tutorials', 'free', null, 20
    from public.roadmap_items where roadmap_id = v_ml and title = 'Python & OOP';
  insert into public.roadmap_resources (item_id, title, url, cost, note, sort_order)
    select id, 'Mathematics for Machine Learning (sách)', 'https://mml-book.github.io', 'free', 'Sách PDF miễn phí', 10
    from public.roadmap_items where roadmap_id = v_ml and title = 'Math for ML';
  insert into public.roadmap_resources (item_id, title, url, cost, note, sort_order)
    select id, '3Blue1Brown - Essence of Linear Algebra', 'https://www.3blue1brown.com/topics/linear-algebra', 'free', 'Video trực quan', 20
    from public.roadmap_items where roadmap_id = v_ml and title = 'Math for ML';
  insert into public.roadmap_resources (item_id, title, url, cost, note, sort_order)
    select id, 'GitHub Skills - Introduction to GitHub', 'https://github.com/skills/introduction-to-github', 'free', null, 10
    from public.roadmap_items where roadmap_id = v_ml and title = 'Git & GitHub';
  insert into public.roadmap_resources (item_id, title, url, cost, note, sort_order)
    select id, 'Khan Academy - Statistics and probability', 'https://www.khanacademy.org/math/statistics-probability', 'free', null, 10
    from public.roadmap_items where roadmap_id = v_ml and title = 'Probability & Statistics';
  insert into public.roadmap_resources (item_id, title, url, cost, note, sort_order)
    select id, 'Google - Machine Learning Crash Course', 'https://developers.google.com/machine-learning/crash-course', 'free', null, 10
    from public.roadmap_items where roadmap_id = v_ml and title = 'ML fundamentals';
  insert into public.roadmap_resources (item_id, title, url, cost, note, sort_order)
    select id, 'Coursera - Machine Learning Specialization (Andrew Ng)', 'https://www.coursera.org/specializations/machine-learning-introduction', 'paid', 'Xem trước module 1 miễn phí, có thể xin Financial Aid', 20
    from public.roadmap_items where roadmap_id = v_ml and title = 'ML fundamentals';
  insert into public.roadmap_resources (item_id, title, url, cost, note, sort_order)
    select id, 'NeetCode', 'https://neetcode.io', 'free', 'Có gói Pro trả phí', 10
    from public.roadmap_items where roadmap_id = v_ml and title = 'Data Structures & Algorithms';
  insert into public.roadmap_resources (item_id, title, url, cost, note, sort_order)
    select id, 'Dive into Deep Learning (d2l.ai)', 'https://d2l.ai', 'free', 'Sách online miễn phí, có code', 10
    from public.roadmap_items where roadmap_id = v_ml and title = 'Deep Learning fundamentals';
  insert into public.roadmap_resources (item_id, title, url, cost, note, sort_order)
    select id, 'fast.ai - Practical Deep Learning', 'https://course.fast.ai', 'free', null, 20
    from public.roadmap_items where roadmap_id = v_ml and title = 'Deep Learning fundamentals';
  insert into public.roadmap_resources (item_id, title, url, cost, note, sort_order)
    select id, 'Made With ML - MLOps course', 'https://madewithml.com/courses/mlops/', 'free', null, 10
    from public.roadmap_items where roadmap_id = v_ml and title = 'ML system design';
  insert into public.roadmap_resources (item_id, title, url, cost, note, sort_order)
    select id, 'PyTorch Tutorials', 'https://pytorch.org/tutorials/', 'free', null, 10
    from public.roadmap_items where roadmap_id = v_ml and title = 'PyTorch';
  insert into public.roadmap_resources (item_id, title, url, cost, note, sort_order)
    select id, 'Kaggle Learn - Intro to Machine Learning', 'https://www.kaggle.com/learn/intro-to-machine-learning', 'free', null, 10
    from public.roadmap_items where roadmap_id = v_ml and title = 'Scikit-learn';
  insert into public.roadmap_resources (item_id, title, url, cost, note, sort_order)
    select id, 'Made With ML - MLOps course', 'https://madewithml.com/courses/mlops/', 'free', null, 10
    from public.roadmap_items where roadmap_id = v_ml and title = 'MLOps';
  insert into public.roadmap_resources (item_id, title, url, cost, note, sort_order)
    select id, 'Hugging Face - LLM Course', 'https://huggingface.co/learn/llm-course/chapter1/1', 'free', null, 10
    from public.roadmap_items where roadmap_id = v_ml and title = 'LLM systems';
end;
$$;

select i.priority, i.title, i.start_at, i.end_at, count(r.id) as links
from public.roadmap_items i
left join public.roadmap_resources r on r.item_id = i.id
where i.roadmap_id = (select id from public.roadmaps where slug = 'machine-learning-engineering')
group by i.id
order by case i.priority when 'high' then 0 when 'medium' then 1 else 2 end, i.start_at, i.sort_order;
