---
id: visualization
slug: /data-analysis/visualization
title: Trực Quan Hóa Dữ Liệu
sidebar_label: Trực Quan Hóa Dữ Liệu
sidebar_position: 2
description: "Chọn đúng loại biểu đồ cho câu hỏi và làm cho nó dễ đọc, với matplotlib và seaborn."
draft: true
---

:::note nháp
chưa viết. `draft: true` = chỉ hiện khi chạy `npm start`, trên web thật sẽ bị ẩn. viết xong bài thì xóa dòng đó đi.
:::

### cần có gì
- câu hỏi -> biểu đồ: so sánh (bar), xu hướng (line), phân phối (hist / box), quan hệ (scatter), tỉ trọng (stacked bar, hạn chế pie)
- seaborn: `histplot`, `boxplot`, `barplot`, `scatterplot`, `heatmap`
- dễ đọc: tiêu đề nói luôn phát hiện, trục có nhãn, cột được sắp xếp, ít màu thôi
- matplotlib cơ bản: `plt.plot / bar / hist / scatter`, `fig, ax = plt.subplots()`, `savefig`

### kết bài bằng
- sửa 1 biểu đồ dở thành biểu đồ tốt, có trước / sau
