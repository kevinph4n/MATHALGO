---
id: sql-queries
slug: /postgresql/sql-queries
title: Câu Query SQL
sidebar_label: Câu Query SQL
sidebar_position: 2
description: "SELECT, lọc, sắp xếp, gom nhóm, join, CTE và window function."
draft: true
---

:::note nháp
chưa viết. `draft: true` = chỉ hiện khi chạy `npm start`, trên web thật sẽ bị ẩn. viết xong bài thì xóa dòng đó đi.
:::

### cần có gì
- `select ... from ... where ... order by ... limit`
- `group by` + hàm tổng hợp (`count`, `sum`, `avg`), `having`
- join: inner / left, join 3 bảng
- subquery và CTE (`with ... as`)
- window function: `row_number`, `rank`, cộng dồn (running total)

### kết bài bằng
- 10 câu query trên một dataset nhỏ, từ dễ tới window function
