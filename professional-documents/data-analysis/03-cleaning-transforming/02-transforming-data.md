---
id: transforming-data
slug: /data-analysis/transforming-data
title: Biến Đổi Dữ Liệu
sidebar_label: Biến Đổi Dữ Liệu
sidebar_position: 2
description: "Lọc, tạo cột mới, groupby, pivot table, merge và reshape."
draft: true
---

:::note nháp
chưa viết. `draft: true` = chỉ hiện khi chạy `npm start`, trên web thật sẽ bị ẩn. viết xong bài thì xóa dòng đó đi.
:::

### cần có gì
- lọc / sắp xếp / chọn cột với `loc`, `query`
- cột mới: phép tính, `np.where`, `map`, `apply` (và vì sao vectorized lại nhanh hơn)
- `groupby` + `agg` (nhiều hàm cùng lúc, named aggregation)
- `pivot_table`, `crosstab`
- `merge` (inner / left / outer), `concat`
- đổi bảng ngang sang dọc và ngược lại: `melt`, `pivot`
- chia nhóm (binning) với `cut` / `qcut`

### kết bài bằng
- doanh số theo tháng và theo danh mục từ 2 bảng join lại, trình bày thành pivot table
