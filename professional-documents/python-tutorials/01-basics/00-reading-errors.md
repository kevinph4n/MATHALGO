---
id: reading-errors
slug: /python-tutorials/reading-errors
title: "(Lập Trình Python) Chạy Python và Đọc Thông Báo Lỗi"
sidebar_label: "(Lập Trình Python) Chạy Python và Đọc Thông Báo Lỗi"
sidebar_position: 1
description: "Python chạy từng dòng; Ba loại lỗi; Cách đọc thông báo lỗi; Bốn lỗi hay gặp tuần đầu"
draft: true
---

## **Đặt vấn đề**

:::note cần viết
- 2 tới 4 câu. Chép y code trên mạng, bấm chạy, ra một đống chữ đỏ. Đọc từ đâu?
- Nói trước là bài này chỉ dùng `print`, chưa cần biết gì khác
:::
 
- Chưa cài Python thì xem [Python Installation](/professional-documents/developer-toolkit/setup-windows/python)

---

## **II. Python chạy từng dòng**

- Python đọc file từ trên xuống, chạy xong dòng này mới tới dòng kế tiếp

```python
print("dòng 1")
print("dòng 2")
```

```text title="Output"
dòng 1
dòng 2
```

:::note cần viết
- Chạy cả file khác gõ thẳng vào `>>>` chỗ nào?
- Cách chạy file trong VS Code, chụp hình màn hình
:::

---

## **III. Ba loại lỗi**

| Loại lỗi | Khi nào thấy | Các dòng phía trên có chạy không |
| --- | --- | --- |
| Sai cú pháp | Trước khi chạy | Không |
| Lỗi lúc chạy | Chạy tới đúng dòng đó | Có |
| Sai logic | Không báo gì, chỉ ra kết quả sai | Có |

### **1/ Lỗi lúc chạy**

```python
print("a")
print(1 / 0)
print("b")
```

```text title="Thông báo lỗi"
a
Traceback (most recent call last):
  File "bai.py", line 2, in <module>
    print(1 / 0)
          ~~^~~
ZeroDivisionError: division by zero
```

- Chữ `a` vẫn được in, chữ `b` thì không

### **2/ Sai cú pháp**

```python
print("a")
x = 5 +
```

```text title="Thông báo lỗi"
  File "bai.py", line 2
    x = 5 +
           ^
SyntaxError: invalid syntax
```

- Lần này chữ `a` cũng không được in

:::note cần viết
- Vì sao cùng có `print("a")` ở dòng 1 mà một bên in, một bên không?
- Thêm 1 ví dụ sai logic, chạy được mà ra kết quả sai
:::

---

## **IV. Cách đọc thông báo lỗi**

- Đọc **dòng cuối trước**: tên lỗi và lý do
- Rồi nhìn lên tìm `line`: lỗi ở dòng số mấy
- Dấu `^` chỉ chỗ Python nghi ngờ, không phải lúc nào cũng đúng chỗ sai

:::note cần viết
- Chụp 1 thông báo lỗi thật, đánh số 1, 2, 3 theo thứ tự nên đọc
- Khi nào dấu `^` chỉ sai chỗ? Tự tìm 1 ví dụ
:::

---

## **V. Lỗi hay gặp**

### **1/ Gõ sai tên**

```python
pirnt("hi")
```

```text title="Thông báo lỗi"
Traceback (most recent call last):
  File "bai.py", line 1, in <module>
    pirnt("hi")
    ^^^^^
NameError: name 'pirnt' is not defined. Did you mean: 'print'?
```

### **2/ Quên đóng ngoặc**

```python
print("hi"
print("b")
```

```text title="Thông báo lỗi"
  File "bai.py", line 1
    print("hi"
         ^
SyntaxError: '(' was never closed
```

### **3/ Quên thụt lề**

```python
if 5 > 3:
print("a")
```

```text title="Thông báo lỗi"
  File "bai.py", line 2
    print("a")
    ^^^^^
IndentationError: expected an indented block after 'if' statement on line 1
```

### **4/ Đứng sai thư mục**

```text title="Thông báo lỗi"
python: can't open file 'bai1.py': [Errno 2] No such file or directory
```

:::note cần viết
- Mỗi lỗi viết 1 tới 2 câu, vì sao và sửa thế nào
:::

---

## **VI. Bài mẫu**

***Đề: file dưới đây có 3 lỗi. Sửa từng lỗi một, mỗi lần chạy lại và đọc thông báo mới.***

***Ý tưởng và code:***

:::note cần viết
- Đi qua từng lỗi, mỗi lỗi chụp lại thông báo rồi mới sửa
:::

***Test:***

- Chạy ra đủ 3 dòng `xin chao`, `8`, `xong`

```python
print("xin chao"
prnt(5 + 3)
    print("xong")
```

---

## **Bài tự luyện**

***Bài 1: nhìn thông báo lỗi, đoán lỗi nằm ở dòng nào.***

```text
  File "bai.py", line 7, in <module>
    print(tuoi)
          ^^^^
NameError: name 'tuoi' is not defined
```

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 2: nghĩ ra 4 đoạn code hỏng, mỗi đoạn ra một tên lỗi khác nhau.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 3: cố tình gây ra 5 lỗi khác nhau, ghi lại tên lỗi và cách sửa vào một bảng.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 4: viết một đoạn code chạy được nhưng ra kết quả sai.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

---

## **Tham khảo**

- [Python Docs, Using the Python Interpreter](https://docs.python.org/3/tutorial/interpreter.html)
- [Python Docs, Syntax Errors](https://docs.python.org/3/tutorial/errors.html#syntax-errors)
- [Think Python, chương 1, Programming as a way of thinking](https://allendowney.github.io/ThinkPython/chap01.html)
- [Automate the Boring Stuff, chương 1, Python Basics](https://automatetheboringstuff.com/3e/chapter1.html)
