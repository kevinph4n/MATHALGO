---
id: loops
slug: /python-tutorials/loops
title: "(Lập Trình Python) Vòng Lặp"
sidebar_label: "(Lập Trình Python) Vòng Lặp"
sidebar_position: 6
description: "range(); Vòng lặp for; Vòng lặp while; break và continue; Vòng lặp lồng nhau"
draft: true
---
---
:::note nháp
Khung bài. Viết xong chỗ nào thì xóa ô "cần viết" ở chỗ đó. Xong cả bài thì xóa ô này và dòng `draft: true`.
:::

## **I. Vấn đề**

:::note cần viết
- In bảng cửu chương 7 mà không gõ 10 dòng `print`
:::

---

## **II. `range()`**

- `range(N)` tạo dãy số từ `0` tới `N - 1` (không lấy `N`)
- `range(a, b)` chạy từ `a` tới `b - 1`, `range(a, b, step)` thì nhảy mỗi lần `step` đơn vị
- In `range` ra trực tiếp chỉ thấy `range(0, 5)`, muốn xem các số bên trong thì đổi sang list bằng `list()`

```python
print(range(5))
print(list(range(5)))
# 0, 1, 2, 3, 4 (dừng ở 4, không lấy số 5)
```

```text title="Output"
range(0, 5)
[0, 1, 2, 3, 4]
```

:::note cần viết
- Vì sao `range(5)` không có số 5?
- `list()` ở đây chỉ để nhìn thấy các số, List học ở bài sau
:::

---

## **III. Vòng lặp `for`**

- Vòng lặp = làm đi làm lại một việc
- `for x in day:` lần lượt lấy từng phần tử của dãy gán vào `x`, rồi chạy khối code bên trong 1 lần cho mỗi phần tử

```python
for i in range(3):
    print(i)
```

```text title="Output"
0
1
2
```

```python
for chu in "Phan":
    print(chu)
```

```text title="Output"
P
h
a
n
```

### **1/ Cộng dồn**

```python
tong = 0
for i in range(1, 4):
    tong = tong + i
print(tong)
```

```text title="Output"
6
```

| Vòng | i | tong trước | tong sau |
| --- | --- | --- | --- |
| 1 | 1 | 0 | 1 |
| 2 | 2 | 1 | 3 |
| 3 | 3 | 3 | 6 |

### **2/ `enumerate()`**

- Cần cả **vị trí** lẫn **giá trị** thì dùng `enumerate()`, index đếm từ 0

```python
for i, chu in enumerate("ABC"):
    print(i, chu)
```

```text title="Output"
0 A
1 B
2 C
```

---

## **IV. Vòng lặp `while`**

- `while dieu_kien:` chạy lặp lại **chừng nào** điều kiện còn `True`, điều kiện thành `False` thì dừng
- Dùng khi không biết trước phải lặp bao nhiêu lần
- Nhớ cập nhật biến bên trong vòng lặp (như `x = x - 1`), không thì điều kiện không bao giờ sai và vòng lặp chạy mãi (vòng lặp vô hạn)

```python
x = 5
while x != 2:
    print(x)
    x = x - 1
```

```text title="Output"
5
4
3
```

- Tới khi `x` bằng 2 thì điều kiện `x != 2` sai, vòng lặp dừng nên số 2 không được in

:::note cần viết
- Khi nào dùng `for`, khi nào dùng `while`? Mỗi loại 1 ví dụ đời thường
:::

---

## **V. `break` và `continue`**

- `break` thoát hẳn vòng lặp, `continue` bỏ qua phần còn lại của vòng này rồi sang vòng kế tiếp

```python
for i in range(1, 6):
    if i == 4:
        break
    print(i)
```

```text title="Output"
1
2
3
```

```python
for i in range(1, 6):
    if i == 3:
        continue
    print(i)
```

```text title="Output"
1
2
4
5
```

:::note cần viết
- Khi nào dùng `while True` kèm `break`?
:::

---

## **VI. Vòng lặp lồng nhau**

```python
for i in range(1, 4):
    for j in range(1, 4):
        print(i * j, end=" ")
    print()
```

```text title="Output"
1 2 3 
2 4 6 
3 6 9 
```

:::note cần viết
- Khối bên trong chạy tổng cộng mấy lần? Lập bảng `i`, `j`
- `end=" "` làm gì?
:::

---

## **VII. Lỗi hay gặp**

### **1/ Quên cập nhật biến trong `while`**

```python
x = 5
while x > 0:
    print(x)
```

- In số 5 hoài không dừng. Bấm **Ctrl + C** để dừng chương trình

### **2/ Đặt lại biến tổng trong vòng lặp**

```python
for i in range(1, 4):
    tong = 0
    tong = tong + i
print(tong)
```

```text title="Output"
3
```

:::note cần viết
- Vì sao ra 3 chứ không ra 6? Sửa lại
:::

---

## **VIII. Bài mẫu**

***Đề: trò đoán số. Số bí mật gán sẵn trong code, người chơi đoán tới khi trúng, mỗi lần máy trả lời lớn hơn hay nhỏ hơn.***

***Ý tưởng và code:***

:::note cần viết
- Không biết trước số lần lặp nên dùng `while`
- Số ngẫu nhiên để tới bài Module
:::

***Test:***

- Số bí mật là `42`, đoán `50` in `nhỏ hơn`
- đoán `30` in `lớn hơn`
- đoán `42` in số lần đã đoán rồi dừng

---

## **Bài tự luyện**

***Bài 1: đoán output của đoạn code sau.***

```python
for i in range(2, 10, 3):
    print(i)
```

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 2: đoạn code tính 5! dưới đây luôn ra 0. Tìm lỗi và sửa.***

```python
kq = 1
for i in range(5):
    kq = kq * i
print(kq)
```

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 3: in tam giác sao có n dòng, dòng thứ i có i dấu `*`.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 4: nhập số nguyên dương n, kiểm tra n có phải số nguyên tố không. Dừng sớm khi đã biết chắc.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

---

## **Tham khảo**

- [Python Docs, for, range, break](https://docs.python.org/3/tutorial/controlflow.html#for-statements)
- [Think Python, chương 7, Iteration and Search](https://allendowney.github.io/ThinkPython/chap07.html)
- [Automate the Boring Stuff, chương 3, Loops](https://automatetheboringstuff.com/3e/chapter3.html)
- [CS50P, tuần 2, Loops](https://cs50.harvard.edu/python/weeks/2/)
- [Python Tutor, xem code chạy từng bước](https://pythontutor.com/)
