# Trang tĩnh cho Bài viết

Ghi chú này giải thích phần "trang tĩnh" của mục Bài viết: nó làm gì, chạy theo luồng nào, code nằm ở file nào, tại sao làm vậy, và làm khác thì hỏng ở đâu.

Không nhắm Google Scholar. Mục tiêu là:

1. Share link bài lên Facebook / Zalo hiện **đúng tên bài + tóm tắt**.
2. **Google thường** tìm ra từng bài.
3. Bài vẫn **đọc được khi Supabase chết hoặc bị tạm dừng**.
4. Mỗi phiên bản có **link cố định**. Đây là nền cho bình duyệt công khai, ghi công người tìm lỗi, DOI và "ra theo số" sau này.

---

## 1. Vấn đề cũ

Trước đây trang đọc bài là `/articles/read?id=12`. HTML server trả về chỉ có dòng **"Đang tải bài viết..."**, nội dung do JavaScript tải từ Supabase sau đó.

| Ai đọc | Thấy gì |
|---|---|
| Người dùng (có JS) | Bài đầy đủ, sau khoảng nửa giây |
| Bot Facebook / Zalo (không chạy JS) | `og:title` = "Bài viết \| MathAlgo", `og:url` = `/articles/read`. **Bài nào share lên cũng ra cùng một thẻ** |
| Google | Phải chờ "render JS", chậm và không chắc chắn |
| Supabase bị tạm dừng | Kẹt ở "Đang tải bài viết..." |

Thêm một lỗi: canonical của **mọi** bài đều là `/articles/read`. Tức là ta tự khai với Google rằng tất cả bài là **cùng một trang**, nên nó gộp hết lại.

## 2. Bây giờ

Lúc build (trên Vercel), plugin `articles-static` tải mọi bài **đã đăng** từ Supabase rồi sinh ra trang HTML có sẵn nội dung:

| Đường dẫn | Là gì |
|---|---|
| `/articles` | Danh sách bài. Link tới từng bài có sẵn trong HTML |
| `/articles/archive` | Lưu trữ: mọi bài, nhóm theo tháng |
| `/articles/12` | Bài 12, bản mới nhất |
| `/articles/12/v/1.0.0` | Bài 12, đúng bản 1.0.0. Bất biến, link này dùng để trích dẫn |

Mỗi trang bài có sẵn trong HTML:
- tiêu đề, tóm tắt (đầy đủ), nội dung (công thức KaTeX đã render)
- `<title>`, `description` và `og:description` lấy từ tóm tắt (Facebook / Zalo / Google đọc mấy thẻ này)
- **canonical đúng của từng bài**, `og:url`, `og:type=article`
- JSON-LD `Article` (ai viết, ngày đăng, ngày sửa, phiên bản), để Google hiểu đây là một bài viết

## 3. Luồng chạy

```
          push code / build lại
                  │
                  ▼
 ┌──────────────── VERCEL BUILD ─────────────────┐
 │ docusaurus build                              │
 │   └─ plugins/articles-static                  │
 │        loadContent(): fetchArticles.js        │
 │          GET  articles?status=eq.published    │ ← anon key, CHỈ ĐỌC
 │          POST rpc/get_article_authors         │
 │          POST rpc/get_article_versions  (mỗi bài)
 │          POST rpc/get_article_version   (mỗi bản cũ)
 │        contentLoaded(): createData + addRoute │
 │   └─ SSG: render React ra HTML cho mỗi route  │
 │        ArticleStaticRoute → ArticleReaderPage │
 │        (+ ArticleHead: meta)                  │
 └───────────────────────────────────────────────┘
                  │  build/articles/12/index.html ...
                  ▼
 ┌──────────────── VERCEL SERVE ─────────────────┐
 │ GET /articles/read?id=12   → 301 /articles/12 │ (vercel.json redirects)
 │ GET /articles/12           → file tĩnh có sẵn │ (file luôn được ưu tiên)
 │ GET /articles/99 (chưa có) → 404.html, mã 200 │ (vercel.json rewrites)
 └───────────────────────────────────────────────┘
                  │
                  ▼
 ┌──────────────── TRÌNH DUYỆT ──────────────────┐
 │ Trang tĩnh: React "hydrate" đúng HTML có sẵn, │
 │   rồi tải lại bài từ Supabase (bài vừa sửa /  │
 │   vừa rút thì người đọc thấy ngay)            │
 │ Trang 404.html ở /articles/99: NotFound nhận  │
 │   ra đường dẫn bài → ArticleReaderPage tải    │
 │   bằng JS (như cách cũ)                       │
 └───────────────────────────────────────────────┘
```

## 4. Bản đồ file

| File | Vai trò |
|---|---|
| `plugins/articles-static/index.js` | **Plugin Docusaurus.** Tải dữ liệu lúc build (`loadContent`), tạo route + file JSON cho từng trang (`contentLoaded`). Quyết định build có bị dừng không (mục 6). |
| `plugins/articles-static/fetchArticles.js` | **Gọi Supabase lúc build.** Chỉ đọc, dùng anon key, thử lại khi gặp lỗi mạng hoặc 5xx, đọc theo trang 1000 dòng. |
| `src/components/Articles/ArticleReaderPage.js` | **Trang đọc 1 bài** (trước đây toàn bộ nằm trong `pages/articles/read.js`). Nhận `initial` (dữ liệu lúc build) hoặc tự tải. Dùng chung cho cả 3 đường vào. |
| `src/components/Articles/ArticleHead.js` | **Các thẻ `<head>`:** canonical, og, JSON-LD. |
| `src/lib/articleMeta.js` | **Tính meta:** đổi tóm tắt (markdown + LaTeX) thành chữ thường, ngày đăng đầu / ngày của bản đang xem, JSON-LD đã thoát ký tự. |
| `src/lib/articleFormat.js` | Thêm `articlePath(id, version)` và `parseArticleLocation(pathname, search)`. **Mọi link tới bài phải đi qua `articlePath`**, không tự ghép chuỗi. |
| `src/components/Articles/routes/ArticleStaticRoute.js` | Component của route `/articles/<id>` và `/articles/<id>/v/<bản>`. |
| `src/components/Articles/routes/ArticleIndexRoute.js` | Trang `/articles`. Trước đây là `src/pages/articles/index.js`, đã chuyển vào đây vì route `/articles` giờ do plugin tạo. |
| `src/components/Articles/routes/ArticleArchiveRoute.js` | Trang `/articles/archive`. |
| `src/theme/NotFound/index.js` | Bắt `/articles/<id>` chưa có trang tĩnh → `ArticleReaderPage`. |
| `src/pages/articles/read.js` | Còn lại cho link cũ trên máy dev (`npm start` không đọc `vercel.json`). |
| `vercel.json` | `redirects`: link cũ `?id=` / `?id=&v=` chuyển 301 sang link mới. `rewrites`: `/articles/<id>` chưa có file thì trả `404.html` với mã 200. |
| `docusaurus.config.js` | Thêm `'./plugins/articles-static'` vào `plugins`. |
| `src/components/Articles/styles.module.css` | Style cho trang lưu trữ (`.archive*`). |
| 11 file khác | Đổi link `/articles/read?id=…` thành `articlePath(…)`: ArticleList, StarButton, VersionHistory, ArticleEditor, DeletedArticleView, MyArticles, ReviewPanel, TreeCustomize, TreeView, NewestArticles, PublicProfile. |

## 5. Từng quyết định: tại sao, và làm khác thì hỏng gì

**Sinh trang lúc build, không chèn meta bằng JS.**
Bot Facebook, Zalo và nhiều bot khác chỉ đọc HTML thô, không chạy JS. Meta chèn bằng JS thì chúng không thấy, nên share link ra thẻ chung chung.

**Dùng anon key, không dùng service role key.**
RLS của bảng `articles` chỉ cho anon thấy `status = 'published'`. Nhờ vậy, dù code build có bug, nó cũng **không thể** đọc ra bài nháp hay bài đang chờ duyệt. Nếu dùng service role key thì chỉ một dòng lọc sai là bài nháp thành trang công khai.

**URL chỉ dùng id (`/articles/12`), không kèm tiêu đề.**
Sửa tiêu đề ở bản 1.1 thì URL vẫn giữ nguyên, link đã share ra ngoài không chết.

**Mỗi phiên bản có trang riêng (`/v/1.0.0`).**
Người trích dẫn hay góp ý cần link trỏ đúng bản họ đã đọc. `VersionHistory` giờ cho link trích dẫn kiểu `/articles/12/v/1.0.0`. Sau này bình duyệt công khai, ghi công người tìm lỗi và DOI đều gắn vào link này.

**Link cũ dùng redirect 301, không chặn bằng robots.txt.**
Nếu chặn bằng robots, bot không được vào link cũ nên không bao giờ thấy lệnh chuyển, và link cũ đã share đi đâu thì chết ở đó. 301 báo cho Google là "đã chuyển hẳn", và giá trị của link cũ được chuyển sang link mới.

**Bài chưa có trang tĩnh: rewrite về `404.html` với mã 200.**
Bài đăng sau lần build gần nhất, bài nháp (tác giả xem trước) và bài đã rút đều không có file.
- Nếu không có rewrite: Vercel trả mã 404 thật. Người dùng vẫn đọc được nhờ NotFound, nhưng với bot thì URL đó "không tồn tại".
- Cách đã làm: rewrite giữ mã 200, NotFound nhận ra đường dẫn và tải bài bằng JS.
- Vercel luôn ưu tiên file có thật trước rewrite, nên trang tĩnh không bao giờ bị rewrite đè lên.

**NotFound đổi sang trang bài trong `useLayoutEffect`.**
Đây là cùng kỹ thuật với trang hồ sơ `/<username>`. Lần render đầu phải khớp HTML của `404.html` (React hydrate), rồi mới đổi sang trang bài, trước khi trình duyệt vẽ. Nếu render trang bài ngay từ đầu thì React báo lệch HTML (hydration mismatch).

**Trang tĩnh vẫn tải lại bài khi mở.**
- Bài vừa sửa hoặc vừa rút thì người đọc thấy ngay, không phải chờ build lại.
- Supabase lỗi thì **giữ bản lúc build** (không hiện lỗi). Web vẫn đọc được kể cả khi Supabase sập.
- Bot thì thấy bản lúc build. Bản này được cập nhật ở lần build tiếp theo.

**`key={id@version}` trên `ArticleReaderPage`.**
Chuyển từ bài 1 sang bài 2 (cùng component) thì React tạo mới hẳn. Không có `key` thì state của bài 1 dính sang bài 2.

**Bài chưa đăng có `<meta name="robots" content="noindex">`.**
Tác giả hay người duyệt mở bài nháp thì trang đó không được để Google ghi vào chỉ mục.

**JSON-LD thay `<` bằng `<`.**
Nếu tiêu đề bài có chuỗi `</script>`, nó sẽ đóng thẻ script sớm và chèn HTML lạ vào trang. Thay `<` đi thì chuyện này không xảy ra.

## 6. Khi nào build bị dừng (cố ý)

Trên Vercel/CI (có biến `VERCEL` hoặc `CI`), build **dừng** khi:
- thiếu `REACT_APP_SUPABASE_URL` hoặc `REACT_APP_SUPABASE_ANON_KEY`,
- không tải được bài sau 3 lần thử (Supabase sập, project bị pause, key sai).

**Tại sao:** nếu build vẫn "thành công" với 0 bài, mọi trang bài thành trang trống. Build lỗi thì Vercel **giữ nguyên bản web đang chạy**, nên dừng là lựa chọn an toàn.

**Lưu ý:** Vercel chia biến môi trường theo Production / Preview. Muốn bản preview build được thì hai biến Supabase phải bật cho cả **Preview**.

Trên máy dev (không có `VERCEL`/`CI`): thiếu `.env` hoặc mất mạng thì chỉ cảnh báo và chạy tiếp, không có trang tĩnh. `/articles` khi đó tự tải bằng JS như cũ.

## 7. Bài đang chờ duyệt có an toàn không?

Có:
1. Không có SQL mới, không sửa bảng nào. Phần này **không đụng DB**.
2. Lúc build chỉ có GET và gọi các hàm `get_*` (hàm đọc), dùng anon key. RLS không trả bài `pending` cho anon, nên bài chờ duyệt không lọt vào trang tĩnh.
3. Người duyệt vẫn mở được bài chờ duyệt: ReviewPanel mở `/articles/<id>` → không có file tĩnh → `404.html` → NotFound → tải bằng phiên đăng nhập của người duyệt (RLS cho người duyệt xem).

## 8. Đã test như thế nào

Trên máy không chạy được `docusaurus build` đầy đủ (VM giới hạn 3 phút mỗi lệnh, webpack cần lâu hơn). Đã kiểm:
- **Plugin trong Docusaurus thật:** `.docusaurus/routes.js` có đủ `/articles`, `/articles/archive`, `/articles/<id>`, `/articles/<id>/v/<bản>`.
- **`fetchArticles.js`:** chạy với các response chép từ Supabase production (2 bài đang đăng) cộng 1 bài giả có 2 phiên bản. Kết quả: chỉ GET + `get_*`, đúng anon key, lỗi 503 thì thử lại, 401 thì dừng ngay.
- **SSR (render ra HTML như lúc build):**
  - Nội dung + KaTeX có trong HTML, không còn "Đang tải".
  - Đúng 1 canonical trỏ đúng bài.
  - `description` là tóm tắt dạng chữ thường.
  - JSON-LD không bị `</script>` phá.
  - Trang bản cũ ra đúng nội dung bản cũ.
  - `/articles` có link HTML và bài ghim lên trước.
  - Trang lưu trữ nhóm đúng tháng.
- **Chrome thật (hydrate):** không có lỗi hydration ở cả 5 tình huống:
  - Supabase trả bài mới → cập nhật.
  - Supabase lỗi → giữ bản build.
  - Bài bị rút → hiện "đã rút".
  - `/articles/99` chưa build → NotFound tải được bài.
  - `/articles/abc` → trang 404 bình thường.

**Chưa kiểm được** (phải chờ Vercel build thật):
- `vercel.json`: redirect 301, rewrite về `404.html` có trả mã 200 không.
- `/articles/12/v/1.0.0` (đuôi có dấu chấm) có được phục vụ đúng file không.
- Sitemap có các trang mới.

Cách kiểm sau khi deploy (thay `1` bằng id bài đang có):

```bash
curl -s https://www.mathalgo.com/articles/1 | grep -o '<link rel="canonical"[^>]*>'
curl -s https://www.mathalgo.com/articles/1 | grep -o '<meta property="og:title"[^>]*>'
curl -s https://www.mathalgo.com/articles/1 | grep -c 'Đang tải bài viết'               # phải là 0
curl -sI "https://www.mathalgo.com/articles/read?id=1" | grep -i -E '^(HTTP|location)'   # 301 -> /articles/1
curl -sI https://www.mathalgo.com/articles/1/v/1.0.0 | head -1                          # 200
curl -sI https://www.mathalgo.com/articles/999999 | head -1                             # 200 (trang tải bằng JS)
curl -s https://www.mathalgo.com/sitemap.xml | grep -o 'https://www.mathalgo.com/articles/[^<]*'
```

Kiểm share link:
- **Facebook:** dán link bài vào [Sharing Debugger](https://developers.facebook.com/tools/debug/), bấm "Scrape Again". Phải ra đúng tên bài + tóm tắt.
- **Google:** Search Console → URL Inspection → Test live URL. Gửi lại sitemap.

## 9. Giới hạn hiện tại / việc tiếp theo

- **Bài mới đăng hay vừa sửa thì bot chỉ thấy ở lần build sau.** Người đọc thì thấy ngay. Hiện build chỉ chạy khi push code. Muốn tự động thì thêm build theo lịch (GitHub Actions gọi Vercel Deploy Hook) hoặc build mỗi khi có phiên bản mới.
- **Bài đã rút** không có trang tĩnh. URL vẫn sống (trang tải bằng JS báo "đã rút").
- **Hướng tiếp theo (sân chơi riêng):** ban biên tập (nhóm Advisors), bình duyệt công khai gắn vào link từng phiên bản, ghi công người tìm lỗi trong changelog, ra theo số (dựa trên `/articles/archive`), DOI qua Zenodo cho từng phiên bản.
