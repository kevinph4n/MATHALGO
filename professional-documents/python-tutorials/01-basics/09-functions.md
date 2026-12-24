---
id: functions
slug: /python-tutorials/functions
title: "(Lập Trình Python) Hàm (Function)"
sidebar_label: "(Lập Trình Python) Hàm (Function)"
sidebar_position: 9
description: "Hàm có sẵn: len(), sum(), sorted() và .sort(); Tự viết hàm; Nhiều tham số và *args; Phạm vi biến (scope)"
---
---
## **I. Hàm**

- Hàm (function) đơn giản là một đoạn code đóng gói lại để **xài lại nhiều lần** (tự viết hoặc dùng hàm người khác viết)
- Python có sẵn rất nhiều hàm (built-in function) như `print()`, `len()`, `sum()`,...
- Luồng chạy: **đưa input vào** (tham số) -> hàm xử lý -> **trả kết quả ra** bằng `return`
- Kết quả `return` của hàm này có thể làm input cho hàm khác, như `f2(f1(1))` bên dưới

```python
# ví dụ: f1 -> f2 -> f2 -> f1
def f1(input):
    """ cộng 1 vào input """
    output = input + 1
    return output
# khi gọi hàm f1, ta đưa 1 giá trị input vào
# giá trị đó chạy qua các dòng code bên trong hàm
# hàm trả về 'output', là một giá trị có thể dùng tiếp

def f2(input):
    """ cộng 2 vào input """
    output = input + 2
    return output
# gọi tiếp hàm f2 thì giá trị lại chạy qua một đoạn code khác
# rồi trả về một giá trị mới
# cứ vậy, giá trị được chuyền qua từng hàm bạn gọi

# -> mấy hàm này lưu lại xài nhiều lần được, hoặc xài hàm người khác viết

print(f1(1))
print(f2(f1(1)))
```

```text title="Output"
2
4
```

- `f1(1)` = 2, rồi `f2(2)` = 4: Python chạy hàm **bên trong trước**, lấy kết quả đưa cho hàm bên ngoài

---

## **II. Hàm có sẵn của Python**

### **1/ `len()`**

- `len()` trả về **số phần tử** của list, tuple, string, dict,...

```python
print(len(['A', 'B', 1]))
```

```text title="Output"
3
```

- Ví dụ này hơi lừa: `sum([1, 1, 1])` = 3, nên list bên ngoài là `[3]`, chỉ có 1 phần tử

```python
print(len([sum([1, 1, 1])]))
```

```text title="Output"
1
```

```python
marks = [8.5, 8.0, 9.0, 5.5, 6.5]
marks_len = len(marks)
print(marks_len)
```

```text title="Output"
5
```

### **2/ `sum()`**

- `sum()` cộng hết các số trong list / tuple
- Trong list có số thực (`float`) thì kết quả cũng là số thực

```python
marks = [8.5, 8.0, 9.0, 5.5, 6.5]
sum_marks = sum(marks)
print(sum_marks)
```

```text title="Output"
37.5
```

### **3/ `sorted()` vs `.sort()`**

- `sorted(list)` là **hàm**: trả về **một list mới** đã sắp xếp, list gốc giữ nguyên
- `list.sort()` là **method**: sắp xếp **thẳng trên list gốc**, không tạo list mới (và trả về `None`, nên đừng viết `A = A.sort()`)
- Cả 2 mặc định sắp tăng dần, thêm `reverse=True` để sắp giảm dần

```python
A = [2, 4, 6, 7]
A.sort()
print(A)
```

```text title="Output"
[2, 4, 6, 7]
```

```python
marks = [8.5, 8.0, 9.0, 5.5, 6.5]
sorted_marks = sorted(marks)
print(sorted_marks)
# ở đây sorted_marks là một list mới
```

```text title="Output"
[5.5, 6.5, 8.0, 8.5, 9.0]
```

```python
marks = [8.5, 8.0, 9.0, 5.5, 6.5]
marks.sort()
print(marks)
# ở đây list marks bị sửa luôn, không có list mới nào được tạo
```

```text title="Output"
[5.5, 6.5, 8.0, 8.5, 9.0]
```

---

## **III. Tự viết hàm**

- Cú pháp: `def ten_ham(tham_so):`, thân hàm thụt lề vào trong
- `return gia_tri` trả kết quả về cho chỗ gọi hàm, và hàm **dừng ngay** tại dòng `return`
- Dòng chuỗi trong 3 dấu nháy ngay dưới `def` gọi là **docstring**, dùng để mô tả hàm làm gì (không bắt buộc nhưng nên có)

```python
def add1(x):
    ''' cộng 1 vào x '''
    y = x + 1
    return y

print(add1(2))
```

```text title="Output"
3
```

### **1/ Nhiều tham số**

- Hàm nhận được nhiều tham số, cách nhau bằng dấu phẩy
- Python không bắt khai báo kiểu, nên `*` chạy được với cả số lẫn string: số `*` string = lặp lại string đó

```python
def mult(x, y):
    z = x * y
    return z
# -> z = x * y (nếu x = 2, y = 'kevin' -> z = 'kevinkevin')

print(mult(2, 3))
print(mult(2, 'kevin'))
```

```text title="Output"
6
kevinkevin
```

- Hàm **không có `return`** thì tự động trả về `None`
- Ví dụ dưới: hàm in `Kevin Phan` lúc được gọi, rồi `print()` bên ngoài in tiếp giá trị trả về, tức là `None`

```python
def kevinph4n():
    print('Kevin Phan')

print(kevinph4n())
```

```text title="Output"
Kevin Phan
None
```

### **2/ Hàm làm nhiều việc**

- Một hàm vừa `print` vừa `return` được
- `print` chỉ hiện chữ lên màn hình, còn `return` mới là giá trị đưa ra ngoài để dùng tiếp
- `print` với nhiều giá trị thì tự chèn 1 dấu cách giữa chúng, nên `'plus 1 is '` (có sẵn dấu cách cuối) + dấu cách tự chèn thành ra 2 dấu cách trước số 3

```python
def add1(x):
    y = x + 1
    print(x, 'plus 1 is ', y)
    return y

print(add1(2))
```

```text title="Output"
2 plus 1 is  3
3
```

### **3/ Vòng lặp trong hàm**

- Trong hàm dùng vòng lặp, if/else,... thoải mái như code bình thường

```python
def print_function(X):
    for x in X:
        print(x + '1')

print_function(['a', 'b', 'c'])
```

```text title="Output"
a1
b1
c1
```

```python
def printMarks(marks):
    for i, s in enumerate(marks):
        print('Marks', i, "The mark is ", s)

marks = [8.5, 8.0, 9.0, 5.5, 6.5]
printMarks(marks)
```

```text title="Output"
Marks 0 The mark is  8.5
Marks 1 The mark is  8.0
Marks 2 The mark is  9.0
Marks 3 The mark is  5.5
Marks 4 The mark is  6.5
```

### **4/ Gom nhiều tham số (`*args`)**

- Thêm `*` trước tên tham số (`*marks`) thì hàm nhận **bao nhiêu giá trị cũng được**
- Bên trong hàm, `marks` là một **tuple** chứa hết các giá trị được truyền vào

```python
def Marks(*marks):
    for mark in marks:
        print(mark)

Marks(8.5, 8.0, 5.5)
```

```text title="Output"
8.5
8.0
5.5
```

### **5/ Phạm vi biến (scope)**

- Biến tạo **bên trong** hàm là biến cục bộ (local): chỉ sống trong hàm, ra ngoài là mất
- Biến tạo **bên ngoài** mọi hàm là biến toàn cục (global): hàm nào cũng **đọc** được
- Gán lại tên đó bên trong hàm (như `x = x + "A"`) chỉ đổi biến local trong hàm, biến global bên ngoài không bị ảnh hưởng

```python
def A(x):
    x = x + "A"
    print(x)
    return x

x = 'B'
z = A(x)  # biến tạo ở ngoài mọi hàm (như x = 'B') gọi là biến global
```

```text title="Output"
BA
```

- Sau khi chạy xong, `x` bên ngoài vẫn là `'B'`, chỉ `z` mới là `'BA'`

```python
def Apocalypse(x):
    print(Likes)
    return Likes + x

Likes = 100
Z = Apocalypse(1)
print(Likes)
```

```text title="Output"
100
100
```

- Hàm đọc được biến global `Likes`; `Z` là `101` nhưng `Likes` vẫn là `100` vì hàm chỉ đọc chứ không gán lại `Likes`
