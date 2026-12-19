---
id: designing-tables
slug: /postgresql/designing-tables
title: Thiết Kế Bảng
sidebar_label: Thiết Kế Bảng
sidebar_position: 1
description: "Primary / foreign key, quan hệ 1-1 / 1-n / n-n, chuẩn hóa và constraint."
draft: true
---

:::note nháp
chưa viết. `draft: true` = chỉ hiện khi chạy `npm start`, trên web thật sẽ bị ẩn. viết xong bài thì xóa dòng đó đi.
:::

### cần có gì
- primary key, foreign key, `on delete cascade / set null`
- quan hệ: 1-1, 1-n, n-n với bảng trung gian (giống `project_members` của web này)
- chuẩn hóa (normalization) nói dễ hiểu: đừng lưu một thứ ở 2 chỗ
- constraint: `not null`, `unique`, `check` (ví dụ giới hạn độ dài, link chỉ cho https)
- quy tắc đặt tên

### kết bài bằng
- thiết kế bảng cho một app nhỏ (ví dụ web khóa học: users, courses, lessons, enrollments) + sơ đồ
