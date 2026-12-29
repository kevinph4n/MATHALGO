---
id: objects-classes
slug: /python-tutorials/objects-classes
title: "(Lập Trình Python) Object và Class (OOP Cơ Bản)"
sidebar_label: "(Lập Trình Python) Object và Class"
sidebar_position: 18
description: "Object, kiểu (type) và method; Class, __init__ và self; Kế thừa (inheritance)"
draft: true
---
---
:::note nháp
Khung bài. Viết xong chỗ nào thì xóa ô "cần viết" ở chỗ đó. Xong cả bài thì xóa ô này và dòng `draft: true`.
:::

## **I. Vấn đề**

:::note cần viết
- Mỗi sinh viên có tên, tuổi, điểm và vài việc hay làm. Dùng dict thì hàm nằm rải rác
:::

---

## **II. Object**

- Mọi object trong Python đều có **một kiểu (type), cách lưu dữ liệu bên trong (bản thiết kế), và một bộ thao tác để làm việc với object đó (method)**
- Một object là một **instance** (thực thể) của một **type** cụ thể
- Ví dụ: Type 1 có Object 1, Object 2,...

### **1/ Kiểu (type)**

- Dùng `type()` để biết **kiểu của một object**
- `1` là một object kiểu `int`, `'kevin'` là một object kiểu `str`: trong Python cái gì cũng là object

```python
print(type(1))
```

```text title="Output"
<class 'int'>
```

```python
print(type('kevin'))
```

```text title="Output"
<class 'str'>
```

### **2/ Method**

- Method là hàm gắn với một kiểu object, gọi bằng dấu chấm
- Ví dụ: **.sort(), .append()** của list, **.add()** của set
- Mỗi kiểu có bộ method riêng: list có `.append()` nhưng string thì không

---

## **III. Class**

- Class là **bản thiết kế** để tạo object; object tạo ra từ class gọi là instance
- Class gồm cả **Data attribute** (dữ liệu, ví dụ `brand`, `color`) **và Method** (hành động, ví dụ `drive()`)
- Bạn tự tạo class được, ví dụ:

#### **Class Car**

-> **Data attribute**: brand, color

- `__init__` là hàm **tự chạy khi tạo object mới**, dùng để gán giá trị ban đầu cho các attribute
- `self` là chính object đang được tạo; `self.brand = brand` nghĩa là "lưu `brand` vào object này"
- Tạo object bằng cách gọi tên class như gọi hàm: `Car('VinFast', 'red')` (không cần truyền `self`, Python tự truyền)

```python
class Car:  # định nghĩa class

    def __init__(self, brand, color):  # self là tham số trỏ tới chính object
        # brand và color là tham số
        self.brand = brand
        self.color = color
# đây là các data attribute, dùng để gán giá trị ban đầu cho mỗi instance của class

my_car = Car('VinFast', 'red')
print(my_car.brand, my_car.color)
```

```text title="Output"
VinFast red
```

#### **Tạo instance của class Car**

- Method khai báo bên trong class với tham số đầu tiên là `self`, nhờ vậy nó đọc được attribute của object (`self.color`, `self.brand`)
- Gọi method: `ten_object.ten_method()`

```python
class Car(object):  # (object) có cũng được không có cũng được ở Python 3
    def __init__(self, brand, color):
        self.brand = brand
        self.color = color

    def drive(self):
        print(f"The {self.color} {self.brand} is driving")

VinFast = Car('VinFast', 'red')

VinFast.drive()
```

```text title="Output"
The red VinFast is driving
```

:::note cần viết
- Chọn 1 ví dụ dùng xuyên suốt cả bài. Bản cũ có tới 4 cái Car, ToanTinTCTA, WorldCup, student
:::

---

## **IV. Vì sao cần `__init__`**

- **không có `__init__`**: object tạo ra trống trơn, phải tự gán attribute bằng tay cho từng object, dễ quên và dễ sai

```python
# KHÔNG có __init__
class ToanTinTCTA:
    pass
    # class này trống hoàn toàn, không tự gán giá trị gì hết

# giờ muốn tạo 2 người:
person1 = ToanTinTCTA()
person2 = ToanTinTCTA()
# phải tự gán giá trị bằng tay cho từng người, vì không có gì tự động cả
person1.name = "Hong Phuc"
person1.username = "kevinph4n"

person2.name = "Hung Dan"
person2.username = "hungdan"

print(person1.name)
```

```text title="Output"
Hong Phuc
```

- **có `__init__`**: truyền giá trị ngay lúc tạo object, gọn hơn và object nào cũng chắc chắn có đủ attribute

```python
# CÓ __init__
class ToanTinTCTA:
    def __init__(self, name, username):
        self.name = name
        self.username = username

person1 = ToanTinTCTA("Hong Phuc", "kevinph4n")
person2 = ToanTinTCTA("Hung Dan", "hungdan")

print(person1.name)
```

```text title="Output"
Hong Phuc
```

---

## **V. `self` là ai**

```python
class Car:
    def __init__(self, brand):
        self.brand = brand

    def drive(self):
        print(self.brand, "is driving")

my_car = Car("VinFast")
my_car.drive()
Car.drive(my_car)
```

```text title="Output"
VinFast is driving
VinFast is driving
```

:::note cần viết
- Hai dòng cuối ra y hệt nhau, từ đó giải thích `self`
:::

---

## **VI. Kế thừa (inheritance)**

- `class Con(Cha):` nghĩa là class con **kế thừa** class cha: con có sẵn mọi attribute và method của cha, rồi thêm của riêng nó

```python
class Athlete:
    def __init__(self, name):
        self.name = name

    def run(self):
        print(self.name, "is running")

class Footballer(Athlete):
    def kick(self):
        print(self.name, "kicks the ball")

messi = Footballer("Messi")
messi.run()
messi.kick()
print(isinstance(messi, Athlete))
```

```text title="Output"
Messi is running
Messi kicks the ball
True
```

:::note cần viết
- Chỉ kế thừa khi con thật sự là một loại của cha. Cho 1 ví dụ kế thừa sai
- Khi nào không cần class, chỉ cần hàm và dict?
:::

---

## **VII. Lỗi hay gặp**

### **1/ Quên `self`**

```python
class Car:
    def drive():
        print("a")

Car().drive()
```

```text title="Thông báo lỗi"
Traceback (most recent call last):
  File "bai.py", line 5, in <module>
    Car().drive()
    ~~~~~~~~~~~^^
TypeError: Car.drive() takes 0 positional arguments but 1 was given
```

### **2/ Để list ngoài `__init__`**

```python
class Lop:
    ds = []

a = Lop()
b = Lop()
a.ds.append("An")
print(b.ds)
```

```text title="Output"
['An']
```

### **3/ Quên `self.` khi gán**

```python
class Car:
    def __init__(self, brand):
        brand = brand

print(Car("VinFast").brand)
```

```text title="Thông báo lỗi"
Traceback (most recent call last):
  File "bai.py", line 5, in <module>
    print(Car("VinFast").brand)
          ^^^^^^^^^^^^^^^^^^^^
AttributeError: 'Car' object has no attribute 'brand'
```

:::note cần viết
- Giải thích và sửa từng lỗi
:::

---

## **VIII. Bài mẫu**

***Đề: class `TaiKhoan` có nạp tiền, rút tiền, xem số dư. Rút quá số dư thì báo lỗi.***

***Ý tưởng và code:***

:::note cần viết
- Viết ý tưởng bằng lời trước, rồi mới tới code
:::

***Test:***

- Nạp `100`, rút `30`, số dư `70`
- Rút `500` thì `raise ValueError`, số dư giữ nguyên `70`

---

## **Bài tự luyện**

***Bài 1: đoán output của đoạn code sau.***

```python
class A:
    def __init__(self, x):
        self.x = x

a = A(1)
b = a
b.x = 5
print(a.x)
```

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 2: thêm method `__str__` cho class `TaiKhoan` để `print(tk)` ra chữ dễ đọc.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 3: class `HinhChuNhat` có `dien_tich()` và `chu_vi()`, class `HinhVuong` kế thừa từ nó.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

***Bài 4: class `LopHoc` chứa danh sách sinh viên, có thêm, xóa, tìm bạn điểm cao nhất.***

<details>
<summary>Xem lời giải</summary>

Chưa viết.

</details>

---

## **Tham khảo**

- [Python Docs, Classes](https://docs.python.org/3/tutorial/classes.html)
- [Think Python, chương 14, Classes and Functions](https://allendowney.github.io/ThinkPython/chap14.html)
- [Think Python, chương 15, Classes and Methods](https://allendowney.github.io/ThinkPython/chap15.html)
- [Think Python, chương 17, Inheritance](https://allendowney.github.io/ThinkPython/chap17.html)
- [CS50P, tuần 8, Object-Oriented Programming](https://cs50.harvard.edu/python/weeks/8/)
