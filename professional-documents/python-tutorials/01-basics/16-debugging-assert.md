---
id: debugging-assert
slug: /python-tutorials/debugging-assert
title: "(Lập Trình Python) Debug và Tự Kiểm Tra bằng assert"
sidebar_label: "(Lập Trình Python) Debug và Tự Kiểm Tra bằng assert"
sidebar_position: 14
description: "Quy trình tìm lỗi 5 bước; print đúng chỗ; Debugger của VS Code; assert"
draft: true
---
---
:::note nháp
Khung bài. Viết xong chỗ nào thì xóa ô "cần viết" ở chỗ đó. Xong cả bài thì xóa ô này và dòng `draft: true`.
:::

## **I. Vấn đề**

:::note cần viết
- Chương trình chạy ngon, không báo lỗi, mà điểm trung bình ra sai
:::

---

## **II. Quy trình 5 bước**

1. Làm cho lỗi xảy ra lại được
2. Thu nhỏ input tới mức vẫn còn lỗi
3. Đoán lỗi ở đâu
4. Kiểm tra điều vừa đoán
5. Sửa một chỗ rồi chạy lại

:::note cần viết
- Đi hết bài này chỉ với 1 con bug, từ lúc phát hiện tới lúc sửa xong
- Vì sao chỉ sửa một chỗ mỗi lần?
:::

---

## **III. `print` đúng chỗ**

```python
def trung_binh(ds):
    tong = 0
    for x in ds:
        tong = x
        print(f"{x=} {tong=}")
    return tong / len(ds)

print(trung_binh([8, 10]))
```

```text title="Output"
x=8 tong=8
x=10 tong=10
5.0
```

- `f"{x=}"` in ra cả tên lẫn giá trị của biến
- Nhìn dòng 2 là thấy `tong` không cộng dồn

:::note cần viết
- Đặt `print` ở giữa chương trình trước, để biết sai ở nửa trên hay nửa dưới
:::

---

## **IV. Debugger của VS Code**

:::note cần viết
- Chụp hình 4 bước: đặt breakpoint, bấm F5, chạy từng dòng, xem ô Variables
- Khi nào dùng debugger, khi nào `print` là đủ?
:::

---

## **V. `assert`**

- `assert dieu_kien` không làm gì nếu điều kiện đúng, báo lỗi nếu sai
- Viết test ra một lần, sửa code xong chạy lại là biết có làm hỏng gì không

```python
def trung_binh(ds):
    return sum(ds) / len(ds)

assert trung_binh([8, 10]) == 9
assert trung_binh([5]) == 5
print("2 test đầu đã qua")
assert trung_binh([]) == 0
```

```text title="Thông báo lỗi"
2 test đầu đã qua
Traceback (most recent call last):
  File "bai.py", line 7, in <module>
    assert trung_binh([]) == 0
           ~~~~~~~~~~^^^^
  File "bai.py", line 2, in trung_binh
    return sum(ds) / len(ds)
           ~~~~~~~~^~~~~~~~~
ZeroDivisionError: division by zero
```

- Test thứ ba lộ ra một trường hợp chưa nghĩ tới

:::note cần viết
- 3 nhóm test nên có: trường hợp thường, trường hợp biên, trường hợp rỗng
- `assert` khác `if ... raise` chỗ nào? Tìm hiểu `python -O`
:::

---

## **VI. Lỗi hay gặp**

### **1/ So sánh số ở dạng chuỗi**

```python
print("10" < "9")
print(sorted(["10", "9", "2"]))
```

```text title="Output"
True
['10', '2', '9']
```

### **2/ Test sai chứ code không sai**

```python
def trung_binh(ds):
    return sum(ds) / len(ds)

assert trung_binh([8, 10]) == 10, "sai trung bình"
```

```text title="Thông báo lỗi"
Traceback (most recent call last):
  File "bai.py", line 4, in <module>
    assert trung_binh([8, 10]) == 10, "sai trung bình"
           ^^^^^^^^^^^^^^^^^^^^^^^^^
AssertionError: sai trung bình
```

:::note cần viết
- Giải thích từng lỗi
- Khi test hỏng, nên nghi code trước hay nghi test trước?
:::

---

## **VII. Bài mẫu**

***Đề: hàm xếp loại dưới đây có 2 bug. Viết `assert` ở các mốc 5, 6.5 và 8 để tìm ra, rồi sửa.***

***Ý tưởng và code:***

:::note cần viết
- Vì sao phải test đúng ngay mốc?
:::

***Test:***

- `xep_loai(8)` ra `Giỏi`
- `xep_loai(6.5)` ra `Khá`
- `xep_loai(5)` ra `Trung bình`
- `xep_loai(4.9)` ra `Yếu`

```python
def xep_loai(diem):
    if diem > 8:
        return "Giỏi"
    elif diem >= 6.5:
        return "Khá"
    elif diem > 5:
        return "Trung bình"
    else:
        return "Yếu"
```

---

## **Bài tự luyện**

***Bài 1: không chạy code, đoán `assert` nào hỏng.***

```python
def f(s):
    return s[0] == s[-1]

assert f("abca")
assert f("a")
assert f("ab")
```

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 2: hàm dưới đây tính tổng từ 1 tới n nhưng lệch một đơn vị. Tìm và sửa.***

```python
def tong_toi(n):
    kq = 0
    for i in range(1, n):
        kq = kq + i
    return kq
```

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 3: viết 5 `assert` cho hàm kiểm tra năm nhuận, viết test trước rồi mới viết hàm.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 4: đổi hàm với một bạn, tìm input làm hỏng code của nhau.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

---

## **Tham khảo**

- [Automate the Boring Stuff, chương 5, Debugging](https://automatetheboringstuff.com/3e/chapter5.html)
- [CS50P, tuần 5, Unit Tests](https://cs50.harvard.edu/python/weeks/5/)
- [Think Python, chương 7, Iteration and Search](https://allendowney.github.io/ThinkPython/chap07.html)
- [Python Docs, The assert statement](https://docs.python.org/3/reference/simple_stmts.html#the-assert-statement)
- [VS Code, Python debugging](https://code.visualstudio.com/docs/python/debugging)
