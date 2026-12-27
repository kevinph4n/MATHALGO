---
id: objects-classes
slug: /python-tutorials/objects-classes
title: "(Lập Trình Python) Object và Class (OOP Cơ Bản)"
sidebar_label: "(Lập Trình Python) Object và Class"
sidebar_position: 14
description: "Object, kiểu (type) và method; Class, __init__ và self; Kế thừa (inheritance)"
---
---
- Mọi object trong Python đều có **một kiểu (type), cách lưu dữ liệu bên trong (bản thiết kế), và một bộ thao tác để làm việc với object đó (method)**
- Một object là một **instance** (thực thể) của một **type** cụ thể
- Ví dụ: Type 1 có Object 1, Object 2,...

## **I. Object**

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

## **II. Class**

### **1/ Định nghĩa class**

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

## **III. Thêm ví dụ (OOP trung cấp)**

- In ra một class thì thấy `<class '__main__.TenClass'>`: `__main__` nghĩa là class được định nghĩa ngay trong file đang chạy

```python
# Class
class WorldCup:
    pass

print(WorldCup)
```

```text title="Output"
<class '__main__.WorldCup'>
```

- `WorldCup()` tạo ra 1 object; `type(Messi).__name__` lấy tên class của object đó

```python
# Object
class WorldCup:
    pass

Messi = WorldCup()
print(type(Messi).__name__)
```

```text title="Output"
WorldCup
```

- Attribute gắn với object qua `self.ten = gia_tri` trong `__init__`, đọc lại bằng `object.ten`

```python
# biến gắn với object
class WorldCup_0:
    def __init__(self, full_name, won_the_wc, has_a_wife):
        self.full_name = full_name
        self.won_the_wc = won_the_wc
        self.has_a_wife = has_a_wife

messi = WorldCup_0("Lionel Messi", "Yes", "1 Wife")
print(messi.full_name)
print(messi.won_the_wc)
print(messi.has_a_wife)
```

```text title="Output"
Lionel Messi
Yes
1 Wife
```

- Class không có `__init__` vẫn có method được, như `trash_talk()` dưới đây

```python
class WorldCup_1:
    def trash_talk(self):  # method
        print("I have money!")

messi = WorldCup_1()
messi.trash_talk()
```

```text title="Output"
I have money!
```

### **1/ Kế thừa (inheritance)**

- `class Con(Cha):` nghĩa là class con **kế thừa** class cha: con có sẵn mọi attribute và method của cha, rồi thêm của riêng nó
- `issubclass(Con, Cha)` kiểm tra quan hệ kế thừa, trả về `True` / `False`

```python
# Kế thừa: class con kế thừa từ class cha

class Athlete:
    pass

class Fighter(Athlete):  # kế thừa
    pass

print(issubclass(Fighter, Athlete))
```

```text title="Output"
True
```

- `Footballer` không tự viết method `height()` nhưng vẫn gọi được, vì nó kế thừa từ `WorldCup_2`

```python
# ví dụ dùng kế thừa

class WorldCup_2:

    def height(self, height):
        # đổi chiều cao thành nhóm chiều cao
        return "Short"

# class Footballer kế thừa từ WorldCup_2
class Footballer(WorldCup_2):

    def __init__(self, name):
        self.name = name

    def print_name(self):
        print(self.name)

footballer = Footballer("Messi")
print(footballer.height(160))
footballer.print_name()
```

```text title="Output"
Short
Messi
```

- Mỗi object giữ dữ liệu riêng của nó: `HungDan` và `HongPhuc` cùng class `student` nhưng `age`, `GPA` khác nhau

```python
class student:
    def __init__(self, name, age, GPA):
        self.GPA = GPA
        self.name = name
        self.age = age

HungDan = student("Hung Dan", 21, 4.0)
HongPhuc = student("Hong Phuc", 18, 4.0)

print("HongPhuc's age: ", HongPhuc.age)
print("HungDan's GPA: ", HungDan.GPA)
```

```text title="Output"
HongPhuc's age:  18
HungDan's GPA:  4.0
```
