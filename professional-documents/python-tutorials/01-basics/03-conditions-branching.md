---
id: conditions-branching
slug: /python-tutorials/conditions-branching
title: "(Lập Trình Python) Điều Kiện và Rẽ Nhánh"
sidebar_label: "(Lập Trình Python) Điều Kiện và Rẽ Nhánh"
sidebar_position: 5
description: "Toán tử so sánh; Rẽ nhánh if, elif, else; Toán tử logic and, or, not; Truthy và falsy"
draft: true
---
---
:::note nháp
Khung bài. Viết xong chỗ nào thì xóa ô "cần viết" ở chỗ đó. Xong cả bài thì xóa ô này và dòng `draft: true`.
:::

## **I. Vấn đề**

:::note cần viết
- Xếp loại học lực theo điểm. Chỉ có `print` thì làm sao?
:::

---

## **II. So sánh**

- Toán tử so sánh luôn trả về `True` hoặc `False` (kiểu `bool`)
- Có 6 cái: `==` (bằng), `!=` (khác), `>` (lớn hơn), `<` (nhỏ hơn), `>=` (lớn hơn hoặc bằng), `<=` (nhỏ hơn hoặc bằng)
- Đừng nhầm `=` (gán giá trị cho biến) với `==` (so sánh xem có bằng không)

```python
i = 1
print(i >= 7)  # lớn hơn hoặc bằng
```

```text title="Output"
False
```

```python
i = 12
print(i != 10)
# != nghĩa là "khác"
# -> 12 đúng là khác 10 nên ra True
```

```text title="Output"
True
```

- String cũng so sánh được y vậy
- `==` giữa 2 string là so từng ký tự, có phân biệt hoa/thường (`"Kevin" == "kevin"` là `False`)

```python
print("kevin" == "ph4n")  # cái này False
print("kevin" != "ph4n")  # cái này True
```

```text title="Output"
False
True
```

---

## **III. Rẽ nhánh**

- Rẽ nhánh = cho chương trình chạy đoạn code khác nhau tùy điều kiện đúng hay sai
- Python dùng **thụt lề** (thường là 4 dấu cách) để biết dòng nào nằm trong `if`. Dòng nào không thụt lề là đã ra khỏi `if`

### **1/ `if`**

- `if dieu_kien:` chỉ chạy khối code bên trong khi điều kiện là `True`
- Điều kiện `False` thì bỏ qua khối đó, chạy tiếp mấy dòng phía sau

```python
age = 18
if age > 21:
    print("you may drink alcohol")

print("keep it going")

# -> điều kiện False nên bỏ qua print bên trong, chạy tiếp dòng sau
```

```text title="Output"
keep it going
```

### **2/ `else`**

- `else:` chạy khi điều kiện của `if` là `False`
- `if` và `else` luôn chỉ có **đúng 1** nhánh được chạy, không bao giờ cả 2
- Code nằm ngoài `if/else` (không thụt lề) thì nhánh nào chạy xong cũng chạy tới nó

```python
age = 18
if age > 21:
    print("you may drink alcohol")
else:
    print("get out")

print("keep it going")

# máy kiểm tra "age > 21" đúng hay sai -> sai nên chạy nhánh else
# dù if đúng hay sai thì "keep it going" vẫn được in ra
```

```text title="Output"
get out
keep it going
```

```python
age = 22
if age > 21:
    print("you may drink alcohol")
else:
    print("get out")

print("keep it going")
```

```text title="Output"
you may drink alcohol
keep it going
```

### **3/ `elif` (viết tắt của else if)**

- Dùng khi có nhiều hơn 2 trường hợp
- Python kiểm tra từ trên xuống: gặp điều kiện đúng **đầu tiên** thì chạy nhánh đó rồi bỏ qua hết phần còn lại
- `else` ở cuối (không bắt buộc) bắt mọi trường hợp không khớp nhánh nào

```python
age = 21
if age > 21:
    print("you may drink alcohol")
elif age == 21:
    print("you may drink it...only this time okay?")
else:
    print("get out")

print("keep it going")
```

```text title="Output"
you may drink it...only this time okay?
keep it going
```

:::note cần viết
- Khi nào dùng `if / elif`, khi nào dùng nhiều `if` rời? Cho 1 ví dụ mà dùng sai là ra kết quả khác
- Vẽ sơ đồ rẽ nhánh cho ví dụ `elif`
:::

---

## **IV. Toán tử logic**

- Dùng để ghép nhiều điều kiện thành 1
- Có 3 cái: `or` (hoặc), `and` (và), `not` (đảo ngược: `not True` là `False`)

### **1/ `or`**

- `A or B` là `True` khi **ít nhất 1** trong 2 vế đúng, chỉ `False` khi cả 2 đều sai

| A | B | A or B |
| --- | --- | --- |
| False | False | False |
| False | True | True |
| True | False | True |
| True | True | True |

```python
born_year = 2008
if (born_year < 2000) or (born_year > 2009):
    print("kevinph4n was born in the 90s or 2010s")
else:
    print("kevinph4n was born in 2000s")
```

```text title="Output"
kevinph4n was born in 2000s
```

- 2008 không nhỏ hơn 2000 và cũng không lớn hơn 2009, cả 2 vế đều sai nên chạy nhánh `else`

### **2/ `and`**

- `A and B` chỉ `True` khi **cả 2** vế đều đúng, sai 1 vế là `False`

| A | B | A and B |
| --- | --- | --- |
| False | False | False |
| False | True | False |
| True | False | False |
| True | True | True |

```python
born_year = 2008
if (born_year > 2007) and (born_year < 2009):
    print("kevinph4n was born in 2008")
```

```text title="Output"
kevinph4n was born in 2008
```

- Mẹo nhỏ: Python cho viết gọn `2007 < born_year < 2009`, nghĩa y như dòng `and` ở trên

### **3/ `not`**

- Đảo ngược kết quả

```python
da_nop_bai = False
if not da_nop_bai:
    print("nộp bài đi")
```

```text title="Output"
nộp bài đi
```

:::note cần viết
- `A and B` mà A sai thì Python có chạy B không? Lợi dụng được gì?
:::

---

## **V. Giá trị nào bị coi là sai**

```python
for x in [0, "", None, 5, "a"]:
    print(repr(x), bool(x))
```

```text title="Output"
0 False
'' False
None False
5 True
'a' True
```

:::note cần viết
- Liệt kê các giá trị bị coi là sai
- Khi nào viết `if ten:` thay cho `if ten != "":`
:::

---

## **VI. Lỗi hay gặp**

### **1/ `or` viết thiếu vế**

```python
x = "b"
if x == "a" or "c":
    print("vào đây luôn")
```

```text title="Output"
vào đây luôn
```

### **2/ Xếp sai thứ tự `elif`**

```python
diem = 9
if diem >= 5:
    print("Trung bình")
elif diem >= 8:
    print("Giỏi")
```

```text title="Output"
Trung bình
```

### **3/ Dùng `=` thay cho `==`**

```python
x = 1
if x = 1:
    print("a")
```

```text title="Thông báo lỗi"
  File "bai.py", line 2
    if x = 1:
       ^^^^^
SyntaxError: invalid syntax. Maybe you meant '==' or ':=' instead of '='?
```

:::note cần viết
- Vì sao lỗi 1 luôn đúng? Viết lại cho đúng
- Giải thích lỗi 2, sửa lại thứ tự
:::

---

## **VII. Bài mẫu**

***Đề: nhập một năm, in ra năm đó có nhuận không.***

***Ý tưởng và code:***

:::note cần viết
- Năm nhuận chia hết cho 4 nhưng không chia hết cho 100, hoặc chia hết cho 400
:::

***Test:***

- `2024` nhuận
- `2100` không nhuận
- `2000` nhuận

---

## **Bài tự luyện**

***Bài 1: đoán output của đoạn code sau.***

```python
x = 7
if x > 5:
    print("A")
if x > 6:
    print("B")
elif x > 3:
    print("C")
```

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 2: đoạn code dưới đây luôn in `cuối tuần`. Tìm lỗi và sửa.***

```python
ngay = "thứ hai"
if ngay == "thứ bảy" or "chủ nhật":
    print("cuối tuần")
```

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 3: nhập 3 cạnh, kiểm tra có tạo thành tam giác không, nếu có thì in đều, cân hay thường.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 4: máy tính nhỏ, nhập 2 số và một phép tính trong `+ - * /`, in kết quả. Chia cho 0 thì in thông báo.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

---

## **Tham khảo**

- [Python Docs, if Statements](https://docs.python.org/3/tutorial/controlflow.html#if-statements)
- [Python Docs, Truth Value Testing](https://docs.python.org/3/library/stdtypes.html#truth-value-testing)
- [Think Python, chương 5, Conditionals and Recursion](https://allendowney.github.io/ThinkPython/chap05.html)
- [Automate the Boring Stuff, chương 2, if-else and Flow Control](https://automatetheboringstuff.com/3e/chapter2.html)
- [CS50P, tuần 1, Conditionals](https://cs50.harvard.edu/python/weeks/1/)
