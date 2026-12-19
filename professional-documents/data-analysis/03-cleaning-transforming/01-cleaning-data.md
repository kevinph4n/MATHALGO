---
id: cleaning-data
slug: /data-analysis/cleaning-data
title: Làm Sạch Dữ Liệu
sidebar_label: Làm Sạch Dữ Liệu
sidebar_position: 1
description: "Giá trị thiếu, dòng trùng, sai kiểu dữ liệu, text và ngày tháng lộn xộn, và outlier."
draft: true
---

:::note nháp
chưa viết. `draft: true` = chỉ hiện khi chạy `npm start`, trên web thật sẽ bị ẩn. viết xong bài thì xóa dòng đó đi.
:::

### cần có gì
- nhìn sơ qua: `info`, `describe`, `isna().sum()`, `nunique`
- giá trị thiếu (missing value): xóa hay điền (mean / median / mode / forward fill), và khi nào thì cách nào ổn
- dòng trùng, sai kiểu dữ liệu (`astype`, `to_numeric(errors="coerce")`)
- dọn text bằng `.str` (strip, lower, replace), ngày tháng bằng `to_datetime`
- outlier: quy tắc IQR, rồi quyết định giữ / chặn ngưỡng / bỏ
- một checklist làm sạch để xài lại

### kết bài bằng
- làm sạch một file csv cố tình làm cho lộn xộn, và ghi lại mọi quyết định mình đã đưa ra
