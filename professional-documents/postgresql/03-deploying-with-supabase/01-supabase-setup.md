---
id: supabase-setup
slug: /postgresql/supabase-setup
title: Cài Đặt Supabase
sidebar_label: Cài Đặt Supabase
sidebar_position: 1
description: "Tạo project, Table Editor vs SQL Editor, API key và kết nối từ app."
draft: true
---

:::note nháp
chưa viết. `draft: true` = chỉ hiện khi chạy `npm start`, trên web thật sẽ bị ẩn. viết xong bài thì xóa dòng đó đi.
:::

### cần có gì
- Supabase cho mình những gì: Postgres + Auth + Storage + API tự sinh
- tạo project, chọn region, đặt password
- Table Editor vs SQL Editor (và vì sao mấy thứ quan trọng nên viết thành file sql)
- key: `anon` / publishable (công khai) vs `service_role` / secret (không bao giờ để trên trình duyệt)
- gọi từ js bằng `supabase-js`: select / insert / rpc
