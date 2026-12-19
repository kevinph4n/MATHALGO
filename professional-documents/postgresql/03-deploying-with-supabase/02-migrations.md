---
id: migrations
slug: /postgresql/migrations
title: Migration và File SQL
sidebar_label: Migration và File SQL
sidebar_position: 2
description: "Giữ schema trong các file SQL có version, chạy lại được nhiều lần, với Supabase CLI."
draft: true
---

:::note nháp
chưa viết. `draft: true` = chỉ hiện khi chạy `npm start`, trên web thật sẽ bị ẩn. viết xong bài thì xóa dòng đó đi.
:::

### cần có gì
- vì sao đừng bấm tay trên dashboard: không có lịch sử, không dựng lại db được
- sql idempotent (chạy lại nhiều lần vẫn ra cùng kết quả: `create ... if not exists`, `drop ... if exists`), giống mấy file trong thư mục `supabase/` của repo này
- Supabase CLI: `supabase init`, `migration new`, `db push`, chạy local bằng Docker
- seed data (data mẫu ban đầu)
