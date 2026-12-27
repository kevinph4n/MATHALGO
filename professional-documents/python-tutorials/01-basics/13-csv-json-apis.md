---
id: csv-json-apis
slug: /python-tutorials/csv-json-apis
title: "(Lập Trình Python) Làm Việc với CSV, JSON và API"
sidebar_label: "(Lập Trình Python) Làm Việc với CSV, JSON và API"
sidebar_position: 13
description: "Đọc / ghi file CSV, JSON và gọi web API bằng requests."
draft: true
---

:::note nháp
chưa viết. `draft: true` = chỉ hiện khi chạy `npm start`, trên web thật sẽ bị ẩn. viết xong bài thì xóa dòng đó đi.
:::

### cần có gì
- module `csv`: `csv.reader`, `csv.DictReader`, ghi từng dòng
- module `json`: `json.load`, `json.dump`, đổi qua lại giữa dict và json
- `requests.get(url).json()`, status code, query params, timeout
- một pipeline nhỏ: api -> json -> làm sạch -> csv

### bài tập cuối bài
- đọc file csv điểm số, ghi ra một file csv mới có thêm điểm trung bình
- lấy data từ một public api miễn phí (ví dụ thời tiết / tỷ giá) rồi lưu thành file json
