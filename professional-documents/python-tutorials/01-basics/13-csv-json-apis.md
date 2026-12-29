---
id: csv-json-apis
slug: /python-tutorials/csv-json-apis
title: "(Lập Trình Python) Làm Việc với CSV, JSON và API"
sidebar_label: "(Lập Trình Python) Làm Việc với CSV, JSON và API"
sidebar_position: 17
description: "Đọc / ghi file CSV, JSON và gọi web API bằng requests."
draft: true
---
---
:::note nháp
Khung bài. Viết xong chỗ nào thì xóa ô "cần viết" ở chỗ đó. Xong cả bài thì xóa ô này và dòng `draft: true`.
:::

## **I. Vấn đề**

:::note cần viết
- Có file điểm xuất từ Excel, tính trung bình cho cả lớp
:::

---

## **II. CSV**

- CSV là file chữ, mỗi dòng là một hàng, các cột cách nhau bằng dấu phẩy

```python
import csv

with open("diem.csv", "w", encoding="utf-8", newline="") as f:
    w = csv.writer(f)
    w.writerow(["ten", "toan"])
    w.writerow(["An", 8])
    w.writerow(["Bình", 9])

with open("diem.csv", encoding="utf-8", newline="") as f:
    for hang in csv.DictReader(f):
        print(hang["ten"], float(hang["toan"]) + 1)
```

```text title="Output"
An 9.0
Bình 10.0
```

:::note cần viết
- Vì sao không tự `.split(",")` cho nhanh? Thử với ô có dấu phẩy bên trong
- `newline=""` để làm gì?
:::

---

## **III. JSON**

```python
import json

ban = {"ten": "Phúc", "diem": [8, 9]}
chuoi = json.dumps(ban, ensure_ascii=False)
print(chuoi)
print(json.loads(chuoi)["diem"])
```

```text title="Output"
{"ten": "Phúc", "diem": [8, 9]}
[8, 9]
```

| Hàm | Làm với |
| --- | --- |
| `json.dump` / `json.load` | File |
| `json.dumps` / `json.loads` | Chuỗi |

:::note cần viết
- JSON khác dict chỗ nào?
- Ví dụ ghi ra file rồi đọc lại bằng `dump` và `load`
:::

---

## **IV. Gọi API**

```python
import requests

r = requests.get(url, params={"q": "python"}, timeout=10)
r.raise_for_status()
print(r.json())
```

:::note cần viết
- Chọn 1 API miễn phí không cần đăng ký, thay `url` bằng địa chỉ thật và dán output thật
- Mã 200, 404, 500 nghĩa là gì?
- Vì sao luôn phải đặt `timeout`?
- Có khóa API thì để ở đâu? Không được để thẳng trong code
:::

---

## **V. Lỗi hay gặp**

### **1/ Số đọc từ CSV là chuỗi**

```python
hang = {"toan": "8", "van": "7"}
print(hang["toan"] + hang["van"])
```

```text title="Output"
87
```

### **2/ Tiếng Việt thành mã lạ**

```python
import json
print(json.dumps({"ten": "Phúc"}))
```

```text title="Output"
{"ten": "Ph\u00fac"}
```

### **3/ Key số biến thành chuỗi**

```python
import json
print(json.loads(json.dumps({1: "a"})))
```

```text title="Output"
{'1': 'a'}
```

:::note cần viết
- Cách sửa từng lỗi
:::

---

## **VI. Bài mẫu**

***Đề: đọc file CSV có cột `ten, toan, van, anh`, ghi ra file mới có thêm cột `trung_binh`, xếp từ cao tới thấp.***

***Ý tưởng và code:***

:::note cần viết
- Viết ý tưởng bằng lời trước, rồi mới tới code
:::

***Test:***

- Điểm `8, 7, 9` ra trung bình `8.0`
- Ô điểm để trống thì báo tên bạn đó chứ không chết

---

## **Bài tự luyện**

***Bài 1: đoán output của đoạn code sau.***

```python
import json
print(json.dumps({"a": True, "b": None}))
```

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 2: đổi file CSV thành file JSON, mỗi hàng là một dict.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 3: gọi một API thời tiết, in nhiệt độ hiện tại của TP.HCM. Mất mạng thì in thông báo.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 4: gọi API, giữ lại 3 trường cần dùng, lưu ra CSV.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

---

## **Tham khảo**

- [Python Docs, Saving structured data with json](https://docs.python.org/3/tutorial/inputoutput.html#saving-structured-data-with-json)
- [Python Docs, csv](https://docs.python.org/3/library/csv.html)
- [Automate the Boring Stuff, chương 18, CSV, JSON, and XML Files](https://automatetheboringstuff.com/3e/chapter18.html)
- [Requests](https://requests.readthedocs.io/)
