---
id: indexes
slug: /postgresql/indexes
title: Index và Hiệu Năng
sidebar_label: Index và Hiệu Năng
sidebar_position: 2
description: "Khi nào index có ích, cách đọc EXPLAIN, và mấy lỗi hay gặp."
draft: true
---

:::note nháp
chưa viết. `draft: true` = chỉ hiện khi chạy `npm start`, trên web thật sẽ bị ẩn. viết xong bài thì xóa dòng đó đi.
:::

### cần có gì
- index là gì (giống mục lục / danh bạ điện thoại)
- b-tree index, unique index, composite index (thứ tự cột có ảnh hưởng)
- `explain analyze`: seq scan vs index scan
- khi nào KHÔNG nên thêm index
