# Backup + khôi phục database

Supabase gói Free **không có backup tự động**. Repo này tự backup mỗi đêm bằng GitHub Actions
(`.github/workflows/db-backup.yml`): dump 3 schema `public` (bài viết, phiên bản, profile...), `auth` (tài khoản),
`storage` (danh sách ảnh), mã hoá AES-256, giữ 30 ngày trong mục Artifacts của mỗi lần chạy.

> File ảnh thật nằm trong Supabase Storage (ngoài database), **chưa** nằm trong backup này.

## Cài 1 lần

Trên GitHub: **Settings → Secrets and variables → Actions → New repository secret**

| Secret | Giá trị |
|---|---|
| `SUPABASE_DB_URL` | Supabase → **Connect** → **Session pooler** (kg dùng Direct connection vì GitHub kg có IPv6). Dạng `postgresql://postgres.<ref>:<mật-khẩu>@aws-0-<region>.pooler.supabase.com:5432/postgres` |
| `BACKUP_PASSPHRASE` | mật khẩu mã hoá **≥ 20 ký tự**. Cất vào trình quản lý mật khẩu của 2 người trong team. **Mất nó = kg mở được backup nào.** |

Rồi vào tab **Actions → DB backup → Run workflow** chạy thử 1 lần. Xanh là xong, từ giờ tự chạy lúc 02:17 mỗi đêm.
Lần nào lỗi (sai mật khẩu DB, dump thiếu bảng...) GitHub gửi mail cho chủ repo.

## Khôi phục

1. Tab **Actions → DB backup** → chọn 1 lần chạy → tải artifact `mathalgo-db-...` → giải nén ra file `.dump.enc`.
2. Kiểm tra file kg bị hỏng:
   ```bash
   sha256sum -c mathalgo-<ngày>.dump.enc.sha256
   ```
3. Giải mã (cần `BACKUP_PASSPHRASE` ở biến môi trường):
   ```bash
   export BACKUP_PASSPHRASE='...'
   openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -in mathalgo-<ngày>.dump.enc -out db.dump -pass env:BACKUP_PASSPHRASE
   ```
4. Xem trong đó có gì:
   ```bash
   pg_restore --list db.dump | grep "TABLE DATA"
   ```
5. Khôi phục. **Luôn thử trên 1 project Supabase mới trước**, kg đè thẳng lên project đang chạy:
   ```bash
   pg_restore --no-owner --clean --if-exists -d "<chuỗi kết nối project mới>" db.dump
   ```
   Chỉ lấy lại 1 bảng (vd lỡ xoá bài):
   ```bash
   pg_restore --data-only --table=articles -f articles.sql db.dump   # ra file SQL, đọc rồi chép dòng cần
   ```

Bảng `article_versions` vẫn khoá cứng sau khi khôi phục (trigger được khôi phục cùng).

## Đã thử

Quy trình trên (dump → kiểm tra bảng → mã hoá → giải mã → khôi phục vào database mới) đã chạy thử trên PostgreSQL 16:
giải mã ra đúng từng byte, sai mật khẩu thì kg mở được, khôi phục đủ dữ liệu + trigger khoá phiên bản vẫn chặn sửa.
