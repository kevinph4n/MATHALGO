---
id: comprehensions
slug: /python-tutorials/comprehensions
title: "(Lập Trình Python) Comprehension và Chọn Cấu Trúc Dữ Liệu"
sidebar_label: "(Lập Trình Python) Comprehension và Chọn Cấu Trúc Dữ Liệu"
sidebar_position: 10
description: "List, dict và set comprehension; zip, Counter; Cách chọn đúng cấu trúc dữ liệu"
draft: true
---
---
:::note nháp
Khung bài. Viết xong chỗ nào thì xóa ô "cần viết" ở chỗ đó. Xong cả bài thì xóa ô này và dòng `draft: true`.
:::

## **I. Vấn đề**

:::note cần viết
- Lọc số chẵn đang tốn 4 dòng, viết còn 1 dòng được không?
:::

---

## **II. List comprehension**

```python
nums = [1, 2, 3, 4]
kq = []
for x in nums:
    if x % 2 == 0:
        kq.append(x * x)
print(kq)
```

```text title="Output"
[4, 16]
```

- Viết lại thành 1 dòng

```python
nums = [1, 2, 3, 4]
kq = [x * x for x in nums if x % 2 == 0]
print(kq)
```

```text title="Output"
[4, 16]
```

:::note cần viết
- Tô màu 3 mảnh `x * x`, `for`, `if` ở cả 2 cách viết để thấy mảnh nào chuyển đi đâu
- Khi nào không nên dùng comprehension?
:::

---

## **III. Dict và set comprehension**

```python
ten = ["An", "Bình", "An"]
print({t: len(t) for t in ten})
print(sorted({t for t in ten}))
```

```text title="Output"
{'An': 2, 'Bình': 4}
['An', 'Bình']
```

---

## **IV. `zip()` và `Counter`**

```python
ten = ["An", "Bình"]
diem = [8, 9]
for t, d in zip(ten, diem):
    print(t, d)
```

```text title="Output"
An 8
Bình 9
```

```python
from collections import Counter
dem = Counter("banana")
print(dem)
print(dem.most_common(1))
```

```text title="Output"
Counter({'a': 3, 'n': 2, 'b': 1})
[('a', 3)]
```

:::note cần viết
- So `Counter` với mẫu đếm tần suất ở bài Dictionary
:::

---

## **V. Chọn cấu trúc dữ liệu**

| | List | Tuple | Set | Dict |
| --- | --- | --- | --- | --- |
| Có thứ tự | Có | Có | Không | Có, theo lúc thêm |
| Cho trùng | Có | Có | Không | Key thì không |
| Sửa được | Có | Không | Có | Có |
| Tra theo | Vị trí | Vị trí | Chính nó | Key |
| `x in ...` nhanh | Không | Không | Có | Có, theo key |

:::note cần viết
- Cho 5 tình huống đời thường, mỗi cái chọn 1 cấu trúc và nói vì sao
:::

---

## **VI. Lỗi hay gặp**

### **1/ `zip()` hai list dài khác nhau**

```python
print(list(zip([1, 2, 3], ["a", "b"])))
```

```text title="Output"
[(1, 'a'), (2, 'b')]
```

### **2/ Dùng comprehension chỉ để in**

```python
kq = [print(x) for x in [1, 2]]
print(kq)
```

```text title="Output"
1
2
[None, None]
```

:::note cần viết
- Vì sao mất số 3? Vì sao có list toàn `None`?
:::

---

## **VII. Bài mẫu**

***Đề: nhập một câu, in 3 từ dài nhất, dài trước ngắn sau.***

***Ý tưởng và code:***

:::note cần viết
- Dùng `sorted(..., key=len, reverse=True)` rồi cắt 3 phần tử đầu
:::

***Test:***

- `"toi dang hoc lap trinh python"` ra `python`, `trinh`, `dang`

---

## **Bài tự luyện**

***Bài 1: viết lại đoạn code sau thành 1 dòng.***

```python
kq = []
for s in ["a", "bb", "ccc"]:
    kq.append(len(s))
```

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 2: đổi comprehension sau ngược lại thành vòng lặp.***

```python
kq = [i * j for i in range(3) for j in range(2)]
```

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 3: cho dict tên và điểm, tạo dict mới chỉ gồm các bạn từ 8 điểm trở lên.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 4: kiểm tra 2 từ có phải đảo chữ của nhau không, ví dụ `listen` và `silent`. Làm bằng 2 cách.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

---

## **Tham khảo**

- [Python Docs, List Comprehensions](https://docs.python.org/3/tutorial/datastructures.html#list-comprehensions)
- [Python Docs, Looping Techniques](https://docs.python.org/3/tutorial/datastructures.html#looping-techniques)
- [Python Docs, Counter](https://docs.python.org/3/library/collections.html#collections.Counter)
