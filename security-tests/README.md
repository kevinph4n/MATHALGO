# security-tests

Bộ test bảo mật + độ ổn định cho mathalgo.com, đóng vai hacker mũ trắng: tự tấn công web của mình rồi ghi lại số liệu.
Chạy được nhiều lần, mỗi lần ra 1 file báo cáo `results/summary-<ngày>.md` để so sánh trước / sau khi sửa.

> Thư mục này kg nằm trong web (Docusaurus chỉ build `src/`, `static/`, docs), kg ảnh hưởng gì tới site.

## Chạy vào production có an toàn kg?

| Làm gì trên prod | Mức ảnh hưởng |
|---|---|
| Đọc (GET) trang + database | kg ảnh hưởng |
| Ghi thử vào bảng / hàm bị cấm | nhắm vào id `-1` hoặc dòng sai ràng buộc, nên **kể cả khi web có lỗ hổng cũng kg đổi dữ liệu thật** |
| Tạo bài nháp, avatar test | chỉ trên 2 tài khoản test, tên bắt đầu bằng `[SECTEST]`, tự xoá ở bước `07-cleanup` |
| Gửi duyệt 5 bài test | rút về nháp ngay trong vài giây, reviewer có thể thấy số "chờ duyệt" nhảy lên rồi tụt |
| Lượt xem | +1 tối đa 2 lần cho bài đăng cũ nhất |
| Test tải | mặc định 20 req/s × 30 giây (trần cứng 50 req/s × 60 giây) |
| Đoán mật khẩu tài khoản A | 25 lần, sau đó **IP của m bị Supabase chặn đăng nhập ~5 phút** (cả trên web thật) – nên chạy cuối |
| Email đặt lại mật khẩu | 1 email thật gửi về hộp thư của tài khoản A |

## Chuẩn bị (1 lần)

1. Ở gốc repo đã có `.env` (REACT_APP_SUPABASE_URL, REACT_APP_SUPABASE_ANON_KEY) và đã `npm install`.
2. Tạo **2 tài khoản test** trên mathalgo.com (Đăng ký → xác nhận email). Kg gán vai trò / site_editor cho 2 tài khoản này.
3. `copy security-tests\env.test.example security-tests\.env.test` (Windows) rồi điền email + mật khẩu 2 tài khoản.
   Mật khẩu có ký tự `#` thì bọc trong dấu nháy: `TEST_A_PASSWORD="abc#123"`.

## Chạy

```bash
# từ thư mục gốc repo
node security-tests/run-all.mjs          # chạy hết (~10 phút, phần lớn là đo uptime 5 phút)
node security-tests/run-all.mjs 01 03    # chỉ chạy vài phần
node security-tests/07-cleanup.mjs       # dọn lại nếu lỡ dừng giữa chừng (Ctrl+C)
```

Kết quả:
- màn hình: từng test ✅ PASS / ❌ FAIL / ⚠️ WARN / ℹ️ INFO
- `security-tests/results/summary-<ngày>.md`: bảng tổng hợp + mọi số liệu (đem dán vào báo cáo)
- `security-tests/results/<phần>.json`: số liệu thô

Ý nghĩa: **PASS** = đòn tấn công bị chặn / chỉ số đạt. **FAIL** = lỗ hổng hoặc kg đạt, phải sửa. **WARN** = kg nguy hiểm ngay nhưng nên xem lại.

## Mỗi phần test gì

| File | Vai | Nội dung |
|---|---|---|
| `01-headers` | người lạ | HTTPS, HSTS, chống clickjacking, CSP, nosniff, chứng chỉ TLS, file nhạy cảm (`.env`, `.git`) có bị lộ kg, bundle JS có chứa secret key kg |
| `02-anon` | hacker chỉ có anon key | đọc bảng riêng / cột ẩn / bài nháp, INSERT / UPDATE / DELETE mọi bảng, gọi hàm admin, liệt kê + upload storage, GraphQL, JWT giả mạo (`alg=none`, `service_role` ký bậy) |
| `03-render` | người viết bài xấu tính | XSS qua markdown link (`javascript:`, `data:`), HTML thô, KaTeX `\href`, ReDoS parser, công thức nặng làm treo tab (chạy offline, kg cần mạng) |
| `04-latency` | người dùng | thời gian DNS / TCP / TLS / TTFB, p50 / p95 / p99 của trang + từng query database, test tải nhẹ |
| `05-freshness` | tài khoản A | ghi xong bao lâu thì đọc thấy, profile sửa xong người khác thấy chưa, 10 lần lưu song song, uptime site / db / auth |
| `06-cross-user` | B tấn công A | đọc / sửa / xoá bài nháp của A, tự duyệt bài, tự cấp quyền admin, sửa profile người khác, avatar link độc, upload file html, giới hạn chống spam, bơm lượt xem, token sau khi đăng xuất |
| `07-cleanup` | – | xoá bài `[SECTEST]`, avatar test, trả lại profile gốc |
| `08-auth` | hacker | dò email đã đăng ký, đoán mật khẩu tới khi bị chặn, spam email reset, redirect lạ, đăng ký mật khẩu yếu |

## Số liệu phía database (chạy tay trên Supabase > SQL Editor, chỉ đọc)

| File | Ra gì |
|---|---|
| `sql/01-audit-security.sql` | bảng nào tắt RLS, ai có quyền gì, hàm nào anon gọi được, bucket, ai là admin |
| `sql/02-metrics.sql` | dung lượng (so với giới hạn gói Free), cache hit, rollback, deadlock, Postgres chạy liên tục bao lâu, số kết nối |
| `sql/03-slow-queries.sql` | 15 query tốn thời gian nhất (thời gian trung bình / lớn nhất / số lần gọi) |

## Số liệu lấy ở đâu khác

| Muốn biết | Vào đâu |
|---|---|
| Lỗi cấu hình bảo mật DB | Supabase > **Advisors > Security Advisor** (Performance Advisor cho index) |
| Số request API, % lỗi, thời gian phản hồi theo giờ | Supabase > **Reports** (API, Database, Auth, Storage) |
| Log từng request lỗi (4xx / 5xx) | Supabase > **Logs Explorer** (gói Free giữ 1 ngày) |
| Giới hạn đăng nhập / đăng ký / gửi email | Supabase > **Authentication > Rate Limits** |
| CAPTCHA chống bot đăng ký | Supabase > **Authentication > Attack Protection** |
| Độ mạnh mật khẩu, xác nhận email | Supabase > **Authentication > Providers > Email** / **Policies** |
| Link redirect được phép (chống open redirect) | Supabase > **Authentication > URL Configuration** (chỉ để `https://mathalgo.com/**`) |
| Dung lượng, băng thông, MAU so với hạn mức | Supabase > **Settings > Usage** |
| Backup | Supabase > **Database > Backups** (gói Free **kg có** backup tự động) |
| Supabase / Vercel có đang sập kg | status.supabase.com · vercel-status.com |
| Tốc độ thật của người dùng (LCP, INP, CLS) | Vercel > **Speed Insights** (cần gói `@vercel/speed-insights`) hoặc pagespeed.web.dev |
| Lượt truy cập, trang lỗi | Vercel > **Analytics** · PostHog > **Web analytics** |
| Điểm header bảo mật (A–F) | developer.mozilla.org/en-US/observatory · securityheaders.com |
| Điểm TLS (A+ … F) | ssllabs.com/ssltest |
| Uptime 24/7 + báo khi sập | UptimeRobot / Better Stack (free): 1 monitor cho `https://mathalgo.com`, 1 cho `https://<project>.supabase.co/rest/v1/articles?select=id&limit=1&apikey=<anon key>` (anon key là public nên để trong link được; monitor này cũng giữ cho project gói Free kg bị tạm dừng vì "kg hoạt động") |
