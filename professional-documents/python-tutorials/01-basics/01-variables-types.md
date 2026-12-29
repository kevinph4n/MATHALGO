---
id: variables-types
slug: /python-tutorials/variables-types
title: "(Lập Trình Python) Biến và Kiểu Dữ Liệu"
sidebar_label: "(Lập Trình Python) Biến và Kiểu Dữ Liệu"
sidebar_position: 3
description: "print, input, số, boolean, ép kiểu và f-string."
draft: true
---
---
:::note nháp
Khung bài. Viết xong chỗ nào thì xóa ô "cần viết" ở chỗ đó. Xong cả bài thì xóa ô này và dòng `draft: true`.
:::

## **I. Vấn đề**

:::note cần viết
- Tính tiền trà sữa cho 3 người. Giá đổi thì phải sửa số ở mấy chỗ?
:::

---

## **II. Biến là cái nhãn**

- `x = 5` là dán nhãn `x` lên số `5`, vế phải luôn được tính trước

```python
x = 5
x = x + 1
print(x)
```

```text title="Output"
6
```

:::note cần viết
- Vẽ hình cái nhãn `x` chuyển từ số 5 sang số 6
- Cách đặt tên biến, `snake_case`, tên nào không được dùng
- Đừng nói biến là cái hộp, tới bài List sẽ phải sửa lại lời
:::

---

## **III. Kiểu dữ liệu**

```python
print(type(5))
print(type(5.0))
print(type("5"))
print(type(True))
```

```text title="Output"
<class 'int'>
<class 'float'>
<class 'str'>
<class 'bool'>
```

:::note cần viết
- Mỗi kiểu 1 câu và 1 ví dụ đời thường
- `None` là gì, chỉ cần 1 câu
:::

---

## **IV. Phép tính**

```python
print(7 / 2)
print(7 // 2)
print(7 % 2)
print(2 ** 10)
```

```text title="Output"
3.5
3
1
1024
```

- Chia `/` luôn ra số thực, kể cả khi chia hết

```python
print(-7 // 2)
```

```text title="Output"
-4
```

:::note cần viết
- Vì sao `-7 // 2` ra `-4` chứ không ra `-3`?
- `%` dùng để làm gì trong đời thật? Ví dụ chẵn lẻ, đổi phút ra giờ
- Thứ tự ưu tiên của phép tính
:::

---

## **V. Nhập, ép kiểu và f-string**

```python
ten = input("Tên: ")
nam = int(input("Năm sinh: "))
print(f"{ten} năm nay {2026 - nam} tuổi")
```

```text title="Output"
Tên: Kevin
Năm sinh: 2008
Kevin năm nay 18 tuổi
```

- `{x:.2f}` là làm tròn 2 chữ số khi in

```python
x = 10 / 3
print(f"{x:.2f}")
```

```text title="Output"
3.33
```

:::note cần viết
- Vì sao `input()` luôn trả về chuỗi?
- `int()`, `float()`, `str()` đổi được gì và không đổi được gì?
:::

---

## **VI. Lỗi hay gặp**

### **1/ Cộng chuỗi với số**

```python
tuoi = "18"
print(tuoi + 1)
```

```text title="Thông báo lỗi"
Traceback (most recent call last):
  File "bai.py", line 2, in <module>
    print(tuoi + 1)
          ~~~~~^~~
TypeError: can only concatenate str (not "int") to str
```

### **2/ Đổi số thực dạng chuỗi sang `int`**

```python
print(int("3.5"))
```

```text title="Thông báo lỗi"
Traceback (most recent call last):
  File "bai.py", line 1, in <module>
    print(int("3.5"))
          ~~~^^^^^^^
ValueError: invalid literal for int() with base 10: '3.5'
```

### **3/ Nhân chuỗi mà tưởng nhân số**

```python
print("3" * 2)
```

```text title="Output"
33
```

### **4/ Số thực không chính xác tuyệt đối**

```python
print(0.1 + 0.2)
print(0.1 + 0.2 == 0.3)
```

```text title="Output"
0.30000000000000004
False
```

:::note cần viết
- Giải thích từng lỗi và cách sửa
- Vì sao `0.1 + 0.2` không bằng `0.3`? Đọc mục Floating-Point ở phần Tham khảo
:::

---

## **VII. Bài mẫu**

***Đề: nhập số phút, in ra dạng `h:mm`.***

***Ý tưởng và code:***

:::note cần viết
- Dùng `//` lấy giờ, `%` lấy phút
- In phút đủ 2 chữ số bằng `{phut:02d}`
:::

***Test:***

- `75` ra `1:15`
- `60` ra `1:00`
- `5` ra `0:05`

---

## **Bài tự luyện**

***Bài 1: đoán output của đoạn code sau.***

```python
print(9 / 3)
print(9 // 2)
print(9 % 2)
```

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 2: chương trình cộng 2 số dưới đây nhập `2` và `3` lại ra `23`. Tìm lỗi và sửa.***

```python
a = input("a = ")
b = input("b = ")
print(a + b)
```

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 3: chia đều tiền ăn cho n người, in số tiền mỗi người trả và số tiền lẻ còn dư.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 4: nhập số giây, in ra số ngày, giờ, phút, giây.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

---

## **Tham khảo**

- [Python Docs, Numbers](https://docs.python.org/3/tutorial/introduction.html#numbers)
- [Python Docs, Formatted string literals](https://docs.python.org/3/tutorial/inputoutput.html#formatted-string-literals)
- [Python Docs, Floating-Point Arithmetic](https://docs.python.org/3/tutorial/floatingpoint.html)
- [Think Python, chương 2, Variables and Statements](https://allendowney.github.io/ThinkPython/chap02.html)
- [CS50P, tuần 0, Functions, Variables](https://cs50.harvard.edu/python/weeks/0/)
