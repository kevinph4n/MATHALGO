---
id: lambda-recursion
slug: /python-tutorials/lambda-recursion
title: "(Lập Trình Python) Lambda và Đệ Quy"
sidebar_label: "(Lập Trình Python) Lambda và Đệ Quy"
sidebar_position: 12
description: "Truyền hàm vào hàm; lambda với sorted; Đệ quy, điểm dừng và cách vẽ lời gọi hàm"
draft: true
---
---
:::note nháp
Khung bài. Viết xong chỗ nào thì xóa ô "cần viết" ở chỗ đó. Xong cả bài thì xóa ô này và dòng `draft: true`.
:::

## **I. Vấn đề**

:::note cần viết
- Danh sách `[("An", 7.5), ("Bình", 9)]`, muốn xếp theo điểm chứ không theo tên
:::

---

## **II. Truyền hàm vào hàm**

```python
def diem(ban):
    return ban[1]

ds = [("An", 7.5), ("Bình", 9), ("Chi", 8)]
print(sorted(ds, key=diem, reverse=True))
```

```text title="Output"
[('Bình', 9), ('Chi', 8), ('An', 7.5)]
```

:::note cần viết
- Vì sao viết `key=diem` chứ không viết `key=diem()`?
:::

---

## **III. `lambda`**

- `lambda ban: ban[1]` là cách viết gọn của hàm `diem` ở trên, không cần đặt tên

```python
ds = [("An", 7.5), ("Bình", 9), ("Chi", 8)]
print(sorted(ds, key=lambda ban: ban[1], reverse=True)[:2])
print(max(ds, key=lambda ban: ban[1]))
```

```text title="Output"
[('Bình', 9), ('Chi', 8)]
('Bình', 9)
```

:::note cần viết
- Khi nào nên viết hàm có tên thay vì `lambda`?
:::

---

## **IV. Đệ quy**

- Hàm tự gọi lại chính nó. Cần đủ 2 thứ: **điểm dừng**, và mỗi lần gọi phải **tiến gần điểm dừng**

```python
def tong(ds):
    if ds == []:
        return 0
    return ds[0] + tong(ds[1:])

print(tong([3, 5, 2]))
```

```text title="Output"
10
```

```text title="Các lời gọi"
tong([3, 5, 2])
= 3 + tong([5, 2])
= 3 + 5 + tong([2])
= 3 + 5 + 2 + tong([])
= 3 + 5 + 2 + 0
= 10
```

:::note cần viết
- Vẽ thành hình đi xuống rồi đi lên
- Mỗi lần gọi, `ds` là cùng một biến hay biến riêng?
:::

---

## **V. Khi nào không nên dùng đệ quy**

```python
so_lan = 0

def fib(n):
    global so_lan
    so_lan = so_lan + 1
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(30))
print("số lần gọi hàm", so_lan)
```

```text title="Output"
832040
số lần gọi hàm 2692537
```

:::note cần viết
- Vì sao phải gọi nhiều vậy? Vẽ cây lời gọi của `fib(5)`, khoanh những nhánh bị tính lại
- Viết `fib` bằng vòng lặp rồi so
:::

---

## **VI. Lỗi hay gặp**

### **1/ Không có điểm dừng**

```python
def dem_nguoc(n):
    print(n)
    dem_nguoc(n - 1)

dem_nguoc(3)
```

```text title="Thông báo lỗi"
RecursionError: maximum recursion depth exceeded
```

- Mặc định Python chỉ cho gọi lồng nhau khoảng 1000 tầng

### **2/ Quên `return` ở bước đệ quy**

```python
def giai_thua(n):
    if n == 0:
        return 1
    n * giai_thua(n - 1)

print(giai_thua(3))
```

```text title="Thông báo lỗi"
Traceback (most recent call last):
  File "bai.py", line 6, in <module>
    print(giai_thua(3))
          ~~~~~~~~~^^^
  File "bai.py", line 4, in giai_thua
    n * giai_thua(n - 1)
        ~~~~~~~~~^^^^^^^
  File "bai.py", line 4, in giai_thua
    n * giai_thua(n - 1)
    ~~^~~~~~~~~~~~~~~~~~
TypeError: unsupported operand type(s) for *: 'int' and 'NoneType'
```

:::note cần viết
- Giải thích và sửa từng lỗi
:::

---

## **VII. Bài mẫu**

***Đề: tính tổng các số trong list lồng nhau nhiều tầng.***

***Ý tưởng và code:***

:::note cần viết
- Dùng `isinstance(x, list)` để biết phần tử là số hay là list
- Thử nghĩ cách làm bằng vòng lặp để thấy đệ quy có ích ở đâu
:::

***Test:***

- `[1, [2, 3], [4, [5]]]` ra `15`
- `[]` ra `0`

---

## **Bài tự luyện**

***Bài 1: vẽ các lời gọi của `f(4)`.***

```python
def f(n):
    if n <= 0:
        return 0
    return n + f(n - 2)
```

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 2: xếp list từ theo chữ cái cuối cùng, dùng `lambda`.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 3: đếm số chữ số của một số nguyên dương bằng đệ quy.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 4: Tháp Hà Nội, in từng bước chuyển với 3 đĩa.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

---

## **Tham khảo**

- [Python Docs, Lambda Expressions](https://docs.python.org/3/tutorial/controlflow.html#lambda-expressions)
- [Python Docs, Sorting Techniques](https://docs.python.org/3/howto/sorting.html)
- [Think Python, chương 5, Conditionals and Recursion](https://allendowney.github.io/ThinkPython/chap05.html)
- [Think Python, chương 6, Return Values](https://allendowney.github.io/ThinkPython/chap06.html)
- [Python Tutor, xem code chạy từng bước](https://pythontutor.com/)
