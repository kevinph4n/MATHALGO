---
id: lists-tuples
slug: /python-tutorials/lists-tuples
title: "(Lập Trình Python) List và Tuple"
sidebar_label: "(Lập Trình Python) List và Tuple"
sidebar_position: 7
description: "List: thêm, xóa, sửa, copy, sắp xếp; Tuple và unpacking; Lỗi khi hai biến trỏ chung một list"
draft: true
---
---
:::note nháp
Khung bài. Viết xong chỗ nào thì xóa ô "cần viết" ở chỗ đó. Xong cả bài thì xóa ô này và dòng `draft: true`.
:::

## **I. Vấn đề**

:::note cần viết
- Lưu điểm của 40 bạn, không lẽ tạo 40 biến?
:::

---

## **II. List**

- List là **dãy có thứ tự**, viết bằng ngoặc vuông `[ ]`, chứa được nhiều kiểu dữ liệu cùng lúc
- List là **mutable**, tức là sửa, thêm, xóa phần tử thoải mái
- Index và slicing dùng y như chuỗi

```python
diem = [8, 5, 9]
print(diem[0], diem[-1], diem[0:2])
diem[1] = 7
print(diem)
```

```text title="Output"
8 9 [8, 5]
[8, 7, 9]
```

### **1/ Thêm phần tử**

- `.append(x)` thêm `x` vào cuối list, sửa thẳng trên list đó (không tạo list mới)
- Dù `x` là một list thì nó cũng chỉ tính là **1 phần tử** (xem Bài 2 trong phần Bài tự luyện)

```python
List1 = [1, 2, 3, 4, 5]
List1.append(6)
print(List1)
```

```text title="Output"
[1, 2, 3, 4, 5, 6]
```

- `.insert(i, x)` chèn vào vị trí `i`

```python
a = [1, 3]
a.insert(1, 2)
print(a)
```

```text title="Output"
[1, 2, 3]
```

### **2/ Xóa phần tử**

```python
a = ["x", "y", "z", "y"]
del a[0]
print(a)
a.remove("y")
print(a)
cuoi = a.pop()
print(cuoi, a)
```

```text title="Output"
['y', 'z', 'y']
['z', 'y']
y ['z']
```

| Cách | Xóa theo | Trả về |
| --- | --- | --- |
| `del a[i]` | vị trí | không có |
| `a.remove(x)` | giá trị, chỉ cái đầu tiên | `None` |
| `a.pop()` | vị trí, mặc định là cuối | phần tử vừa xóa |

### **3/ Lặp qua list**

```python
for ten in ["An", "Bình"]:
    print("chào", ten)
```

```text title="Output"
chào An
chào Bình
```

### **4/ Lọc list bằng `while`**

```python
colors = ['red', 'red', 'blue', 'red', 'green']
new_colors = []
i = 0  # index bắt đầu từ 0

while colors[i] == 'red':  # lặp lại chừng nào phần tử hiện tại còn là 'red'
    # tới phần tử đầu tiên không phải 'red' thì dừng
    new_colors.append(colors[i])
    # thêm phần tử từ list colors vào list new_colors
    i = i + 1

print(new_colors)
```

```text title="Output"
['red', 'red']
```

- Vòng lặp dừng ngay ở `'blue'` (index 2), nên chữ `'red'` ở index 3 không được lấy dù nó cũng là `'red'`

---

## **III. Hai biến, một list**

```python
a = [1, 2]
b = a
b.append(3)
print(a)
```

```text title="Output"
[1, 2, 3]
```

- `b = a` không sao chép gì cả, nó chỉ dán thêm cái nhãn `b` lên cùng một list
- `.copy()` tạo ra một list mới, từ đó hai bên độc lập

```python
a = [1, 2]
b = a.copy()
b.append(3)
print(a, b)
```

```text title="Output"
[1, 2] [1, 2, 3]
```

:::note cần viết
- Vẽ hình 2 nhãn trỏ vào 1 list, và 2 nhãn trỏ vào 2 list. Đây là hình quan trọng nhất của bài
- Vì sao chuyện này không xảy ra với chuỗi?
:::

---

## **IV. Chuỗi và list**

### **1/ `.split()`**

- `.split()` không truyền gì thì cắt string theo khoảng trắng
- `.split(",")` thì cắt tại mỗi dấu phẩy (hoặc bất kỳ ký tự nào bạn đưa vào)

```python
A = "kevin phan".split()
print(A)
```

```text title="Output"
['kevin', 'phan']
```

```python
A = "kevin,phan,is,handsome".split(",")
print(A)
```

```text title="Output"
['kevin', 'phan', 'is', 'handsome']
```

### **2/ `.join()`**

- Ngược lại với `.split()`, ghép list thành chuỗi

```python
ten = ["phan", "kevin"]
print(" ".join(ten))
print("-".join(ten))
```

```text title="Output"
phan kevin
phan-kevin
```

---

## **V. Tuple**

- Giống list nhưng **không sửa được**, viết bằng ngoặc tròn `( )`

```python
diem = (3, 5)
x, y = diem
print(x)
print(y)
```

```text title="Output"
3
5
```

- Lấy từng phần tử ra nhiều biến như trên gọi là **unpacking**. Nhờ nó mà đổi chỗ 2 biến chỉ cần 1 dòng

```python
a = 5
b = 10
a, b = b, a
print(a, b)
```

```text title="Output"
10 5
```

### **1/ Tuple lồng nhau**

- Tuple có thể chứa tuple khác bên trong
- Truy cập sâu vào trong bằng cách nối nhiều cặp `[ ]`: `[2]` lấy tuple con, `[1]` tiếp theo lấy phần tử trong tuple con đó

```python
Tuple1 = (1, 2, (3, 4), ('kevin', 'phan'))
# Tuple1[2] = (3, 4)
# -> Tuple1[2][1] = 4
print(Tuple1[2][1])
```

```text title="Output"
4
```

:::note cần viết
- Khi nào dùng tuple thay vì list? Ví dụ tọa độ, ngày tháng
:::

---

## **VI. Lỗi hay gặp**

### **1/ `a = a.sort()`**

```python
a = [3, 1, 2]
a = a.sort()
print(a)
```

```text title="Output"
None
```

- `.sort()` sắp xếp thẳng trên list gốc và trả về `None`. `sorted(a)` thì trả về list mới

### **2/ Vừa lặp vừa xóa**

```python
a = [1, 2, 2, 3]
for x in a:
    if x == 2:
        a.remove(x)
print(a)
```

```text title="Output"
[1, 2, 3]
```

### **3/ Tuple 1 phần tử thiếu dấu phẩy**

```python
print(type((5)))
print(type((5,)))
```

```text title="Output"
<class 'int'>
<class 'tuple'>
```

### **4/ Nâng cao: nhân list lồng nhau**

```python
bang = [[0] * 2] * 2
bang[0][0] = 1
print(bang)
```

```text title="Output"
[[1, 0], [1, 0]]
```

:::note cần viết
- Lỗi 2 vì sao còn sót một số 2? Chạy từng bước bằng Python Tutor
- Lỗi 4 liên quan gì tới mục Hai biến, một list?
:::

---

## **VII. Bài mẫu**

***Đề: nhập điểm từng bạn tới khi gõ `x` thì dừng. In số bạn, điểm trung bình, cao nhất, thấp nhất.***

***Ý tưởng và code:***

:::note cần viết
- Vì sao phải xét riêng trường hợp chưa có điểm nào?
:::

***Test:***

- `8 5 9 x` ra 4 kết quả `3`, `7.33`, `9`, `5`
- gõ `x` ngay từ đầu thì in `chưa có điểm`

---

## **VIII. Bảng tra**

| Hàm | Làm gì |
| --- | --- |
| `len(a)` | Số phần tử |
| `min(a)` / `max(a)` | Nhỏ nhất / lớn nhất |
| `sum(a)` | Tổng, chỉ dùng cho số |
| `sorted(a)` | List mới đã sắp xếp, thêm `reverse=True` để giảm dần |
| `a.sort()` | Sắp xếp thẳng trên `a` |
| `x in a` | Có `x` trong list không |
| `a.count(x)` | Đếm số lần `x` xuất hiện |
| `a + b` | Nối 2 list thành list mới |

---

## **Bài tự luyện**

***Bài 1: đoán output của đoạn code sau.***

```python
A = [1, 2, 3] + [1, 4, 7]
print(A)
```

<details>
<summary>Xem đáp án</summary>

```text title="Output"
[1, 2, 3, 1, 4, 7]
```

- `+` nối 2 list thành 1 list mới

</details>

***Bài 2: đoán output của đoạn code sau.***

```python
A = [1]
A.append([2, 3, 4, 5])
print(A)
print(len(A))
```

<details>
<summary>Xem đáp án</summary>

```text title="Output"
[1, [2, 3, 4, 5]]
2
```

- `append` một list thì cả list đó thành 1 phần tử, nên `len(A)` là 2 chứ không phải 5

</details>

***Bài 3: đoán output của đoạn code sau.***

```python
my_profile = ('male', 18, "CS", 'engineering', 'HCMC')
print(len(my_profile))
```

<details>
<summary>Xem đáp án</summary>

```text title="Output"
5
```

- `len()` đếm số phần tử, dùng cho cả tuple

</details>

***Bài 4: đoán output rồi giải thích bằng hình.***

```python
a = [1, 2]
b = a
a = [9]
print(b)
```

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 5: cho list số nguyên, tạo list mới chỉ gồm các số chẵn, giữ thứ tự cũ.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 6: tìm số lớn thứ hai trong list, không dùng `sorted`.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

---

## **Tham khảo**

- [Python Docs, More on Lists](https://docs.python.org/3/tutorial/datastructures.html#more-on-lists)
- [Python Docs, Tuples and Sequences](https://docs.python.org/3/tutorial/datastructures.html#tuples-and-sequences)
- [Python Docs, FAQ, sửa y mà x cũng đổi](https://docs.python.org/3/faq/programming.html#why-did-changing-list-y-also-change-list-x)
- [Python Docs, FAQ, list nhiều chiều](https://docs.python.org/3/faq/programming.html#how-do-i-create-a-multidimensional-list)
- [Think Python, chương 9, Lists](https://allendowney.github.io/ThinkPython/chap09.html)
- [Think Python, chương 11, Tuples](https://allendowney.github.io/ThinkPython/chap11.html)
- [Python Tutor, xem code chạy từng bước](https://pythontutor.com/)
