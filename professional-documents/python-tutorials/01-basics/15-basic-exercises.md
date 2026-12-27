---
id: exercises-python
slug: /python-tutorials/exercises-python
title: Luyện Tập Cơ Bản
sidebar_label: Luyện Tập Cơ Bản
sidebar_position: 15
description: 15 bài tập cho người mới, có lời giải đầy đủ chạy được ngay.
---

:::info
Ý tưởng các bài tập lấy cảm hứng từ PYnative, đề bài và giải thích được viết lại theo cách của MathAlgo.
:::

## **I. Bài 1. Tích hai số và điều kiện**

***Đề: viết hàm nhận vào 2 số nguyên. Nếu tích của chúng nhỏ hơn hoặc bằng 1000 thì trả về tích, còn không thì trả về tổng.***

***Luyện được gì:*** dùng `if / else` để chọn kết quả dựa trên một ngưỡng.

***Input cho sẵn:***

- Trường hợp 1: number1 = 20, number2 = 30
- Trường hợp 2: number1 = 40, number2 = 30

***Output mong muốn:***

```text
The result is 600
The result is 70
```

<details>
<summary>Xem lời giải</summary>

```python
# Bài 1. Tích hai số và điều kiện

def product_of_2_numbers(number1, number2):
    product = number1 * number2
    if product <= 1000:
        return product
    else:
        return number1 + number2
# trường hợp 1:
result = product_of_2_numbers(20, 30)
print("The result is", result)
# trường hợp 2:
result = product_of_2_numbers(40, 30)
print("The result is", result)
```

```text title="Output"
The result is 600
The result is 70
```

- 20 x 30 = 600 (không quá 1000) nên trả về tích; 40 x 30 = 1200 (quá 1000) nên trả về tổng 40 + 30 = 70

</details>

---

## **II. Bài 2. Cộng số hiện tại với số trước nó**

***Đề: chạy qua 10 số đầu tiên (0 tới 9). Mỗi vòng in ra số hiện tại, số ngay trước nó, và tổng của 2 số đó.***

***Luyện được gì:*** "nhớ" một giá trị từ vòng lặp trước để dùng ở vòng sau. Đây là nền tảng của mấy bài như dãy Fibonacci hay cộng dồn.

***Input cho sẵn:*** `numbers = range(10)`

***Output mong muốn:***

```text
Printing current and previous number sum in a range(10)
Current Number 0 Previous Number 0 Sum: 0
Current Number 1 Previous Number 0 Sum: 1
Current Number 2 Previous Number 1 Sum: 3
....
Current Number 8 Previous Number 7 Sum: 15
Current Number 9 Previous Number 8 Sum: 17
```

<details>
<summary>Xem lời giải</summary>

```python
print("Printing current and previous number sum in a range(10)")
previous_num = 0

# lặp từ 0 tới 9
for i in range(10):
    x_sum = previous_num + i
    print(f"Current Number {i} Previous Number {previous_num} Sum: {x_sum}")

    # cập nhật previous_num cho vòng sau
    previous_num = i
# previous_num = 0 đặt ngoài vòng lặp để giá trị được giữ lại qua các vòng
# range(10) cho i chạy lần lượt từ 0 tới 9
# mỗi vòng in ra số hiện tại (i), số trước đó và tổng của 2 số
# dòng previous_num = i là mấu chốt: "cất" số hiện tại lại để vòng sau dùng làm số trước
```

```text title="Output"
Printing current and previous number sum in a range(10)
Current Number 0 Previous Number 0 Sum: 0
Current Number 1 Previous Number 0 Sum: 1
Current Number 2 Previous Number 1 Sum: 3
Current Number 3 Previous Number 2 Sum: 5
Current Number 4 Previous Number 3 Sum: 7
Current Number 5 Previous Number 4 Sum: 9
Current Number 6 Previous Number 5 Sum: 11
Current Number 7 Previous Number 6 Sum: 13
Current Number 8 Previous Number 7 Sum: 15
Current Number 9 Previous Number 8 Sum: 17
```

</details>

---

## **III. Bài 3. Lấy ký tự ở vị trí chẵn**

***Đề: chỉ in ra các ký tự nằm ở index chẵn (0, 2, 4,...) của một string.***

***Luyện được gì:*** index bắt đầu từ 0, và cú pháp slicing có bước nhảy `[start:end:step]`.

***Input cho sẵn:*** `String = "pynative"`

***Output mong muốn:***

```text
Original String is pynative
Printing only even index chars
p
n
t
v
```

<details>
<summary>Xem lời giải</summary>

```python
String = "pynative"
print('Original String is', String)
even_index_chars = String[0::2]

print("Printing only even index chars")
for chars in even_index_chars:
    print(chars)
```

```text title="Output"
Original String is pynative
Printing only even index chars
p
n
t
v
```

- `[0::2]` nghĩa là bắt đầu từ index 0, đi tới hết string, mỗi lần nhảy 2 bước

</details>

---

## **IV. Bài 4. Bỏ n ký tự đầu của string**

***Đề: viết hàm bỏ đi các ký tự từ index 0 tới trước index n, trả về string mới.***

***Luyện được gì:*** cắt bớt dữ liệu dạng chữ, một việc rất hay gặp khi làm sạch data.

***Input cho sẵn:***

```python title="Given"
remove_chars("pynative", 4)
remove_chars("pynative", 2)
```

***Output mong muốn:***

```text
tive
native
```

<details>
<summary>Xem lời giải</summary>

```python
def remove_chars(word, n):
    print('Original string:', word)
    # lấy từ index n tới hết string
    res = word[n:]
    return res

print("Removing characters from a string")
print(remove_chars("pynative", 4))
print(remove_chars("pynative", 2))
```

```text title="Output"
Removing characters from a string
Original string: pynative
tive
Original string: pynative
native
```

- `word[n:]` bỏ trống vị trí kết thúc nghĩa là lấy tới cuối string

</details>

---

## **V. Bài 5. Đổi chỗ 2 biến**

***Đề: đổi giá trị của 2 biến `a` và `b` cho nhau mà không dùng biến tạm thứ 3.***

***Luyện được gì:*** tuple unpacking của Python. Nhiều ngôn ngữ như C hay Java cần thêm một biến tạm để đổi chỗ, còn Python làm được trong 1 dòng.

***Input cho sẵn:*** `a = 5, b = 10`

***Output mong muốn:***

```text
Before Swap: a = 5, b = 10
After Swap: a = 10, b = 5
```

<details>
<summary>Xem lời giải</summary>

```python
a = 5
b = 10
print(f"Before Swap: a = {a}, b = {b}")

a, b = b, a
print(f"After Swap: a = {a}, b = {b}")
```

```text title="Output"
Before Swap: a = 5, b = 10
After Swap: a = 10, b = 5
```

- vế phải `b, a` được tính xong thành tuple `(10, 5)` trước, rồi mới gán lần lượt vào `a` và `b`, nên không bị mất giá trị

</details>

---

## **VI. Bài 6. Tính giai thừa bằng vòng lặp**

***Đề: tính giai thừa của một số (ví dụ 5!) bằng vòng lặp `for`.***

***Luyện được gì:*** nhân dồn qua từng vòng lặp. Ví dụ 5! = 5 x 4 x 3 x 2 x 1.

***Input cho sẵn:*** `number = 5`

***Output mong muốn:***

```text
The factorial of 5 is 120
```

<details>
<summary>Xem lời giải</summary>

```python
num = 5
factorial = 1

# lặp từ 1 tới num (lấy luôn num)
for i in range(1, num + 1):
    factorial = factorial * i

print(f"The factorial of {num} is {factorial}")
# factorial bắt đầu từ 1, vì bắt đầu từ 0 thì nhân gì cũng ra 0
# range không lấy số cuối, nên phải + 1 để vòng lặp chạy tới đúng số 5
# mỗi vòng nhân thêm i vào factorial, kết quả được xây dần từng bước
```

```text title="Output"
The factorial of 5 is 120
```

</details>

---

## **VII. Bài 7. Thêm và xóa phần tử trong list**

***Đề: tạo list 5 loại trái cây. Thêm một loại mới vào cuối list, rồi xóa loại thứ 2 (index 1).***

***Luyện được gì:*** list thường xuyên thay đổi (giỏ hàng, danh sách user, kho hàng,...), nên phải quen thêm / xóa phần tử.

***Input cho sẵn:*** `fruits = ["apple", "banana", "cherry", "date", "elderberry"]`

***Output mong muốn:***

```text
['apple', 'cherry', 'date', 'elderberry', 'fig']
```

<details>
<summary>Xem lời giải</summary>

```python
fruits = ['apple', 'banana', 'cherry', 'date', 'elderberry']
fruits.pop(1)
fruits.append('fig')
print(fruits)
```

```text title="Output"
['apple', 'cherry', 'date', 'elderberry', 'fig']
```

- `.pop(1)` xóa phần tử ở index 1 (`'banana'`) và trả về nó; `.append('fig')` thêm vào cuối list

</details>

---

## **VIII. Bài 8. Đảo ngược string**

***Đề: đảo ngược một string (ví dụ "Python" thành "nohtyP").***

***Luyện được gì:*** slicing với bước âm, một cú pháp gọn thay cho cả đoạn vòng lặp.

***Input cho sẵn:*** `text = "Python"`

***Output mong muốn:***

```text
Reversed: nohtyP
```

<details>
<summary>Xem lời giải</summary>

```python
text = "Python"
reversedtext = text[::-1]  # [start:end:step]
# bỏ trống start và end nghĩa là lấy cả string
# step = -1 nghĩa là đi ngược từ cuối về đầu
print("text =", text)
print("Reversed:", reversedtext)
```

```text title="Output"
text = Python
Reversed: nohtyP
```

</details>

---

## **IX. Bài 9. Đếm nguyên âm**

***Đề: đếm tổng số nguyên âm (a, e, i, o, u) trong một câu.***

***Luyện được gì:*** kiểm tra một ký tự có thuộc một nhóm hay không bằng `in`. Đây là bước đầu để làm mấy công cụ phân tích văn bản hay lọc spam.

***Input cho sẵn:*** `sentence = "Learning Python is fun!"`

***Output mong muốn:***

```text
Number of vowels: 6
```

<details>
<summary>Xem lời giải</summary>

```python
sentence = "Learning Python is fun!"
vowels = "aeiou"  # string chứa tất cả nguyên âm
count = 0

# đổi về chữ thường để 'A' và 'a' được đếm như nhau
for char in sentence.lower():
    if char in vowels:
        count += 1

print(f"Number of vowels: {count}")
# .lower(): đảm bảo chữ hoa và chữ thường đều được đếm
# in: kiểm tra ký tự có nằm trong string vowels không
# count += 1: mỗi lần gặp nguyên âm thì cộng thêm 1
```

```text title="Output"
Number of vowels: 6
```

</details>

---

## **X. Bài 10. Tìm số lớn nhất và nhỏ nhất trong list**

***Đề: cho một list số nguyên, in ra số lớn nhất và số nhỏ nhất.***

***Luyện được gì:*** các hàm tổng hợp có sẵn. Biết được khoảng giá trị (nhỏ nhất tới lớn nhất) của dữ liệu là bước rất hay làm trước khi xử lý data.

***Input cho sẵn:*** `nums = [45, 2, 89, 12, 7]`

***Output mong muốn:***

```text
Largest: 89
Smallest: 2
```

<details>
<summary>Xem lời giải</summary>

```python
nums = [45, 2, 89, 12, 7]

largest = max(nums)
smallest = min(nums)

print(f"Largest: {largest}")
print(f"Smallest: {smallest}")
# max(nums): đi qua list 1 lần, giữ lại số lớn nhất gặp được tới giờ
# min(nums): y vậy nhưng giữ số nhỏ nhất
# chỉ cần duyệt list đúng 1 lần nên chạy rất nhanh, kể cả list hàng triệu phần tử
```

```text title="Output"
Largest: 89
Smallest: 2
```

</details>

---

## **XI. Bài 11. Bỏ phần tử trùng trong list**

***Đề: từ một list có phần tử trùng, tạo list mới chỉ giữ các phần tử không trùng.***

***Luyện được gì:*** dữ liệu thực tế hay bị trùng dòng. Đổi list sang set (set không cho trùng) là cách nhanh nhất để lọc.

***Input cho sẵn:*** `data = [1, 2, 2, 3, 4, 4, 4, 5]`

***Output mong muốn:***

```text
Unique List: [1, 2, 3, 4, 5]
```

<details>
<summary>Xem lời giải</summary>

```python
data = [1, 2, 2, 3, 4, 4, 4, 5]

# đổi sang set thì phần tử trùng tự bị bỏ
unique_data = list(set(data))

print(f"Unique List: {unique_data}")
```

```text title="Output"
Unique List: [1, 2, 3, 4, 5]
```

- lưu ý: set không giữ thứ tự, nên với dữ liệu khác thì thứ tự kết quả có thể bị đổi. Cần giữ đúng thứ tự ban đầu thì dùng `list(dict.fromkeys(data))`

</details>

---

## **XII. Bài 12. So sánh số đầu và số cuối của list**

***Đề: viết hàm trả về `True` nếu số đầu tiên và số cuối cùng của list bằng nhau, khác nhau thì trả về `False`.***

***Luyện được gì:*** truy cập 2 đầu của list và trả về giá trị `True / False`.

***Input cho sẵn:***

```python title="Given"
numbers_x = [10, 20, 30, 40, 10]
numbers_y = [75, 65, 35, 75, 30]
```

***Output mong muốn:***

```text
Given list: [10, 20, 30, 40, 10]
result is True
Given list: [75, 65, 35, 75, 30]
result is False
```

<details>
<summary>Xem lời giải</summary>

```python
def first_last_same(number_list):
    print("Given list:", number_list)

    first_num = number_list[0]
    last_num = number_list[-1]

    if first_num == last_num:
        return True
    else:
        return False

numbers_x = [10, 20, 30, 40, 10]
print("result is", first_last_same(numbers_x))

numbers_y = [75, 65, 35, 75, 30]
print("result is", first_last_same(numbers_y))
# [-1] luôn là phần tử cuối dù list dài bao nhiêu, gọn hơn len(list) - 1
# == so sánh 2 giá trị và trả về True / False
# viết gọn hơn được: return number_list[0] == number_list[-1]
```

```text title="Output"
Given list: [10, 20, 30, 40, 10]
result is True
Given list: [75, 65, 35, 75, 30]
result is False
```

</details>

---

## **XIII. Bài 13. Lọc các số chia hết cho 5**

***Đề: duyệt qua một list số và chỉ in ra các số chia hết cho 5.***

***Luyện được gì:*** toán tử chia lấy dư `%` và lọc dữ liệu trong vòng lặp.

***Input cho sẵn:*** `num_list = [10, 20, 33, 46, 55]`

***Output mong muốn:***

```text
Given list is [10, 20, 33, 46, 55]
Divisible by 5:
10
20
55
```

<details>
<summary>Xem lời giải</summary>

```python
num_list = [10, 20, 33, 46, 55]
print("Given list is", num_list)
print("Divisible by 5:")

# duyệt qua từng phần tử
for num in num_list:
    # kiểm tra có chia hết cho 5 không
    if num % 5 == 0:
        print(num)

# for num in num_list: đi qua từng số mà không cần tự quản lý index
# num % 5 == 0: % trả về số dư, dư 0 nghĩa là chia hết cho 5
# chỉ khi điều kiện if đúng thì mới print, nên list được "lọc" lại
```

```text title="Output"
Given list is [10, 20, 33, 46, 55]
Divisible by 5:
10
20
55
```

</details>

---

## **XIV. Bài 14. Đếm số lần một từ xuất hiện**

***Đề: đếm xem chữ "Emma" xuất hiện bao nhiêu lần trong một string.***

***Luyện được gì:*** tìm một chuỗi con trong chuỗi lớn, nền tảng của tìm kiếm và kiểm tra dữ liệu dạng chữ.

***Input cho sẵn:*** `str_x = "Emma is good developer. Emma is a writer"`

***Output mong muốn:***

```text
Emma appeared 2 times
```

<details>
<summary>Xem lời giải</summary>

```python
str_x = "Emma is good developer. Emma is a writer"
count = str_x.count("Emma")
print(f"Emma appeared {count} times")
```

```text title="Output"
Emma appeared 2 times
```

- `.count(x)` đếm số lần `x` xuất hiện (không chồng lên nhau), có phân biệt hoa / thường

</details>

---

## **XV. Bài 15. In hình bằng vòng lặp lồng nhau**

***Đề: in ra hình bên dưới, dòng thứ n có số n lặp lại n lần.***

***Luyện được gì:*** vòng lặp lồng nhau: vòng ngoài lo từng dòng, vòng trong lo các phần tử trên dòng đó.

***Input cho sẵn:*** từ 1 tới 5

***Output mong muốn:***

```text
1
2 2
3 3 3
4 4 4 4
5 5 5 5 5
```

<details>
<summary>Xem lời giải</summary>

```python
# vòng ngoài: mỗi vòng là 1 dòng
for num in range(1, 6):
    # vòng trong: in num lặp lại num lần
    for i in range(num):
        print(num, end=" ")  # end=" " để in tiếp trên cùng 1 dòng
    # in xong 1 dòng thì xuống dòng
    print()
# vòng ngoài quyết định đang ở dòng nào, vòng trong làm việc cho đúng dòng đó
# mặc định print() tự xuống dòng; đổi end thành " " thì các số nằm cạnh nhau
# print() trống ở cuối giúp xuống dòng để bắt đầu dòng tiếp theo
```

```text title="Output"
1
2 2
3 3 3
4 4 4 4
5 5 5 5 5
```

</details>
