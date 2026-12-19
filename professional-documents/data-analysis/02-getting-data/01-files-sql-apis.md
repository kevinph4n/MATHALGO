---
id: getting-data
slug: /data-analysis/getting-data
title: File, SQL và API
sidebar_label: File, SQL và API
sidebar_position: 1
description: "Đọc CSV / Excel / JSON, query database bằng SQL, và kéo data từ API."
draft: true
---

:::note nháp
chưa viết. `draft: true` = chỉ hiện khi chạy `npm start`, trên web thật sẽ bị ẩn. viết xong bài thì xóa dòng đó đi.
:::

### cần có gì
- mấy option quan trọng của `read_csv`: `sep`, `encoding`, `parse_dates`, `usecols`, `dtype`
- Excel (`read_excel`, các sheet) và JSON (`read_json`, `json_normalize`)
- SQL cho dân phân tích với `sqlite3` + `pd.read_sql`: `SELECT`, `WHERE`, `ORDER BY`, `GROUP BY`, `JOIN`
- API: `requests` -> json -> DataFrame
- lưu kết quả: `to_csv`, `to_excel`

### kết bài bằng
- cùng một dataset nhỏ load theo 3 cách (csv, sqlite, api) rồi kiểm tra bằng `info()`
### ngoài phạm vi (để dành cho course khác)
- ETL, pipeline, lên lịch chạy tự động (scheduling), data warehouse
