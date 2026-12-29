---
id: dictionaries
slug: /python-tutorials/dictionaries
title: "(Lập Trình Python) Dictionary"
sidebar_label: "(Lập Trình Python) Dictionary"
sidebar_position: 8
description: "Cặp key: value; .get(); Lặp bằng .items(); Đếm tần suất"
draft: true
---
---
:::note nháp
Khung bài. Viết xong chỗ nào thì xóa ô "cần viết" ở chỗ đó. Xong cả bài thì xóa ô này và dòng `draft: true`.
:::

## **I. Vấn đề**

:::note cần viết
- Có tên, muốn tra ra số điện thoại. Dùng 2 list thì phải dò từng người
:::

---

## **II. Dictionary**

- Dictionary (gọi tắt là dict) lưu dữ liệu theo từng cặp **key: value**, viết bằng ngoặc nhọn: `{"kevin": 2008}`
- Lấy value bằng key: `birth_years["kevin"]` ra `2008` (dict không dùng index số như list)
- Key **không được trùng** (gán trùng key thì value mới đè lên value cũ) và phải là kiểu immutable (string, số, tuple,...); value thì kiểu gì cũng được
- Thêm hoặc sửa: `birth_years["an"] = 2009`; xóa: `del birth_years["an"]`
- `key in dict` kiểm tra **key** (không phải value) có tồn tại hay không

```python
birth_years = {"kevin": 2008, "kate": 2007, "nvi": 2006}
# "kevin", "kate", "nvi" là key
# 2008, 2007, 2006 là value
print("kevin" in birth_years)
```

```text title="Output"
True
```

:::tip
Đừng đặt tên biến là `dict`: nó sẽ che mất hàm `dict()` có sẵn của Python.
:::

```python
birth_years = {"kevin": 2008, "kate": 2007}
birth_years["an"] = 2009
birth_years["kate"] = 2006
del birth_years["kevin"]
print(birth_years)
```

```text title="Output"
{'kate': 2006, 'an': 2009}
```

:::note cần viết
- Vì sao tra key trong dict nhanh hơn dò list? Tìm hiểu từ khóa hash table, viết lại trong 3 câu
:::

---

## **III. `.get()`**

- Lấy value mà không sợ thiếu key. Không có key thì trả về giá trị mặc định

```python
diem = {"An": 8}
print(diem.get("An", 0))
print(diem.get("Bình", 0))
```

```text title="Output"
8
0
```

---

## **IV. Lặp qua dict**

```python
birth_years = {"kevin": 2008, "kate": 2007}
for ten, nam in birth_years.items():
    print(ten, 2026 - nam)
```

```text title="Output"
kevin 18
kate 19
```

- Lặp thẳng `for x in d:` thì `x` là key
- Dict giữ đúng thứ tự lúc thêm key vào (từ Python 3.7)

---

## **V. Đếm tần suất**

```python
dem = {}
for chu in "banana":
    dem[chu] = dem.get(chu, 0) + 1
print(dem)
```

```text title="Output"
{'b': 1, 'a': 3, 'n': 2}
```

| Vòng | chu | dem |
| --- | --- | --- |
| 1 | b | `{'b': 1}` |
| 2 | a | `{'b': 1, 'a': 1}` |
| 3 | n | `{'b': 1, 'a': 1, 'n': 1}` |
| 4 | a | `{'b': 1, 'a': 2, 'n': 1}` |

:::note cần viết
- Giải thích vì sao cần số `0` trong `.get(chu, 0)`
:::

---

## **VI. Lỗi hay gặp**

### **1/ Key không có**

```python
d = {"a": 1}
print(d["b"])
```

```text title="Thông báo lỗi"
Traceback (most recent call last):
  File "bai.py", line 2, in <module>
    print(d["b"])
          ~^^^^^
KeyError: 'b'
```

### **2/ Dùng list làm key**

```python
d = {[1, 2]: "a"}
```

```text title="Thông báo lỗi"
Traceback (most recent call last):
  File "bai.py", line 1, in <module>
    d = {[1, 2]: "a"}
        ^^^^^^^^^^^^^
TypeError: unhashable type: 'list'
```

### **3/ Xóa key trong lúc lặp**

```python
d = {"a": 1, "b": 2}
for k in d:
    del d[k]
```

```text title="Thông báo lỗi"
Traceback (most recent call last):
  File "bai.py", line 2, in <module>
    for k in d:
             ^
RuntimeError: dictionary changed size during iteration
```

:::note cần viết
- Vì sao list không làm key được mà tuple thì được?
- Cách sửa lỗi 3
:::

---

## **VII. Bài mẫu**

***Đề: nhập một câu, in số lần xuất hiện của từng từ, không phân biệt hoa thường.***

***Ý tưởng và code:***

:::note cần viết
- `.lower()` rồi `.split()`, sau đó dùng mẫu đếm tần suất
:::

***Test:***

- `"Con mèo thấy con chó"` ra `con` 2 lần, các từ khác 1 lần

---

## **VIII. Bảng tra**

| Viết | Ra gì |
| --- | --- |
| `d.keys()` | Tất cả key |
| `d.values()` | Tất cả value |
| `list(d)` | List các key |
| `d.pop(k)` | Xóa key `k`, trả về value |
| `len(d)` | Số cặp |
| `k in d` | Có key `k` không |

---

## **Bài tự luyện**

***Bài 1: đoán output của đoạn code sau.***

```python
d = {"a": 1, "b": 2, "a": 3}
print(d)
print(3 in d)
```

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 2: đoạn code dưới đây báo `KeyError`. Sửa bằng 2 cách.***

```python
gia = {"trà": 12000}
print(gia["cà phê"])
```

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 3: cho dict tên và điểm, in tên bạn có điểm cao nhất.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 4: đảo ngược dict từ `{"An": "10A", "Bình": "10B", "Chi": "10A"}` thành lớp và danh sách tên.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

---

## **Tham khảo**

- [Python Docs, Dictionaries](https://docs.python.org/3/tutorial/datastructures.html#dictionaries)
- [Think Python, chương 10, Dictionaries](https://allendowney.github.io/ThinkPython/chap10.html)
- [Automate the Boring Stuff, chương 7, Dictionaries and Structuring Data](https://automatetheboringstuff.com/3e/chapter7.html)
