---
id: statistics-for-analysis
slug: /data-analysis/statistics-for-analysis
title: Thống Kê cho Phân Tích
sidebar_label: Thống Kê cho Phân Tích
sidebar_position: 3
description: "Mean vs median, độ phân tán, percentile, tương quan vs nhân quả, mẫu và một A/B test đơn giản."
draft: true
---

:::note nháp
chưa viết. `draft: true` = chỉ hiện khi chạy `npm start`, trên web thật sẽ bị ẩn. viết xong bài thì xóa dòng đó đi.
:::

### cần có gì
- trung tâm: mean vs median (và vì sao data lệch thì nên dùng median)
- độ phân tán: std, IQR, percentile
- tương quan: Pearson vs Spearman, tương quan không có nghĩa là nhân quả
- mẫu vs tổng thể, sai lệch do chọn mẫu (sampling bias)
- so sánh 2 nhóm: ý tưởng của kiểm định giả thuyết, p-value nói dễ hiểu, một A/B test đơn giản với `scipy.stats`

### kết bài bằng
- chênh lệch giữa 2 nhóm trong dataset là thật hay chỉ là nhiễu?
