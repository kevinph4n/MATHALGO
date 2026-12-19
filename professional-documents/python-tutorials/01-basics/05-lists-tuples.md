---
id: lists-tuples
slug: /python-tutorials/lists-tuples
title: List và Tuple
sidebar_label: List và Tuple
sidebar_position: 5
description: Truy cập theo index, cắt (slicing), sắp xếp và lồng tuple; mấy method của list như append, split và copy.
---

## Tuple

- tuple là một **dãy có thứ tự**, viết trong ngoặc tròn `( )`, các phần tử cách nhau bằng dấu phẩy
- chứa được nhiều kiểu dữ liệu khác nhau cùng lúc (string, số nguyên, số thực,...)
- lấy phần tử bằng index: `tuple1[0]` là phần tử đầu, index âm đếm từ cuối lên (`[-1]` là phần tử cuối)
- tuple là **immutable**: tạo xong thì không sửa, thêm hay xóa phần tử được nữa

```python
tuple1 = ('kevin', 10, 1.2)
print(tuple1[0])
print(tuple1[1])
print(tuple1[-3])
```

```text title="Output"
kevin
10
kevin
```

- tuple có 3 phần tử nên `[-3]` cũng chính là phần tử đầu tiên, giống `[0]`

### Nối tuple

- dùng `+` để nối 2 tuple, kết quả là một **tuple mới** (tuple cũ không đổi)

```python
tuple1 = ('kevin', 10, 1.2)
tuple2 = tuple1 + ('ph4n', 144)
print("Output:", tuple2)
# yên tâm, chữ "Output" in ra cho vui thôi
```

```text title="Output"
Output: ('kevin', 10, 1.2, 'ph4n', 144)
```

### Cắt tuple (slicing)

- `tuple[a:b]` lấy các phần tử từ index `a` tới `b - 1`
- tức là index cuối (`b`) **lớn hơn 1** so với vị trí cuối cùng bạn muốn lấy

```python
tuple2 = ('kevin', 'phan', 10, 144, 1.2)
print("Output:", tuple2[0:3])
# lấy index 0, 1, 2 (không lấy index 3)
```

```text title="Output"
Output: ('kevin', 'phan', 10)
```

### sorted()

- `sorted()` sắp xếp tăng dần và luôn trả về một **list mới** (kể cả khi đưa vào là tuple)
- muốn giảm dần thì thêm `reverse=True`: `sorted(tuple1, reverse=True)`

```python
tuple1 = (2, 6, 1, 0, 3, 7, 8, 8, 8)
tuple1_sorted = sorted(tuple1)
print("Output:", tuple1_sorted)
```

```text title="Output"
Output: [0, 1, 2, 3, 6, 7, 8, 8, 8]
```

### Tuple lồng nhau

- tuple có thể chứa tuple khác bên trong
- truy cập sâu vào trong bằng cách nối nhiều cặp `[ ]`: `[2]` lấy tuple con, `[1]` tiếp theo lấy phần tử trong tuple con đó

```python
Tuple1 = (1, 2, (3, 4), ('kevin', 'phan'))
# Tuple1[2] = (3, 4)
# -> Tuple1[2][1] = 4
print(Tuple1[2][1])
```

```text title="Output"
4
```

### min() và max()

- `min()` trả về phần tử nhỏ nhất, `max()` trả về phần tử lớn nhất
- dùng được cho tuple, list, set,... miễn là các phần tử so sánh được với nhau

```python
num = (5, 10, 15, 20, 25, 30)
print("min:", min(num))
print("max:", max(num))
```

```text title="Output"
min: 5
max: 30
```

### sum()

- `sum()` cộng hết các phần tử lại (chỉ dùng cho số)

```python
num = (5, 10, 15, 20, 25, 30)
print("sum:", sum(num))
```

```text title="Output"
sum: 105
```

## List

- list cũng là **dãy có thứ tự**, nhưng viết bằng ngoặc vuông `[ ]`
- khác biệt lớn nhất với tuple: list là **mutable**, tức là sửa, thêm, xóa phần tử thoải mái
- index, slicing, `len()`, `min()`, `max()`, `sum()` dùng y như tuple

```python
List1 = ['kevin', 10, 1.1, (12, 13)]
print(List1)
```

```text title="Output"
['kevin', 10, 1.1, (12, 13)]
```

### del (xóa 1 phần tử khỏi list)

- `del list[i]` xóa phần tử ở index `i`, các phần tử phía sau dồn lên
- `del` là một câu lệnh của Python chứ không phải hàm, nên viết `del List1[1]` (không cần ngoặc tròn)

```python
List1 = ['kevin', 10, 11]
del List1[1]
print(List1)
```

```text title="Output"
['kevin', 11]
```

### Dùng split() để đổi string thành list

- `.split()` không truyền gì thì cắt string theo khoảng trắng
- `.split(",")` thì cắt tại mỗi dấu phẩy (hoặc bất kỳ ký tự nào bạn đưa vào)

```python
A = "kevin phan".split()
print(A)
```

```text title="Output"
['kevin', 'phan']
```

```python
A = "kevin,phan,is,handsome".split(",")
print(A)
```

```text title="Output"
['kevin', 'phan', 'is', 'handsome']
```

### append() để thêm MỘT phần tử vào cuối list

- `.append(x)` thêm `x` vào cuối list, sửa thẳng trên list đó (không tạo list mới)
- dù `x` là một list thì nó cũng chỉ tính là **1 phần tử** (xem bài luyện tập 2 bên dưới)

```python
List1 = [1, 2, 3, 4, 5]
List1.append(6)
print(List1)
```

```text title="Output"
[1, 2, 3, 4, 5, 6]
```

### copy() để sao chép list

- `.copy()` tạo ra một list mới có nội dung giống hệt
- vì sao cần? `List2 = List1` **không** sao chép gì cả, nó chỉ cho 2 cái tên cùng trỏ vào một list, sửa bên này thì bên kia đổi theo. Dùng `.copy()` thì 2 list độc lập với nhau

```python
List1 = [1, 2, 3, 4, 5]
List2 = List1.copy()
print(List2)
```

```text title="Output"
[1, 2, 3, 4, 5]
```

### Luyện tập

- `+` nối 2 list thành 1 list mới

```python
A = [1, 2, 3] + [1, 4, 7]
print(A)
```

```text title="Output"
[1, 2, 3, 1, 4, 7]
```

- `append` một list thì cả list đó thành 1 phần tử, nên `len(A)` là 2 chứ không phải 5

```python
A = [1]
A.append([2, 3, 4, 5])
print(A)
print(len(A))
```

```text title="Output"
[1, [2, 3, 4, 5]]
2
```

- `len()` đếm số phần tử, dùng cho cả tuple

```python
my_profile = ('male', 18, "CS", 'engineering', 'HCMC')
print(len(my_profile))
```

```text title="Output"
5
```
