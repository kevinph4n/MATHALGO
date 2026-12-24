---
id: loops
slug: /python-tutorials/loops
title: "(Lập Trình Python) Vòng Lặp"
sidebar_label: "(Lập Trình Python) Vòng Lặp"
sidebar_position: 4
description: "range(); Vòng lặp for và enumerate(); Vòng lặp while"
---
---
## **I. `range(N)`**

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

---

## **II. Vòng lặp `for`**

- Vòng lặp = làm đi làm lại một việc
- `for x in day:` lần lượt lấy từng phần tử của dãy (list, string, range,...) gán vào `x`, rồi chạy khối code bên trong 1 lần cho mỗi phần tử

```python
for x in ['A', 'B', 'C']:
    print(x + 'A')

# list là ['A', 'B', 'C']
# mỗi vòng, x là 1 phần tử rồi được nối thêm 'A':
# vòng 1: x = 'A'
# vòng 2: x = 'B'
# ... -> 'A' + 'A' = 'AA', cứ vậy tới hết
```

```text title="Output"
AA
BA
CA
```

- Cần cả **vị trí** lẫn **giá trị** thì dùng `enumerate()`: mỗi vòng trả về 1 cặp `(index, phần tử)`, index đếm từ 0

```python
for i, x in enumerate(['A', 'B', 'C']):
    print(i, x)

# enumerate giống như biến list thành [(0, 'A'), (1, 'B'), (2, 'C')] (chỉ để hình dung)
# vòng 1: i = 0; x = 'A' -> print(i, x) in ra 0 A
# ... cứ vậy tới hết
```

```text title="Output"
0 A
1 B
2 C
```

---

## **III. Vòng lặp `while`**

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
