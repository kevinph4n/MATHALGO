---
id: modules-packages
slug: /python-tutorials/modules-packages
title: "(Lập Trình Python) Module, Package và pip"
sidebar_label: "(Lập Trình Python) Module, Package và pip"
sidebar_position: 15
description: "import, tự viết module, thư viện chuẩn, pip và môi trường ảo (virtual environment)."
draft: true
---
---
:::note nháp
Khung bài. Viết xong chỗ nào thì xóa ô "cần viết" ở chỗ đó. Xong cả bài thì xóa ô này và dòng `draft: true`.
:::

## **I. Vấn đề**

:::note cần viết
- File code dài 500 dòng, tìm một hàm mất cả buổi
:::

---

## **II. `import`**

```python
import math
from math import sqrt
import datetime as dt

print(math.pi)
print(sqrt(16))
print(dt.date(2026, 12, 28).year)
```

```text title="Output"
3.141592653589793
4.0
2026
```

:::note cần viết
- 3 cách import khác nhau chỗ nào, nên dùng cách nào?
- Vì sao không nên `from math import *`?
:::

---

## **III. Tự viết module**

```python title="utils.py"
def trung_binh(ds):
    return sum(ds) / len(ds)

if __name__ == "__main__":
    print("thử", trung_binh([8, 10]))
```

```python title="main.py"
from utils import trung_binh

print(trung_binh([7, 9]))
```

```text title="Output khi chạy main.py"
8.0
```

:::note cần viết
- Bỏ dòng `if __name__ == "__main__":` đi rồi chạy lại `main.py`, có gì khác? Giải thích
:::

---

## **IV. Thư viện chuẩn đáng biết**

| Thư viện | Dùng để |
| --- | --- |
| `math` | Căn, lượng giác, làm tròn |
| `random` | Số ngẫu nhiên, trộn list |
| `datetime` | Ngày giờ |
| `collections` | `Counter`, `defaultdict` |
| `pathlib` | Đường dẫn file |

```python
import random
from datetime import date

random.seed(1)
xuc_xac = random.randint(1, 6)
print(1 <= xuc_xac <= 6)
print((date(2027, 3, 1) - date(2026, 12, 28)).days, "ngày")
```

```text title="Output"
True
63 ngày
```

:::note cần viết
- Mỗi thư viện 1 ví dụ nhỏ
:::

---

## **V. `pip` và môi trường ảo**

```bash
python -m venv .venv
.venv\Scripts\activate
pip install requests
pip freeze > requirements.txt
```

- macOS thì kích hoạt bằng `source .venv/bin/activate`
- Cách cài `pip` xem ở [Python Installation](/professional-documents/developer-toolkit/setup-windows/python)

:::note cần viết
- Mỗi dòng lệnh làm gì?
- Vì sao mỗi dự án nên có môi trường riêng?
:::

---

## **VI. Lỗi hay gặp**

### **1/ Đặt tên file trùng thư viện**

- Tạo file `random.py` rồi viết `import random` trong đó, Python sẽ lấy file của mình chứ không lấy thư viện

### **2/ Chưa cài thư viện**

```python
import thu_vien_khong_co
```

```text title="Thông báo lỗi"
Traceback (most recent call last):
  File "bai.py", line 1, in <module>
    import thu_vien_khong_co
ModuleNotFoundError: No module named 'thu_vien_khong_co'
```

:::note cần viết
- Tự gây ra lỗi 1 rồi chép thông báo lỗi vào đây
- Cài `pip` rồi mà vẫn báo lỗi 2 thì kiểm tra gì?
:::

---

## **VII. Bài mẫu**

***Đề: viết `utils.py` có 3 hàm tiện ích hay dùng, gọi lại từ `main.py`. Mỗi hàm có 2 `assert` nằm trong `if __name__ == "__main__":`.***

***Ý tưởng và code:***

:::note cần viết
- Viết ý tưởng bằng lời trước, rồi mới tới code
:::

***Test:***

- Chạy `utils.py` thì test chạy
- Chạy `main.py` thì test không chạy

---

## **Bài tự luyện**

***Bài 1: đoán xem chạy `main.py` in ra gì.***

```python title="a.py"
print("a")
```

```python title="main.py"
import a
import a
print("main")
```

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 2: tung 2 xúc xắc 1000 lần, đếm tổng nào ra nhiều nhất.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 3: nhập ngày sinh, in số ngày còn lại tới sinh nhật kế tiếp.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 4: thay số bí mật trong trò đoán số bằng `random`, tách trò chơi thành 2 file.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

---

## **Tham khảo**

- [Python Docs, Modules](https://docs.python.org/3/tutorial/modules.html)
- [Python Docs, Virtual Environments and Packages](https://docs.python.org/3/tutorial/venv.html)
- [Python Docs, Brief Tour of the Standard Library](https://docs.python.org/3/tutorial/stdlib.html)
- [CS50P, tuần 4, Libraries](https://cs50.harvard.edu/python/weeks/4/)
