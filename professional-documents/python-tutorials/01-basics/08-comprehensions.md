---
id: comprehensions
slug: /python-tutorials/comprehensions
title: "(Lập Trình Python) Comprehension và Chọn Cấu Trúc Dữ Liệu"
sidebar_label: "(Lập Trình Python) Comprehension và Chọn Cấu Trúc Dữ Liệu"
sidebar_position: 8
description: "List, dict và set comprehension, zip / enumerate / sorted, và cách chọn đúng cấu trúc dữ liệu."
draft: true
---

:::note nháp
chưa viết. `draft: true` = chỉ hiện khi chạy `npm start`, trên web thật sẽ bị ẩn. viết xong bài thì xóa dòng đó đi.
:::

### cần có gì
- list comprehension: `[x * x for x in nums if x % 2 == 0]`
- dict / set comprehension
- `zip()`, `enumerate()`, `sorted(..., key=...)`, `min/max(..., key=...)`
- `collections.Counter` và `defaultdict` (đếm mọi thứ trong 1 dòng)
- khi nào dùng cái nào: list vs tuple vs set vs dict (bảng nhỏ: có thứ tự không? cho trùng không? tìm kiếm nhanh không?)

### bài tập cuối bài
- đếm số lần xuất hiện của từng từ trong một câu (Counter vs dict thường)
- top 3 học sinh điểm cao nhất từ một list các tuple
- bỏ phần tử trùng nhưng giữ nguyên thứ tự ban đầu
