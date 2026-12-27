---
id: dictionaries
slug: /python-tutorials/dictionaries
title: "(Lập Trình Python) Dictionary"
sidebar_label: "(Lập Trình Python) Dictionary"
sidebar_position: 7
description: "Cặp key: value; Thêm, sửa, xóa key; .values(), .keys() và .items()"
---
---
## **I. Dictionary**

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

---

## **II. `.values()`**

- `.values()` trả về tất cả value trong dict

```python
birth_years = {"kevin": 2008, "kate": 2007, "nvi": 2006}
print(birth_years.values())
```

```text title="Output"
dict_values([2008, 2007, 2006])
```

---

## **III. `.keys()`**

- `.keys()` trả về tất cả key trong dict
- Kết quả có kiểu riêng (`dict_keys`), muốn xài như list bình thường thì bọc `list()` (ví dụ cuối)
- Dict giữ đúng thứ tự lúc thêm key vào (từ Python 3.7)

```python
birth_years = {"kevin": 2008, "kate": 2007, "nvi": 2006}
print(birth_years.keys())
```

```text title="Output"
dict_keys(['kevin', 'kate', 'nvi'])
```

- Value có thể là kiểu bất kỳ, kể cả tuple hay list

```python
scores = {"D": (4, 4, 4)}
print(scores["D"])
```

```text title="Output"
(4, 4, 4)
```

```python
birth_years = {"kevin": 2008, "kate": 2007, "nvi": 2006}
print(list(birth_years.keys()))
```

```text title="Output"
['kevin', 'kate', 'nvi']
```

- Muốn lấy cả key lẫn value cùng lúc khi lặp thì dùng `.items()`: `for name, year in birth_years.items():`
