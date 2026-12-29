---
id: string
slug: /python-tutorials/string
title: "(Lập Trình Python) Chuỗi (String)"
sidebar_label: "(Lập Trình Python) Chuỗi (String)"
sidebar_position: 4
description: "Index và slicing; Chuỗi không sửa được; Method hay dùng; Ký tự đặc biệt"
draft: true
---
---
:::note nháp
Khung bài. Viết xong chỗ nào thì xóa ô "cần viết" ở chỗ đó. Xong cả bài thì xóa ô này và dòng `draft: true`.
:::

## **I. Vấn đề**

:::note cần viết
- Người dùng gõ `"  kEVIN phan "`, muốn in ra `Kevin Phan`. Làm từng bước ra sao?
:::

---

## **II. Index và slicing**

| Ký tự | K | e | v | i | n |
| --- | --- | --- | --- | --- | --- |
| Index | 0 | 1 | 2 | 3 | 4 |
| Index âm | -5 | -4 | -3 | -2 | -1 |

```python
s = "Kevin"
print(s[0])
print(s[-1])
print(s[0:3])
print(s[2:])
print(s[::-1])
```

```text title="Output"
K
n
Kev
vin
niveK
```

- `s[a:b]` lấy từ index `a` tới `b - 1`

:::note cần viết
- Vì sao đếm từ 0?
- `s[a:b]` có mấy ký tự? Vì sao không lấy `b` lại tiện?
- `s[::-1]` nghĩa là gì?
:::

---

## **III. Chuỗi không sửa được**

- String là **immutable** (không sửa được tại chỗ). Method luôn **trả về một string mới**, muốn dùng kết quả thì gán vào biến

```python
s = "kevin"
s.upper()
print(s)
s = s.upper()
print(s)
```

```text title="Output"
kevin
KEVIN
```

:::note cần viết
- Vẽ hình cái nhãn `s` trước và sau dòng `s = s.upper()`
:::

---

## **IV. Method hay dùng**

### **1/ Dọn chuỗi: `.strip()`, `.upper()`, `.lower()`**

```python
s = "  Kevin  "
print(s.strip())
print(s.strip().lower())
```

```text title="Output"
Kevin
kevin
```

### **2/ Tìm: `in` và `.find()`**

```python
email = "phuc@gmail.com"
print("@" in email)
vi_tri = email.find("@")
print(vi_tri)
print(email[:vi_tri])
```

```text title="Output"
True
4
phuc
```

- `.find(x)` trả về **index của lần xuất hiện đầu tiên** của `x` (đếm từ 0)
- Không tìm thấy thì trả về `-1` (không báo lỗi)

### **3/ Thay: `.replace()`**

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

---

## **V. Ký tự đặc biệt**

- Trong string, dấu `\` (backslash) báo cho Python biết ký tự ngay sau nó là ký tự đặc biệt, gọi là **escape character**
- 3 cái hay gặp nhất: `\n` (xuống dòng), `\t` (tab), `\\` (in ra đúng 1 dấu `\`)

```python
print("dòng 1\ndòng 2")
print("a\tb")
print("C:\\Users")
```

```text title="Output"
dòng 1
dòng 2
a	b
C:\Users
```

---

## **VI. Lỗi hay gặp**

### **1/ Sửa thẳng một ký tự**

```python
s = "kevin"
s[0] = "K"
```

```text title="Thông báo lỗi"
Traceback (most recent call last):
  File "bai.py", line 2, in <module>
    s[0] = "K"
    ~^^^
TypeError: 'str' object does not support item assignment
```

### **2/ Index vượt quá chuỗi**

```python
print("Phan"[10])
```

```text title="Thông báo lỗi"
Traceback (most recent call last):
  File "bai.py", line 1, in <module>
    print("Phan"[10])
          ~~~~~~^^^^
IndexError: string index out of range
```

- Còn slicing thì không báo lỗi

```python
print("Phan"[1:10])
```

```text title="Output"
han
```

:::note cần viết
- Giải thích và sửa từng lỗi
:::

---

## **VII. Bài mẫu**

***Đề: kiểm tra một chuỗi có đối xứng không, bỏ qua hoa thường và dấu cách.***

***Ý tưởng và code:***

:::note cần viết
- Dọn chuỗi trước, rồi so với chuỗi đảo ngược
:::

***Test:***

- `"level"` ra `True`
- `"Was it a car or a cat I saw"` ra `True`
- `"python"` ra `False`

---

## **VIII. Bảng tra**

| Method | Làm gì |
| --- | --- |
| `.title()` | Viết hoa chữ cái đầu mỗi từ |
| `.count(x)` | Đếm số lần `x` xuất hiện |
| `.startswith(x)` / `.endswith(x)` | Có bắt đầu / kết thúc bằng `x` không |
| `.isdigit()` | Có phải toàn chữ số không |
| `len(s)` | Độ dài |

:::note cần viết
- Bổ sung mấy method m hay xài
:::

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

***Bài 5: cho `s = "Lập trình Python"`, lấy ra chữ `Python` bằng 2 cách.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 6: che số điện thoại `0912345678` thành `091****678`.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

---

## **Tham khảo**

- [Python Docs, Text](https://docs.python.org/3/tutorial/introduction.html#text)
- [Python Docs, String Methods](https://docs.python.org/3/library/stdtypes.html#string-methods)
- [Think Python, chương 8, Strings and Regular Expressions](https://allendowney.github.io/ThinkPython/chap08.html)
- [Automate the Boring Stuff, chương 8, Strings and Text Editing](https://automatetheboringstuff.com/3e/chapter8.html)
