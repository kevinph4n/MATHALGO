---
id: reading-files-Open
slug: /python-tutorials/reading-files-Open
title: "(Lập Trình Python) Đọc và Ghi File"
sidebar_label: "(Lập Trình Python) Đọc và Ghi File"
sidebar_position: 16
description: "open() và các mode đọc, ghi; Câu lệnh with; .write(), .read(), lặp từng dòng; encoding và đường dẫn"
draft: true
---
---
:::note nháp
Khung bài. Viết xong chỗ nào thì xóa ô "cần viết" ở chỗ đó. Xong cả bài thì xóa ô này và dòng `draft: true`.
:::

## **I. Vấn đề**

:::note cần viết
- Tắt chương trình là mất hết điểm vừa nhập
:::

---

## **II. Mở file**

- `open(ten_file, mode)` mở file và trả về một **file object** để đọc / ghi
- Các mode hay dùng:
  - `'r'`: đọc (mặc định). File không tồn tại thì báo lỗi
  - `'w'`: ghi. File chưa có thì tạo mới, **có rồi thì xóa sạch nội dung cũ** rồi ghi lại từ đầu
  - `'a'`: ghi nối tiếp vào cuối file, giữ nguyên nội dung cũ
- `with open(...) as f:` tự **đóng file** khi ra khỏi khối `with`, kể cả khi có lỗi, nên luôn dùng cách này
- Luôn thêm `encoding="utf-8"`, thiếu nó thì tiếng Việt trên Windows dễ lỗi hoặc ra chữ rác

:::note cần viết
- Vì sao cần đóng file? `with` lo giùm việc gì?
:::

---

## **III. Ghi file**

- `.write()` ghi string vào file, **không tự xuống dòng**, muốn xuống dòng thì tự thêm `\n`

```python
ds = ["An", "Bình", "Chi"]
with open("lop.txt", "w", encoding="utf-8") as f:
    for ten in ds:
        f.write(ten + "\n")

with open("lop.txt", "a", encoding="utf-8") as f:
    f.write("Dũng\n")

with open("lop.txt", encoding="utf-8") as f:
    print(f.read())
```

```text title="Output"
An
Bình
Chi
Dũng
```

---

## **IV. Đọc file**

- `.read()` đọc **toàn bộ** nội dung thành 1 string
- `.readlines()` đọc ra list, mỗi phần tử là 1 dòng
- Lặp thẳng `for dong in f:` đọc từng dòng một, hợp với file lớn

```python
with open("lop.txt", "w", encoding="utf-8") as f:
    f.write("An\nBình\n")

with open("lop.txt", encoding="utf-8") as f:
    for dong in f:
        print(repr(dong), dong.strip())
```

```text title="Output"
'An\n' An
'Bình\n' Bình
```

:::note cần viết
- Vì sao cần `.strip()`?
:::

---

## **V. Đường dẫn**

:::note cần viết
- Chương trình tìm file ở đâu khi chỉ ghi `lop.txt`?
- Vì sao file nằm ngay đó mà vẫn báo không thấy? In `os.getcwd()` ra xem
- Đường dẫn trên Windows có dấu `\`, viết sao cho không dính ký tự đặc biệt?
:::

---

## **VI. Lỗi hay gặp**

### **1/ File không tồn tại**

```python
with open("khong_co.txt", encoding="utf-8") as f:
    print(f.read())
```

```text title="Thông báo lỗi"
Traceback (most recent call last):
  File "bai.py", line 1, in <module>
    with open("khong_co.txt", encoding="utf-8") as f:
         ~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
FileNotFoundError: [Errno 2] No such file or directory: 'khong_co.txt'
```

### **2/ Mở bằng `"w"` là mất nội dung cũ**

```python
with open("a.txt", "w") as f:
    f.write("quan trọng")

with open("a.txt", "w") as f:
    pass

with open("a.txt") as f:
    print(repr(f.read()))
```

```text title="Output"
''
```

:::note cần viết
- Cách sửa từng lỗi, dùng lại `try` ở bài Exception
:::

---

## **VII. Bài mẫu**

***Đề: sổ ghi chú. Mỗi lần chạy, hỏi một câu rồi thêm vào cuối file kèm ngày, sau đó in toàn bộ sổ.***

***Ý tưởng và code:***

:::note cần viết
- Chọn mode nào để không mất ghi chú cũ?
:::

***Test:***

- Chạy 3 lần thì file có 3 dòng
- Lần đầu chưa có file vẫn chạy được

---

## **Bài tự luyện**

***Bài 1: sau khi chạy đoạn code sau, file có mấy dòng?***

```python
with open("a.txt", "w") as f:
    f.write("1")
    f.write("2\n")
    f.write("3")
```

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 2: đếm số dòng, số từ và số ký tự của một file.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 3: đọc file có mỗi dòng một số, in tổng. Dòng nào không phải số thì bỏ qua và báo số thứ tự dòng.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 4: tìm một từ trong file, in ra các dòng chứa nó kèm số dòng.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

---

## **Tham khảo**

- [Python Docs, Reading and Writing Files](https://docs.python.org/3/tutorial/inputoutput.html#reading-and-writing-files)
- [Automate the Boring Stuff, chương 10, Reading and Writing Files](https://automatetheboringstuff.com/3e/chapter10.html)
- [CS50P, tuần 6, File I/O](https://cs50.harvard.edu/python/weeks/6/)
