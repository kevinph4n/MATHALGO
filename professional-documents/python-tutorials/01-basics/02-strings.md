---
id: string
slug: /python-tutorials/string
title: "(Lập Trình Python) Chuỗi (String)"
sidebar_label: "(Lập Trình Python) Chuỗi (String)"
sidebar_position: 2
description: "Ký tự đặc biệt (escape character); Method của string: .upper(), .replace(), .find(), .title()"
---
---
## **I. Ký tự đặc biệt trong string**

- Trong string, dấu `\` (backslash) báo cho Python biết ký tự ngay sau nó là ký tự đặc biệt, gọi là **escape character**
- 3 cái hay gặp nhất: `\n` (xuống dòng), `\t` (tab), `\\` (in ra đúng 1 dấu `\`)

### **1/ Xuống dòng: `\n`**

- `\n` = ngắt dòng ngay tại chỗ đó, phần phía sau in ở dòng mới
- Để ý: khoảng trắng sau `\n` vẫn được giữ, nên dòng 2 bị thụt vào 1 ô

```python
print("Hey \n baby")
```

```text title="Output"
Hey
 baby
```

### **2/ Tab: `\t`**

- `\t` = chèn 1 ký tự tab, hay dùng để canh cột cho thẳng

```python
print("Hey \t baby")
```

```text title="Output"
Hey 	 baby
```

### **3/ Dấu backslash: `\\`**

- Muốn in ra dấu `\` thì phải gõ 2 lần `\\`, vì 1 dấu `\` đứng một mình sẽ bị hiểu là bắt đầu escape

```python
print("Hey \\ baby")
```

```text title="Output"
Hey \ baby
```

---

## **II. Method của string**

- Method = hàm "gắn" vào object, gọi bằng dấu chấm: `chuoi.ten_method()`
- String là **immutable** (không sửa được tại chỗ): mấy method dưới đây đều **trả về một string mới**, string gốc giữ nguyên. Muốn dùng kết quả thì gán nó vào biến (như `B = A.upper()`)

### **1/ `.upper()`**

- Trả về string mới với tất cả chữ cái viết hoa
- Ngược lại có `.lower()`: viết thường hết (hay dùng khi so sánh mà không muốn phân biệt hoa/thường)

```python
A = "i can't help it but fall in love with you"
B = A.upper()
print(B)
```

```text title="Output"
I CAN'T HELP IT BUT FALL IN LOVE WITH YOU
```

### **2/ `.replace()`**

- `.replace(cu, moi)` thay **tất cả** chỗ xuất hiện của `cu` bằng `moi`
- Không tìm thấy `cu` thì trả về string y như cũ, không báo lỗi

```python
A = "kevinph4n is handsome-ish"
B = A.replace('handsome-ish', 'handsome')
print(B)
```

```text title="Output"
kevinph4n is handsome
```

### **3/ `.find()`**

- `.find(x)` trả về **index của lần xuất hiện đầu tiên** của `x` (đếm từ 0)
- Không tìm thấy thì trả về `-1` (không báo lỗi)
- Trong ví dụ: `"Kevin Phan"` có `K` ở index 0, dấu cách ở index 5, nên `Phan` bắt đầu ở index 6

```python
name = "Kevin Phan"
A = name.find('Phan')
B = name.find('Kevin')
print(A)
print(B)
```

```text title="Output"
6
0
```

### **4/ `.title()`**

- Viết hoa chữ cái đầu của mỗi "từ", phần còn lại viết thường
- "từ" ở đây là cụm chữ cái liền nhau, nên chữ cái đứng ngay sau số hay dấu câu cũng bị viết hoa (xem Bài 4 trong phần Bài tự luyện)

```python
name = "im a beast iykyk"
A = name.title()
print(A)
```

```text title="Output"
Im A Beast Iykyk
```

---

## **Bài tự luyện**

***Bài 1: đoán output của đoạn code sau.***

```python
print("AB\nC\nDE")
```

<details>
<summary>Xem đáp án</summary>

```text title="Output"
AB
C
DE
```

- Mỗi `\n` là một lần xuống dòng, nên 1 string in ra thành 3 dòng

</details>

***Bài 2: đoán output của đoạn code sau.***

```python
print("heyPhan".find("Phan"))
```

<details>
<summary>Xem đáp án</summary>

```text title="Output"
3
```

- `"Phan"` bắt đầu ở index 3 của `"heyPhan"` (`h`=0, `e`=1, `y`=2, `P`=3)

</details>

***Bài 3: cho `Name = "Kevin Phan"`, vậy `Name[-1]` là gì?***

<details>
<summary>Xem đáp án</summary>

Đáp án: `n`

```python
Name = "Kevin Phan"
print(Name[-1])
```

```text title="Output"
n
```

- Index âm đếm từ cuối lên: `[-1]` là ký tự cuối, `[-2]` là ký tự kế cuối,...

</details>

***Bài 4: đoán output của đoạn code sau.***

```python
A = "python basics kevinph4n"
B = A.title()
print(B)
```

<details>
<summary>Xem đáp án</summary>

```text title="Output"
Python Basics Kevinph4N
```

- Để ý `Kevinph4N`: chữ `n` đứng ngay sau số `4` nên `.title()` coi nó là đầu một "từ" mới và viết hoa luôn

</details>
