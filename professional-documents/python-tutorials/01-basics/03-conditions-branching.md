---
id: conditions-branching
slug: /python-tutorials/conditions-branching
title: "(Lập Trình Python) Điều Kiện và Rẽ Nhánh"
sidebar_label: "(Lập Trình Python) Điều Kiện và Rẽ Nhánh"
sidebar_position: 3
description: "Toán tử so sánh; Rẽ nhánh if, elif, else; Toán tử logic and, or, not"
---
---
## **I. Điều kiện**

### **1/ So sánh**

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

## **II. Rẽ nhánh**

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

---

## **III. Toán tử logic**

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
