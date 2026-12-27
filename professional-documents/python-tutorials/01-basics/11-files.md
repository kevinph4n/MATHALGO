---
id: reading-files-Open
slug: /python-tutorials/reading-files-Open
title: "(Lập Trình Python) Đọc và Ghi File"
sidebar_label: "(Lập Trình Python) Đọc và Ghi File"
sidebar_position: 11
description: "open() và các mode đọc, ghi; Câu lệnh with; .write(), .read(), .readlines()"
---
---
## **I. File object**

- `open(ten_file, mode)` mở file và trả về một **file object** để đọc / ghi
- Các mode hay dùng:
  - `'r'`: đọc (mặc định). File không tồn tại thì báo lỗi
  - `'w'`: ghi. File chưa có thì tạo mới, **có rồi thì xóa sạch nội dung cũ** rồi ghi lại từ đầu
  - `'a'`: ghi nối tiếp vào cuối file, giữ nguyên nội dung cũ
- `with open(...) as f:` tự **đóng file** khi ra khỏi khối `with`, kể cả khi có lỗi, nên luôn dùng cách này
- Mỗi ví dụ dưới đây đều tự tạo file `text1.txt` nằm cạnh file code, nên chạy riêng từng cái được

```python
# ghi nội dung
with open('text1.txt', 'w') as file1:
    file1.write("this is kevin \n kevinph4n")
```

- `.write()` ghi string vào file, **không tự xuống dòng**, muốn xuống dòng thì tự thêm `\n`
- `.read()` đọc **toàn bộ** nội dung file thành 1 string

```python
# tạo file trước
with open('text1.txt', 'w') as file1:
    file1.write("aaaaaa")

# đọc nội dung
with open('text1.txt', 'r') as file:
    file_stuff = file.read()
    print(file_stuff)
```

```text title="Output"
aaaaaa
```

- Ghi nhiều dòng: lặp qua list, mỗi dòng nối thêm `'\n'` ở cuối
- Ngoài `.read()` còn có `.readlines()`: đọc ra list, mỗi phần tử là 1 dòng

```python
# ghi nhiều dòng bằng list và vòng lặp
lines = ['Line 1', ' Line 2', 'Line 3']

with open('text1.txt', 'w') as file1:
    for line in lines:
        file1.write(line + '\n')

# -> nội dung trong file: Line 1 \n Line 2 \n Line 3
with open('text1.txt', 'r') as file1:
    print(file1.read())
```

```text title="Output"
Line 1
 Line 2
Line 3
```

- Dòng 2 thụt vào 1 ô vì string `' Line 2'` có sẵn dấu cách ở đầu
