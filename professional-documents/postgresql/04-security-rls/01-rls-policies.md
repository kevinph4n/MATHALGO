---
id: rls-policies
slug: /postgresql/rls-policies
title: RLS Policy
sidebar_label: RLS Policy
sidebar_position: 1
description: "Bật RLS và viết policy select / insert / update / delete với auth.uid()."
draft: true
---

:::note nháp
chưa viết. `draft: true` = chỉ hiện khi chạy `npm start`, trên web thật sẽ bị ẩn. viết xong bài thì xóa dòng đó đi.
:::

### cần có gì
- vấn đề: trình duyệt nói chuyện thẳng với db, nên db phải tự bảo vệ mình
- `alter table ... enable row level security`
- policy cho từng hành động, `using` vs `with check`
- `auth.uid()`: "user chỉ sửa được dòng của chính mình"
- column grant (giấu một cột như `user_id`)
- test policy dưới vai `anon` và dưới vai user đã đăng nhập
- lỗi hay gặp: quên bật RLS, policy mở quá rộng
