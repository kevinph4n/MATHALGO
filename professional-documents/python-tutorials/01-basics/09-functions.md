---
id: functions
slug: /python-tutorials/functions
title: "(Lập Trình Python) Hàm (Function)"
sidebar_label: "(Lập Trình Python) Hàm (Function)"
sidebar_position: 11
description: "Tự viết hàm; print khác return; Tham số mặc định và *args; Phạm vi biến (scope)"
draft: true
---
---
:::note nháp
Khung bài. Viết xong chỗ nào thì xóa ô "cần viết" ở chỗ đó. Xong cả bài thì xóa ô này và dòng `draft: true`.
:::

## **I. Vấn đề**

:::note cần viết
- Đoạn code tính điểm bị copy ra 3 chỗ, sửa công thức thì quên 1 chỗ
:::

---

## **II. Hàm là gì**

- Hàm (function) đơn giản là một đoạn code đóng gói lại để **xài lại nhiều lần** (tự viết hoặc dùng hàm người khác viết)
- Luồng chạy: **đưa input vào** (tham số) -> hàm xử lý -> **trả kết quả ra** bằng `return`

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

### **1/ Kết quả hàm này làm input cho hàm khác**

```python
def f1(x):
    return x + 1

def f2(x):
    return x + 2

print(f2(f1(1)))
```

```text title="Output"
4
```

- Python chạy hàm **bên trong trước**, lấy kết quả đưa cho hàm bên ngoài

---

## **III. `print` khác `return`**

```python
def in_ra(x):
    print(x * 2)

def tra_ve(x):
    return x * 2

a = in_ra(5)
b = tra_ve(5)
print("a =", a)
print("b =", b)
```

```text title="Output"
10
a = None
b = 10
```

- `print` chỉ hiện chữ lên màn hình, còn `return` mới là giá trị đưa ra ngoài để dùng tiếp
- Hàm không có `return` thì trả về `None`

:::note cần viết
- Đây là chỗ người mới kẹt nhiều nhất, viết kỹ. Nên có 1 ví dụ đời thường
- Hàm dừng ngay tại `return`, cho ví dụ có code phía sau không chạy
:::

---

## **IV. Tham số**

### **1/ Giá trị mặc định và gọi theo tên**

```python
def lam_tron(x, so_chu_so=2):
    return round(x, so_chu_so)

print(lam_tron(3.14159))
print(lam_tron(3.14159, so_chu_so=4))
```

```text title="Output"
3.14
3.1416
```

### **2/ Gom nhiều tham số bằng `*args`**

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

---

## **V. Phạm vi biến (scope)**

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

---

## **VI. Truyền list vào hàm**

```python
def them(ds):
    ds.append(99)

def tang(n):
    n = n + 1

a = [1]
b = 1
them(a)
tang(b)
print(a, b)
```

```text title="Output"
[1, 99] 1
```

:::note cần viết
- Vì sao `a` đổi mà `b` không đổi? Nhắc lại hình cái nhãn ở bài List
:::

---

## **VII. Lỗi hay gặp**

### **1/ Quên `return`**

```python
def cong(a, b):
    tong = a + b

print(cong(2, 3) * 10)
```

```text title="Thông báo lỗi"
Traceback (most recent call last):
  File "bai.py", line 4, in <module>
    print(cong(2, 3) * 10)
          ~~~~~~~~~~~^~~~
TypeError: unsupported operand type(s) for *: 'NoneType' and 'int'
```

### **2/ Gán lại biến global trong hàm**

```python
dem = 0

def tang():
    dem = dem + 1

tang()
```

```text title="Thông báo lỗi"
Traceback (most recent call last):
  File "bai.py", line 6, in <module>
    tang()
    ~~~~^^
  File "bai.py", line 4, in tang
    dem = dem + 1
          ^^^
UnboundLocalError: cannot access local variable 'dem' where it is not associated with a value
```

### **3/ Đặt tên trùng hàm có sẵn**

```python
sum = 0
print(sum([1, 2]))
```

```text title="Thông báo lỗi"
Traceback (most recent call last):
  File "bai.py", line 2, in <module>
    print(sum([1, 2]))
          ~~~^^^^^^^^
TypeError: 'int' object is not callable
```

### **4/ Nâng cao: giá trị mặc định là list**

```python
def them(x, ds=[]):
    ds.append(x)
    return ds

print(them(1))
print(them(2))
```

```text title="Output"
[1]
[1, 2]
```

:::note cần viết
- Giải thích và sửa từng lỗi
- Lỗi 4 sửa bằng `ds=None`
:::

---

## **VIII. Bài mẫu**

***Đề: viết lại trò đoán số ở bài Vòng Lặp bằng 3 hàm: đọc số đoán, so sánh, chạy cả trò chơi.***

***Ý tưởng và code:***

:::note cần viết
- Hàm nào nên `return`, hàm nào nên `print`?
:::

***Test:***

- Chơi y như cũ
- `so_sanh(50, 42)` trả về `"nhỏ hơn"` chứ không in ra

---

## **Bài tự luyện**

***Bài 1: đoán output của đoạn code sau.***

```python
def f(x):
    return x + 1
    print("xong")

print(f(f(1)))
```

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 2: hàm dưới đây luôn trả về kết quả của phần tử đầu tiên. Tìm lỗi và sửa.***

```python
def co_so_am(ds):
    for x in ds:
        if x < 0:
            return True
        else:
            return False
```

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 3: viết hàm `tinh_bmi(can_nang, chieu_cao)` và hàm `xep_loai(bmi)`, gọi hàm này với kết quả của hàm kia.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 4: viết hàm `thong_ke(*so)` trả về cùng lúc nhỏ nhất, lớn nhất và trung bình.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

---

## **Tham khảo**

- [Python Docs, Defining Functions](https://docs.python.org/3/tutorial/controlflow.html#defining-functions)
- [Python Docs, FAQ, giá trị mặc định dùng chung](https://docs.python.org/3/faq/programming.html#why-are-default-values-shared-between-objects)
- [Python Docs, FAQ, UnboundLocalError](https://docs.python.org/3/faq/programming.html#why-am-i-getting-an-unboundlocalerror-when-the-variable-has-a-value)
- [Think Python, chương 3, Functions](https://allendowney.github.io/ThinkPython/chap03.html)
- [Think Python, chương 6, Return Values](https://allendowney.github.io/ThinkPython/chap06.html)
- [Automate the Boring Stuff, chương 4, Functions](https://automatetheboringstuff.com/3e/chapter4.html)
