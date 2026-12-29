---
id: exception-handling
slug: /python-tutorials/exception-handling
title: "(Lập Trình Python) Xử Lý Ngoại Lệ (Exception)"
sidebar_label: "(Lập Trình Python) Xử Lý Ngoại Lệ (Exception)"
sidebar_position: 13
description: "Exception là gì; try, except, else, finally; as e; raise"
draft: true
---
---
:::note nháp
Khung bài. Viết xong chỗ nào thì xóa ô "cần viết" ở chỗ đó. Xong cả bài thì xóa ô này và dòng `draft: true`.
:::

## **I. Vấn đề**

:::note cần viết
- Người dùng gõ chữ vào ô nhập số, chương trình chết luôn. Làm sao để nó hỏi lại?
:::

---

## **II. `try` và `except`**

- Exception (ngoại lệ) là lỗi xảy ra **lúc chương trình đang chạy**, ví dụ chia cho 0, mở file không có, đổi `"abc"` sang số,...
- Không xử lý thì chương trình dừng luôn và in lỗi ra; xử lý thì mình tự quyết định làm gì khi có lỗi, chương trình chạy tiếp được

```python
# dùng try - except: thử chia cho 0
try:
    # thử lấy 10 chia 0
    result = 10 / 0
except ZeroDivisionError:
    # bắt lỗi ZeroDivisionError và in ra thông báo
    print("Error: Cannot divide by zero")
# dòng này luôn chạy, dù trước đó có lỗi hay không
print("outside of try and except block")
```

```text title="Output"
Error: Cannot divide by zero
outside of try and except block
```

- Chia cho 0 gây ra `ZeroDivisionError`, nhảy vào `except`; nhờ lỗi đã được xử lý nên chương trình không dừng, dòng `print` cuối vẫn chạy

### **1/ Lấy nội dung lỗi bằng `as e`**

```python
try:
    int("abc")
except ValueError as e:
    print("nhập sai rồi,", e)
```

```text title="Output"
nhập sai rồi, invalid literal for int() with base 10: 'abc'
```

---

## **III. `else` và `finally`**

- `try`: bỏ đoạn code **có thể bị lỗi** vào đây
- `except LoaiLoi`: chỉ chạy khi `try` bị **đúng loại lỗi đó**
- `else`: chỉ chạy khi `try` **không có lỗi nào**
- `finally`: **lúc nào cũng chạy**, có lỗi hay không cũng vậy. Hay dùng để dọn dẹp (đóng file, ngắt kết nối,...)
- Nên ghi rõ loại lỗi (`except OSError`, `except ZeroDivisionError`) thay vì `except:` trống trơn, để không vô tình nuốt luôn mấy lỗi khác

```python
openApplication = None
try:
    openApplication = open('myApplication.txt', 'w')
    openApplication.write('My application for this lesson')

except OSError:
    print('Unable to open the application')

else:
    print('I dont even know at this point')

finally:
    if openApplication:
        openApplication.close()
    print('Application closed')
```

```text title="Output"
I dont even know at this point
Application closed
```

- Mở và ghi file thành công nên **không** có lỗi: `except` bị bỏ qua, `else` chạy, rồi `finally` đóng file

:::note cần viết
- Vẽ sơ đồ đường đi khi có lỗi và khi không có lỗi
- Ví dụ này dùng file, bài File học sau. Có nên đổi ví dụ khác không?
:::

---

## **IV. Tự báo lỗi bằng `raise`**

```python
def rut_tien(so_du, so_tien):
    if so_tien > so_du:
        raise ValueError("không đủ tiền")
    return so_du - so_tien

print(rut_tien(100, 30))
print(rut_tien(100, 500))
```

```text title="Thông báo lỗi"
70
Traceback (most recent call last):
  File "bai.py", line 7, in <module>
    print(rut_tien(100, 500))
          ~~~~~~~~^^^^^^^^^^
  File "bai.py", line 3, in rut_tien
    raise ValueError("không đủ tiền")
ValueError: không đủ tiền
```

:::note cần viết
- Khi nào nên dùng `if`, khi nào nên dùng `try`?
:::

---

## **V. Lỗi hay gặp**

### **1/ `except:` trống nuốt hết mọi lỗi**

```python
try:
    tuoi = 18
    print(tuoii)
except:
    print("bạn nhập sai số")
```

```text title="Output"
bạn nhập sai số
```

### **2/ Bắt sai loại lỗi**

```python
try:
    int("abc")
except ZeroDivisionError:
    print("lỗi")
```

```text title="Thông báo lỗi"
Traceback (most recent call last):
  File "bai.py", line 2, in <module>
    int("abc")
    ~~~^^^^^^^
ValueError: invalid literal for int() with base 10: 'abc'
```

:::note cần viết
- Lỗi 1 thật ra là lỗi gì? Vì sao thông báo làm người ta hiểu nhầm?
- Vì sao chỉ nên để đúng dòng có thể lỗi vào `try`?
:::

---

## **VI. Bài mẫu**

***Đề: viết hàm `nhap_so(loi_nhac)` hỏi lại tới khi người dùng nhập đúng số nguyên.***

***Ý tưởng và code:***

:::note cần viết
- Ghép `while True` với `try`, nhập đúng thì `return`
:::

***Test:***

- Gõ `abc`, rồi `3.5`, rồi `7` thì hỏi 3 lần và trả về `7`

---

## **Bài tự luyện**

***Bài 1: đoán output của đoạn code sau.***

```python
try:
    print("a")
    x = 1 / 0
    print("b")
except ZeroDivisionError:
    print("c")
finally:
    print("d")
```

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 2: thêm xử lý lỗi cho máy tính nhỏ ở bài Điều Kiện, gõ gì cũng không chết.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 3: viết hàm chia 2 số, trả về `None` nếu chia cho 0.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 4: viết hàm `kiem_tra_mat_khau(mk)`, ngắn hơn 8 ký tự hoặc không có số thì `raise ValueError` với nội dung riêng từng trường hợp.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

---

## **Tham khảo**

- [Python Docs, Handling Exceptions](https://docs.python.org/3/tutorial/errors.html#handling-exceptions)
- [Python Docs, Built-in Exceptions](https://docs.python.org/3/library/exceptions.html)
- [CS50P, tuần 3, Exceptions](https://cs50.harvard.edu/python/weeks/3/)
