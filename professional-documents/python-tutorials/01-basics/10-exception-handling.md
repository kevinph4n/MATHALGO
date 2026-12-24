---
id: exception-handling
slug: /python-tutorials/exception-handling
title: "(Lập Trình Python) Xử Lý Ngoại Lệ (Exception)"
sidebar_label: "(Lập Trình Python) Xử Lý Ngoại Lệ (Exception)"
sidebar_position: 10
description: "Exception là gì; try, except, else, finally"
---
---
## **I. Xử lý ngoại lệ**

- Exception (ngoại lệ) là lỗi xảy ra **lúc chương trình đang chạy**, ví dụ chia cho 0, mở file không có, đổi `"abc"` sang số,...
- Không xử lý thì chương trình dừng luôn và in lỗi ra; xử lý thì mình tự quyết định làm gì khi có lỗi, chương trình chạy tiếp được

### **1/ `try...except...else...finally`**

- `try`: bỏ đoạn code **có thể bị lỗi** vào đây
- `except LoaiLoi`: chỉ chạy khi `try` bị **đúng loại lỗi đó**
- `else`: chỉ chạy khi `try` **không có lỗi nào**
- `finally`: **lúc nào cũng chạy**, có lỗi hay không cũng vậy. Hay dùng để dọn dẹp (đóng file, ngắt kết nối,...)
- Nên ghi rõ loại lỗi (`except OSError`, `except ZeroDivisionError`) thay vì `except:` trống trơn, để không vô tình nuốt luôn mấy lỗi khác

```python
openApplication = None
try:
    openApplication = open('myApplication.txt', 'w')
    openApplication.write('My application for this lesson')

except OSError:
    print('Unable to open the application')

else:
    print('I dont even know at this point')

finally:
    if openApplication:
        openApplication.close()
    print('Application closed')
```

```text title="Output"
I dont even know at this point
Application closed
```

- Mở và ghi file thành công nên **không** có lỗi: `except` bị bỏ qua, `else` chạy, rồi `finally` đóng file

```python
# dùng try - except: thử chia cho 0
try:
    # thử lấy 10 chia 0
    result = 10 / 0
except ZeroDivisionError:
    # bắt lỗi ZeroDivisionError và in ra thông báo
    print("Error: Cannot divide by zero")
# dòng này luôn chạy, dù trước đó có lỗi hay không
print("outside of try and except block")
```

```text title="Output"
Error: Cannot divide by zero
outside of try and except block
```

- Chia cho 0 gây ra `ZeroDivisionError`, nhảy vào `except`; nhờ lỗi đã được xử lý nên chương trình không dừng, dòng `print` cuối vẫn chạy
