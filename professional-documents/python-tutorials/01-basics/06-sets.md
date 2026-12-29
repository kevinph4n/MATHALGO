---
id: sets
slug: /python-tutorials/sets
title: "(Lập Trình Python) Set"
sidebar_label: "(Lập Trình Python) Set"
sidebar_position: 9
description: "Set không có thứ tự, không trùng lặp; set() và .add(); Giao, hợp, tập con, hiệu"
draft: true
---
---
:::note nháp
Khung bài. Viết xong chỗ nào thì xóa ô "cần viết" ở chỗ đó. Xong cả bài thì xóa ô này và dòng `draft: true`.
:::

## **I. Vấn đề**

:::note cần viết
- Hai lớp có danh sách riêng, tìm bạn học cả hai lớp
:::

---

## **II. Set**

- Set viết bằng ngoặc nhọn, ví dụ `{1, 2, 3}`
- Khác list và tuple, set **không có thứ tự** (không nhớ vị trí phần tử), nên không truy cập bằng index được (`A[0]` sẽ báo lỗi)
- Set **không chứa phần tử trùng**: có trùng thì tự bỏ, chỉ giữ 1
- Muốn tạo set rỗng thì viết `set()`, vì `{}` là dictionary rỗng chứ không phải set

```python
music_genres_1 = {'ballad', 'bop', 'rock', 'bop', 'RnB', 'disco'}
print(music_genres_1)
# -> 'bop' bị trùng nên set chỉ giữ 1 cái
```

```text title="Output"
{'RnB', 'disco', 'bop', 'rock', 'ballad'}
```

### **1/ `set()`**

- `set(list)` đổi list thành set, đây là cách nhanh nhất để **bỏ phần tử trùng**
- Muốn xài lại như list thì bọc thêm `list()`: `list(set(list1))` (nhưng thứ tự ban đầu có thể bị xáo)

```python
list1 = ['kevinph4n', 'is', 'handsome', 'handsome', 2008]
list1_set = set(list1)
print(list1_set)
```

```text title="Output"
{2008, 'is', 'kevinph4n', 'handsome'}
```

### **2/ `.add()` và `in`**

- `.add(x)` thêm 1 phần tử vào set
- `x` có sẵn trong set rồi thì set giữ nguyên, không báo lỗi
- Muốn xóa thì có `.remove(x)` (báo lỗi nếu không có `x`) và `.discard(x)` (không báo lỗi)

```python
A = {"thriller", "ballad", "rnb"}
A.add("kevin")
print(A)
```

```text title="Output"
{'rnb', 'thriller', 'kevin', 'ballad'}
```

- `x in A` kiểm tra `x` có nằm trong set không, trả về `True` / `False`
- Kiểm tra kiểu này trên set nhanh hơn trên list rất nhiều, nhất là khi dữ liệu lớn

```python
A = {"thriller", "ballad", "rnb"}
A.add("kevin")
print("kevin" in A)
```

```text title="Output"
True
```

:::note cần viết
- Vì sao `x in set` nhanh hơn `x in list`? Đo thử với 1 triệu phần tử rồi ghi số của máy m vào đây
:::

---

## **III. Phép toán tập hợp**

- `&` (hoặc `.intersection()`): **giao**, lấy các phần tử có ở **cả 2** set
- `.union()` (hoặc `|`): **hợp**, gộp hết phần tử của 2 set (phần tử trùng chỉ giữ 1)
- `.issubset()`: kiểm tra set này có phải **tập con** của set kia không (mọi phần tử của nó đều nằm trong set kia)
- Ngoài ra còn `-` (hoặc `.difference()`): **hiệu**, lấy phần tử có ở set đầu mà không có ở set sau

```python
# &
album_set1 = {"X", "French Exit", "HVL"}
album_set2 = {"X", "French Exit", "Loi Choi"}
album_set_similar = album_set1 & album_set2
print(album_set_similar)
```

```text title="Output"
{'X', 'French Exit'}
```

```python
# .union()
album_set1 = {"X", "French Exit", "HVL"}
album_set2 = {"X", "French Exit", "Loi Choi"}
album_set_union = album_set1.union(album_set2)
print(album_set_union)
```

```text title="Output"
{'French Exit', 'HVL', 'Loi Choi', 'X'}
```

```python
# .issubset()
album_set1 = {"X", "French Exit"}
album_set2 = {"X", "French Exit", "HVL"}
print(album_set1.issubset(album_set2))
```

```text title="Output"
True
```

:::note
Set không có thứ tự, nên thứ tự in ra trên máy bạn có thể khác với ở đây.
:::

```python
lop_a = {"An", "Bình", "Chi"}
lop_b = {"Chi"}
print(sorted(lop_a - lop_b))
```

```text title="Output"
['An', 'Bình']
```

:::note cần viết
- Vẽ hình 2 vòng tròn cho giao, hợp, hiệu
:::

---

## **IV. Lỗi hay gặp**

### **1/ Tạo set rỗng bằng `{}`**

```python
print(type({}))
print(type(set()))
```

```text title="Output"
<class 'dict'>
<class 'set'>
```

### **2/ Lấy phần tử bằng index**

```python
s = {1, 2}
print(s[0])
```

```text title="Thông báo lỗi"
Traceback (most recent call last):
  File "bai.py", line 2, in <module>
    print(s[0])
          ~^^^
TypeError: 'set' object is not subscriptable
```

:::note cần viết
- Cách sửa từng lỗi
:::

---

## **V. Bài mẫu**

***Đề: cho một list, in ra các phần tử xuất hiện từ 2 lần trở lên, mỗi phần tử in 1 lần.***

***Ý tưởng và code:***

:::note cần viết
- Dùng 1 set nhớ những phần tử đã gặp
:::

***Test:***

- `[1, 2, 2, 3, 3, 3]` ra `2` và `3`
- `[1, 2, 3]` không in gì

---

## **Bài tự luyện**

***Bài 1: đoán output của đoạn code sau.***

```python
print(len({1, 1.0, True}))
```

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 2: cho 2 list bạn bè trên 2 mạng xã hội, in bạn chung và bạn chỉ có ở mạng thứ nhất.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 3: kiểm tra một chuỗi có đủ 26 chữ cái tiếng Anh không.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 4: bỏ phần tử trùng trong list mà vẫn giữ thứ tự ban đầu.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

---

## **Tham khảo**

- [Python Docs, Sets](https://docs.python.org/3/tutorial/datastructures.html#sets)
- [Python Docs, Set Types](https://docs.python.org/3/library/stdtypes.html#set-types-set-frozenset)
