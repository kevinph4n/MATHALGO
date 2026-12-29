# Khung viết lại phần Python Cơ Bản

File này chỉ là khung. Chỗ nào ghi "tự trả lời" là chỗ m phải tìm hiểu rồi viết bằng lời của m.

## 1. Khác nhau giữa note và bài học

| Note (hiện tại) | Bài học (muốn tới) |
|---|---|
| Mỗi mục là tên một hàm: `.upper()`, `.find()` | Mỗi mục là một việc cần làm: tìm chữ trong chuỗi |
| Nói nó làm gì | Nói vì sao cần, nó chạy ra sao, sai thì thấy gì |
| Ví dụ chạy đúng | Có cả ví dụ chạy sai và cách sửa |
| Người viết đọc lại thì hiểu | Người chưa biết gì đọc lần đầu cũng hiểu |

Cách thử nhanh: đưa bài cho một bạn chưa học Python, không giải thích thêm. Bạn đó làm được bài tự luyện thì bài đạt.

## 2. Khung chung cho mỗi bài

Giữ đúng kiểu trình bày của khóa C (I, 1/, ***ví dụ***, `<details>`).

````md
---
id: (giữ nguyên id cũ)
slug: (giữ nguyên slug cũ)
title: "(Lập Trình Python) ..."
sidebar_position: ...
description: "..."
---
---
## **I. Vấn đề**
2 tới 4 câu. Một tình huống mà kiến thức bài trước làm được nhưng rất cực.

## **II. Ý tưởng**
Một ý duy nhất, nói bằng lời thường. Có hình hoặc bảng chạy từng bước.

## **III. Cách dùng**
### **1/ Mẫu nhỏ nhất**
Code ngắn nhất chạy được, giải thích từng dòng.
### **2/ Các trường hợp hay gặp**
Tối đa 4 cái, xếp từ dễ tới khó.

## **IV. Lỗi hay gặp**
Code sai, thông báo lỗi thật, vì sao, sửa thế nào. 2 tới 4 lỗi.

## **V. Bài mẫu**
***Đề*** rồi ***Ý tưởng*** rồi code rồi ***Test***

## **VI. Bảng tra**
Các hàm lặt vặt còn lại gom vào 1 bảng.

## **Bài tự luyện**
Bài 1 đoán output
Bài 2 tìm và sửa lỗi
Bài 3 viết code
Bài 4 khó hơn, ghép với bài cũ
````

Bảng chạy từng bước là thứ đáng làm nhất, ví dụ với `for x in [3, 5]: tong = tong + x`

| Vòng | x | tong trước | tong sau |
|---|---|---|---|
| 1 | 3 | 0 | 3 |
| 2 | 5 | 3 | 8 |

## 3. Một sợi chỉ xuyên suốt cả khóa

Mục lục khóa hứa giúp người đọc "hiểu được bản chất". Ý nên lặp lại từ bài đầu tới bài cuối là

> Biến là một cái nhãn dán vào object. Object có loại sửa được, có loại không.

Nó giải thích được gần hết mấy chỗ khó: vì sao `.upper()` không đổi chuỗi gốc, vì sao `b = a` rồi sửa `b` mà `a` cũng đổi, vì sao list không làm key của dict được, vì sao hàm sửa được list truyền vào.

## 4. Thứ tự bài

Hồi đầu t đếm 17, giờ thành 18 vì File và CSV/JSON/API để riêng, hai bài này đã có link riêng sẵn.

| Bài | Tên | File trong repo | Tình trạng |
|---|---|---|---|
| 1 | Chạy Python và đọc lỗi | tạo mới | Mới |
| 2 | Biến, kiểu dữ liệu, nhập xuất | `01-variables-types.md` | Nháp |
| 3 | Chuỗi | `02-strings.md` | Viết lại |
| 4 | Điều kiện | `03-conditions-branching.md` | Viết lại |
| 5 | Vòng lặp | `04-loops.md` | Viết lại |
| 6 | List và Tuple | `05-lists-tuples.md` | Viết lại |
| 7 | Dictionary | `07-dictionaries.md` | Viết lại |
| 8 | Set | `06-sets.md` | Viết lại |
| 9 | Comprehension, chọn cấu trúc | `08-comprehensions.md` | Nháp |
| 10 | Hàm | `09-functions.md` | Viết lại |
| 11 | Lambda và đệ quy | tạo mới | Mới |
| 12 | Exception | `10-exception-handling.md` | Viết lại |
| 13 | Debug và assert | tạo mới | Mới |
| 14 | Module, pip, venv | `12-modules-packages.md` | Nháp |
| 15 | File | `11-files.md` | Viết lại |
| 16 | CSV, JSON, API | `13-csv-json-apis.md` | Nháp |
| 17 | Object và Class | `14-objects-classes.md` | Viết lại |
| 18 | Dự án cuối khóa | tạo mới | Mới |

Đổi thứ tự chỉ cần sửa `sidebar_position`, không cần đổi tên file. Đừng đổi `id` và `slug`, đổi là hỏng link cũ.

## 5. Cách dùng nguồn

| Nguồn | Dùng để |
|---|---|
| [Python Tutorial](https://docs.python.org/3/tutorial/index.html) và [FAQ](https://docs.python.org/3/faq/programming.html) | Kiểm tra cho đúng, đọc cuối cùng |
| [Think Python, bản 3](https://allendowney.github.io/ThinkPython/) | Hiểu ý tưởng, đọc đầu tiên |
| [Automate the Boring Stuff, bản 3](https://automatetheboringstuff.com/3e) | Lấy cảm hứng ví dụ đời thường |
| [CS50P](https://cs50.harvard.edu/python) | Xem người ta dẫn dắt một bài ra sao |
| [Python Tutor](https://pythontutor.com/) | Xem code chạy từng bước, vẽ lại thành hình |

Quy trình cho mỗi bài

1. Đọc 2 nguồn, không ghi chép
2. Đóng hết tab, trả lời phần "Tự trả lời" bằng lời của m
3. Viết bài từ mấy câu trả lời đó, tự nghĩ ví dụ
4. Mở docs kiểm tra lại, chạy hết mọi đoạn code
5. Cuối bài ghi mục Tham khảo

Không dịch lại đoạn văn, không chép bài tập. Think Python và Automate để giấy phép CC BY-NC-SA 4.0, tức là chép hay dịch thì phải ghi công, không được dùng để kiếm tiền, và bản của mình cũng phải theo giấy phép đó. Đọc hiểu rồi tự viết thì không vướng.

## 6. Khung từng bài

### Bài 1. Chạy Python và đọc thông báo lỗi (mới)
- **Vấn đề**: chép y code trên mạng, bấm chạy, ra một đống chữ đỏ. Đọc từ đâu?
- **Hướng đi**: bài này không dạy cú pháp gì ngoài `print`. Mục tiêu là hết sợ chữ đỏ. Phần cài đặt dẫn link qua Hành Trang Developer, đừng viết lại
- **Các mục**
  1. Python chạy từng dòng từ trên xuống. Chạy file khác gõ thẳng vào `>>>` chỗ nào
  2. Ba loại lỗi, làm thành bảng
     - Sai cú pháp: không dòng nào được chạy
     - Lỗi lúc chạy: chạy tới dòng đó mới dừng, các dòng trước đã in ra rồi
     - Sai logic: không báo gì hết, chỉ ra kết quả sai
  3. Cách đọc: dòng cuối nói lỗi gì, dòng có `line` nói ở đâu, dấu `^` chỉ chỗ nghi ngờ
  4. Bốn lỗi gặp trong tuần đầu
- **Tự trả lời**
  - File có dòng 1 in `a`, dòng 2 chia cho 0. Màn hình có chữ `a` không? Đổi dòng 2 thành sai cú pháp thì sao?
  - Vì sao dấu `^` đôi khi không nằm đúng chỗ sai?
- **Lỗi hay gặp** (đã chạy thử trên Python 3.13)
  - `pirnt("hi")` ra `NameError`, Python còn gợi ý `Did you mean: 'print'?`
  - Quên đóng ngoặc ra `SyntaxError: '(' was never closed`
  - Quên thụt lề sau `if` ra `IndentationError`
  - Đứng sai thư mục ra `can't open file`
- **Bài mẫu**: đưa 1 file 6 dòng có 3 lỗi, sửa từng lỗi một, mỗi lần chụp lại thông báo
- **Bài tự luyện**
  1. Nhìn thông báo, đoán lỗi ở dòng nào
  2. Cho 4 đoạn code hỏng, ghép với 4 tên lỗi
  3. Tự cố tình gây ra 5 lỗi khác nhau, ghi lại vào bảng
  4. Tìm một đoạn chạy được mà ra kết quả sai
- **Nguồn đọc**: [Docs, Interpreter](https://docs.python.org/3/tutorial/interpreter.html), [Docs, Syntax errors](https://docs.python.org/3/tutorial/errors.html#syntax-errors), [Think Python 1](https://allendowney.github.io/ThinkPython/chap01.html), [Automate 1](https://automatetheboringstuff.com/3e/chapter1.html)

### Bài 2. Biến, kiểu dữ liệu, nhập xuất (đang nháp)
- **Vấn đề**: tính tiền trà sữa cho 3 người, giá đổi thì phải sửa số ở mấy chỗ?
- **Hướng đi**: dạy "biến là cái nhãn" ngay từ đây, vẽ hình nhãn và object. Đừng nói "biến là cái hộp", tới bài List sẽ phải sửa lại lời
- **Các mục**
  1. Gán giá trị, đặt tên biến
  2. Bốn kiểu `int`, `float`, `str`, `bool`, xem bằng `type()`. `None` nhắc 1 câu
  3. Phép tính, nhấn vào `/`, `//`, `%`
  4. `input()` và ép kiểu
  5. f-string, làm tròn khi in bằng `{x:.2f}`
- **Tự trả lời**
  - `x = 5` rồi `x = x + 1`, vế nào chạy trước?
  - Vì sao `input()` luôn trả về chuỗi?
  - Vì sao `0.1 + 0.2` ra `0.30000000000000004`?
  - `-7 // 2` ra `-4` chứ không phải `-3`, vì sao?
- **Lỗi hay gặp**
  - Lấy `input()` cộng với số ra `TypeError`
  - `int("3.5")` ra `ValueError`
  - `"3" * 2` ra `33`, không báo lỗi gì
- **Bài mẫu**: nhập số phút, in dạng `h:mm`
- **Bài tự luyện**
  1. Đoán output của 3 dòng có `/`, `//`, `%`
  2. Sửa chương trình cộng 2 số mà ra `23` thay vì `5`
  3. Chia tiền ăn cho n người, in tiền mỗi người và tiền lẻ còn dư
  4. Nhập số giây, in ra ngày, giờ, phút, giây
- **Nguồn đọc**: [Docs, Numbers](https://docs.python.org/3/tutorial/introduction.html#numbers), [Docs, f-string](https://docs.python.org/3/tutorial/inputoutput.html#formatted-string-literals), [Docs, Số thực](https://docs.python.org/3/tutorial/floatingpoint.html), [Think Python 2](https://allendowney.github.io/ThinkPython/chap02.html), [CS50P tuần 0](https://cs50.harvard.edu/python/weeks/0/)

### Bài 3. Chuỗi
- **Vấn đề**: người dùng gõ `"  kEVIN phan "`, muốn in ra `Kevin Phan`
- **Tự trả lời**
  - Index đếm từ 0 thì `s[a:b]` có mấy ký tự? Vì sao không lấy `b` lại tiện?
  - Vì sao gọi `s.upper()` xong mà `s` vẫn như cũ?
- **Sửa**
  - Thêm index, index âm và slicing. Bài tự luyện số 3 hỏi `Name[-1]` mà bài chưa dạy
  - Mở đầu bằng index, dời `\n` `\t` `\\` xuống cuối
  - Thêm `.strip()`. `.split()` cứ để ở bài List vì nó trả về list
  - `.title()` cho vào bảng tra
- **Lỗi hay gặp**
  - `s[0] = "K"` ra `TypeError`
  - `"Phan"[10]` ra `IndexError`, còn `"Phan"[1:10]` thì không lỗi
- **Bài mẫu**: kiểm tra chuỗi đối xứng, bỏ qua hoa thường và dấu cách
- **Nguồn đọc**: [Docs, Text](https://docs.python.org/3/tutorial/introduction.html#text), [Think Python 8](https://allendowney.github.io/ThinkPython/chap08.html), [Automate 8](https://automatetheboringstuff.com/3e/chapter8.html)

### Bài 4. Điều kiện
- **Vấn đề**: xếp loại học lực theo điểm
- **Tự trả lời**
  - Khi nào dùng `if / elif`, khi nào dùng nhiều `if` rời?
  - `A and B` mà A sai thì Python có chạy B không? Lợi dụng được gì?
  - Những giá trị nào bị coi là sai khi đứng trong `if`?
- **Giữ**: bảng chân trị của `and`, `or`. Thêm ví dụ cho `not`
- **Lỗi hay gặp**
  - `if x == "a" or "c":` luôn đúng. Không báo lỗi nên rất khó thấy
  - Xếp sai thứ tự `elif`, 9 điểm mà ra Trung bình
- **Bài mẫu**: năm nhuận
- **Nguồn đọc**: [Docs, if](https://docs.python.org/3/tutorial/controlflow.html#if-statements), [Think Python 5](https://allendowney.github.io/ThinkPython/chap05.html), [Automate 2](https://automatetheboringstuff.com/3e/chapter2.html), [CS50P tuần 1](https://cs50.harvard.edu/python/weeks/1/)

### Bài 5. Vòng lặp
- **Vấn đề**: in bảng cửu chương mà không gõ 10 dòng `print`
- **Tự trả lời**
  - Vì sao `range(5)` không có số 5?
  - Khi nào dùng `for`, khi nào dùng `while`?
  - Hai vòng lặp lồng nhau thì khối bên trong chạy mấy lần?
- **Sửa**
  - Ví dụ đầu dùng `range` và chuỗi, bỏ ví dụ dùng list vì chưa học
  - Thêm `break`, `continue`, vòng lặp lồng nhau. Bài hiện tại chưa có
  - Dời ví dụ `colors` với `.append()` sang bài List
- **Lỗi hay gặp**
  - Quên cập nhật biến trong `while`, chạy hoài. Chỉ luôn cách dừng là Ctrl + C
  - Đặt `tong = 0` bên trong vòng lặp
- **Bài mẫu**: đoán số, máy trả lời lớn hơn hay nhỏ hơn. Số bí mật gán sẵn trong code, vì `random` tới bài 14 mới học
- **Nguồn đọc**: [Docs, for, range, break](https://docs.python.org/3/tutorial/controlflow.html#for-statements), [Think Python 7](https://allendowney.github.io/ThinkPython/chap07.html), [Automate 3](https://automatetheboringstuff.com/3e/chapter3.html), [CS50P tuần 2](https://cs50.harvard.edu/python/weeks/2/)

### Bài 6. List và Tuple
- **Vấn đề**: lưu điểm của 40 bạn, không lẽ tạo 40 biến?
- **Tự trả lời**
  - `b = a` rồi `b.append(3)`, in `a` ra gì? Vẽ hình hai nhãn trỏ vào một list
  - Khi nào dùng tuple thay vì list?
- **Sửa**
  - List lên trước. Tuple rút gọn còn "list không sửa được", thêm unpacking `a, b = b, a`
  - Phần `.copy()` viết kỹ lại, cho thấy lỗi trước rồi mới đưa ra cách sửa
  - `min`, `max`, `sum`, `len`, `sorted` gom vào bảng tra. Hiện bị lặp ở cả bài Tuple và bài Hàm
  - Thêm `.pop()`, `.insert()`, `.remove()`, và `.join()` đi cặp với `.split()`
- **Lỗi hay gặp**
  - `a = a.sort()` làm `a` thành `None`
  - Vừa lặp vừa xóa, `[1, 2, 2, 3]` xóa số 2 mà còn sót `[1, 2, 3]`
  - `(5)` là số, `(5,)` mới là tuple
  - Nâng cao: `[[0] * 2] * 2` rồi sửa 1 ô thì cả cột đổi
- **Bài mẫu**: nhập điểm tới khi gõ `0`, in trung bình, cao nhất, thấp nhất
- **Nguồn đọc**: [Docs, Lists](https://docs.python.org/3/tutorial/datastructures.html#more-on-lists), [Think Python 9](https://allendowney.github.io/ThinkPython/chap09.html), [Think Python 11](https://allendowney.github.io/ThinkPython/chap11.html), [FAQ, sửa y mà x cũng đổi](https://docs.python.org/3/faq/programming.html#why-did-changing-list-y-also-change-list-x), [FAQ, list nhiều chiều](https://docs.python.org/3/faq/programming.html#how-do-i-create-a-multidimensional-list)

### Bài 7. Dictionary
- **Vấn đề**: có tên, muốn tra ra số điện thoại. Dùng 2 list thì phải dò từng người
- **Tự trả lời**
  - Vì sao tra key trong dict nhanh hơn dò list? Tìm hiểu từ khóa hash table, viết lại trong 3 câu
  - Vì sao list không làm key được?
- **Sửa**
  - Thêm `.get()`, ví dụ chạy được của `.items()`, và mẫu đếm tần suất. Đây là 3 thứ dùng nhiều nhất mà bài thiếu
  - `.keys()` và `.values()` cho vào bảng tra
- **Lỗi hay gặp**
  - `d["b"]` không có key ra `KeyError`, dùng `d.get("b", 0)`
  - Xóa key trong lúc lặp ra `RuntimeError`
- **Bài mẫu**: đếm số lần xuất hiện của từng từ trong câu
- **Nguồn đọc**: [Docs, Dictionaries](https://docs.python.org/3/tutorial/datastructures.html#dictionaries), [Think Python 10](https://allendowney.github.io/ThinkPython/chap10.html), [Automate 7](https://automatetheboringstuff.com/3e/chapter7.html)

### Bài 8. Set
- **Vấn đề**: hai lớp có danh sách riêng, tìm bạn học cả hai lớp
- **Tự trả lời**: vì sao `x in set` nhanh hơn `x in list`? Đo thử bằng `time` với 1 triệu phần tử rồi ghi số của máy m vào bài
- **Sửa**: thêm hình 2 vòng tròn cho giao, hợp, hiệu. Thêm ví dụ cho `-`
- **Lỗi hay gặp**
  - `{}` là dict rỗng, set rỗng là `set()`
  - `{1, 2}[0]` ra `TypeError`
- **Bài mẫu**: tìm phần tử bị trùng trong list
- **Nguồn đọc**: [Docs, Sets](https://docs.python.org/3/tutorial/datastructures.html#sets)

### Bài 9. Comprehension và chọn cấu trúc dữ liệu
- **Vấn đề**: 4 dòng lọc số chẵn, viết còn 1 dòng được không?
- **Cách dạy**: để vòng `for` bình thường bên cạnh bản 1 dòng, chỉ từng mảnh chuyển đi đâu
- **Các mục**
  1. Biến `for` thành list comprehension
  2. Thêm `if` để lọc
  3. Dict và set comprehension
  4. `zip()`, `Counter`
  5. Bảng chọn cấu trúc dữ liệu
- **Tự trả lời**: khi nào không nên dùng comprehension?
- **Phần chọn cấu trúc**: 1 bảng, 3 câu hỏi. Có cần thứ tự? Có cho trùng? Tra theo cái gì?
- **Lưu ý**: `lambda` tới bài 11 mới học, nên ở đây dùng `key=len` hoặc một hàm có tên
- **Bài mẫu**: 3 từ dài nhất trong câu với `sorted(..., key=len)`
- **Nguồn đọc**: [Docs, List comprehensions](https://docs.python.org/3/tutorial/datastructures.html#list-comprehensions), [Docs, Looping techniques](https://docs.python.org/3/tutorial/datastructures.html#looping-techniques), [Docs, Sorting](https://docs.python.org/3/howto/sorting.html)

### Bài 10. Hàm
- **Vấn đề**: đoạn code tính điểm bị copy ra 3 chỗ, sửa công thức thì quên 1 chỗ
- **Tự trả lời**
  - `print` và `return` khác nhau chỗ nào? Đây là chỗ người mới kẹt nhiều nhất
  - Truyền list vào hàm rồi `.append()` trong hàm, bên ngoài có đổi không? Truyền số thì sao?
- **Sửa**
  - Mở đầu bằng hàm tự viết 1 dòng, ví dụ `f2(f1(1))` dời ra sau
  - Đừng đặt tham số tên `input`, nó che mất hàm `input()`. Bài Dictionary đang khuyên y vậy với `dict`
  - Bỏ phần `len`, `sum`, `sorted` vì đã nằm ở bài List
  - Thêm tham số mặc định và gọi theo tên `f(x, lam_tron=2)`
- **Lỗi hay gặp**
  - Quên `return`, nhận `None`
  - `n = n + 1` với biến global ra `UnboundLocalError`
  - Nâng cao: `def f(x, l=[])` thì list được dùng chung giữa các lần gọi
- **Bài mẫu**: tách bài đoán số ở bài 5 thành 3 hàm
- **Nguồn đọc**: [Docs, Functions](https://docs.python.org/3/tutorial/controlflow.html#defining-functions), [Think Python 3](https://allendowney.github.io/ThinkPython/chap03.html), [Think Python 6](https://allendowney.github.io/ThinkPython/chap06.html), [Automate 4](https://automatetheboringstuff.com/3e/chapter4.html), [FAQ, giá trị mặc định dùng chung](https://docs.python.org/3/faq/programming.html#why-are-default-values-shared-between-objects), [FAQ, UnboundLocalError](https://docs.python.org/3/faq/programming.html#why-am-i-getting-an-unboundlocalerror-when-the-variable-has-a-value)

### Bài 11. Lambda và đệ quy (mới)
- **Vấn đề**: danh sách `[("An", 7.5), ("Bình", 9)]`, muốn xếp theo điểm chứ không theo tên
- **Hướng đi**: hai phần tách hẳn nhau. Lambda dạy nhanh, chỉ gắn với `sorted`. Đệ quy dạy chậm, bắt buộc có hình từng lời gọi hàm
- **Các mục**
  1. Hàm cũng là một object, truyền vào hàm khác được. Dùng hàm có tên trước
  2. `lambda` là viết tắt của hàm một dòng đó
  3. Đệ quy cần 2 thứ: điểm dừng, và mỗi bước phải tiến gần điểm dừng
  4. Vẽ `tong([3, 5, 2])`: đi xuống tới list rỗng, rồi cộng ngược lên
  5. Khi nào vòng lặp tốt hơn đệ quy
- **Tự trả lời**
  - Vì sao viết `key=diem` chứ không viết `key=diem()`?
  - Mỗi lần gọi, biến `n` là cùng một biến hay biến riêng?
  - Tính `fib(30)` kiểu đệ quy thường tốn 2.692.537 lần gọi hàm. Vì sao nhiều vậy? Tự đếm lại bằng một biến đếm
- **Lỗi hay gặp**
  - Thiếu điểm dừng ra `RecursionError`. Mặc định Python giới hạn khoảng 1000 tầng
  - Quên `return` ở bước đệ quy, ra `TypeError` có chữ `NoneType`
- **Bài mẫu**: tính tổng các số trong list lồng nhau như `[1, [2, 3], [4, [5]]]`. Bài này dùng vòng lặp khó hơn hẳn, nên người học thấy đệ quy có ích
- **Bài tự luyện**
  1. Vẽ các lời gọi của `gt(4)`
  2. Sửa hàm đệ quy thiếu `return`
  3. Đếm số chữ số của một số nguyên bằng đệ quy
  4. Tháp Hà Nội, in từng bước với 3 đĩa
- **Nguồn đọc**: [Docs, Lambda](https://docs.python.org/3/tutorial/controlflow.html#lambda-expressions), [Docs, Sorting](https://docs.python.org/3/howto/sorting.html), [Think Python 5](https://allendowney.github.io/ThinkPython/chap05.html), [Think Python 6](https://allendowney.github.io/ThinkPython/chap06.html), vẽ hình bằng [Python Tutor](https://pythontutor.com/)

### Bài 12. Exception
- **Vấn đề**: người dùng gõ chữ vào ô nhập số, chương trình chết
- **Tự trả lời**: khi nào nên dùng `if`, khi nào nên dùng `try`?
- **Sửa**
  - Đưa ví dụ chia cho 0 lên trước, ví dụ có đủ `else` và `finally` ra sau
  - Thêm `except ValueError as e` và `raise`
- **Lỗi hay gặp**: `except:` trống nuốt luôn cả lỗi gõ sai tên biến
- **Bài mẫu**: hỏi lại tới khi người dùng nhập đúng số
- **Nguồn đọc**: [Docs, Exceptions](https://docs.python.org/3/tutorial/errors.html#handling-exceptions), [CS50P tuần 3](https://cs50.harvard.edu/python/weeks/3/)

### Bài 13. Debug và tự test bằng assert (mới)
- **Vấn đề**: chương trình chạy ngon, không báo lỗi, mà điểm trung bình ra sai
- **Hướng đi**: dạy một quy trình, không dạy mẹo. Cả bài đi theo đúng 1 con bug từ đầu tới cuối
- **Các mục**
  1. Quy trình 5 bước: làm lại được lỗi, thu nhỏ input, đoán, kiểm tra điều đã đoán, sửa rồi chạy lại
  2. `print` có tên biến bằng `f"{x=}"`, đặt ở giữa chương trình để biết sai ở nửa nào
  3. Debugger của VS Code: đặt breakpoint, chạy từng dòng, xem biến
  4. `assert` để giữ cho bug cũ không quay lại
  5. Nghĩ ra test: trường hợp thường, trường hợp biên, trường hợp rỗng
- **Tự trả lời**
  - Vì sao chỉ sửa một chỗ rồi chạy lại, không sửa 3 chỗ cùng lúc?
  - `assert` khác `if ... raise` chỗ nào? Khi nào không nên dùng `assert`? Tìm hiểu cờ `python -O`
- **Lỗi hay gặp**
  - `"10" < "9"` là `True` vì đang so chuỗi, nên xếp điểm bị loạn
  - Hàm trung bình qua hết test thường, tới list rỗng thì `ZeroDivisionError`
  - Test viết sai chứ code không sai
- **Bài mẫu**: hàm xếp loại học lực có 2 bug, tìm bằng `assert` ở đúng các mốc 5, 6.5, 8
- **Bài tự luyện**
  1. Cho hàm và 3 `assert`, đoán cái nào hỏng
  2. Tìm bug lệch một đơn vị trong vòng lặp
  3. Viết 5 `assert` cho hàm kiểm tra năm nhuận trước khi viết hàm
  4. Đổi hàm với một bạn, tìm input làm hỏng code của nhau
- **Nguồn đọc**: [Automate 5](https://automatetheboringstuff.com/3e/chapter5.html), [CS50P tuần 5](https://cs50.harvard.edu/python/weeks/5/), [Think Python 7](https://allendowney.github.io/ThinkPython/chap07.html), [Docs, assert](https://docs.python.org/3/reference/simple_stmts.html#the-assert-statement), [VS Code, Python debugging](https://code.visualstudio.com/docs/python/debugging)

### Bài 14. Module và pip
- **Vấn đề**: file code dài 500 dòng
- **Tự trả lời**: dòng `if __name__ == "__main__":` để làm gì? Thử bỏ nó đi rồi import xem
- **Các mục**
  1. `import x`, `from x import y`, `as`
  2. Tự tách file, `if __name__ == "__main__":`
  3. Bốn thư viện chuẩn đáng biết: `math`, `random`, `datetime`, `collections`
  4. `venv` rồi mới `pip install`, lưu lại bằng `requirements.txt`
- **Lỗi hay gặp**
  - Đặt tên file là `random.py` rồi `import random`
  - Cài pip rồi mà import vẫn báo `ModuleNotFoundError`, do khác bản Python
- **Bài mẫu**: `utils.py` và `main.py`
- **Nguồn đọc**: [Docs, Modules](https://docs.python.org/3/tutorial/modules.html), [Docs, venv và pip](https://docs.python.org/3/tutorial/venv.html), [Docs, Thư viện chuẩn](https://docs.python.org/3/tutorial/stdlib.html), [CS50P tuần 4](https://cs50.harvard.edu/python/weeks/4/)

### Bài 15. File
- **Vấn đề**: tắt chương trình là mất hết điểm vừa nhập
- **Tự trả lời**: vì sao cần đóng file? `with` lo giùm việc gì?
- **Sửa**
  - Mọi `open()` thêm `encoding="utf-8"`. Thiếu nó thì tiếng Việt trên Windows dễ lỗi hoặc ra chữ rác
  - Thêm cách lặp thẳng `for dong in f:`
  - Nói về đường dẫn, vì sao file nằm ngay đó mà vẫn báo không thấy
- **Lỗi hay gặp**
  - `FileNotFoundError`
  - Mở bằng `'w'` là mất sạch nội dung cũ
- **Bài mẫu**: sổ ghi chú, mỗi lần chạy thêm 1 dòng
- **Nguồn đọc**: [Docs, Files](https://docs.python.org/3/tutorial/inputoutput.html#reading-and-writing-files), [Automate 10](https://automatetheboringstuff.com/3e/chapter10.html), [CS50P tuần 6](https://cs50.harvard.edu/python/weeks/6/)

### Bài 16. CSV, JSON, API
- **Vấn đề**: file điểm từ Excel, tính trung bình cả lớp
- **Tự trả lời**: JSON khác dict chỗ nào?
- **Lỗi hay gặp**
  - `json.dumps` ra `Ph\u00fac`, thêm `ensure_ascii=False`
  - Số đọc từ CSV là chuỗi, cộng là dính nhau
- **Các mục**
  1. CSV là chữ cách nhau bằng dấu phẩy. Đọc bằng `csv.DictReader`, mỗi dòng thành một dict
  2. JSON đổi qua lại với dict và list. `load`, `dump` làm với file, `loads`, `dumps` làm với chuỗi
  3. API là gửi địa chỉ, nhận JSON. Luôn đặt `timeout` và kiểm tra mã trả về
  4. Gộp lại: gọi API, lọc, ghi ra CSV
- **Tự trả lời thêm**: mã 200, 404, 500 nghĩa là gì? API sập thì chương trình nên làm gì?
- **Bài mẫu**: đọc CSV điểm, ghi file mới có thêm cột trung bình
- **Nguồn đọc**: [Docs, json](https://docs.python.org/3/tutorial/inputoutput.html#saving-structured-data-with-json), [Docs, csv](https://docs.python.org/3/library/csv.html), [Automate 18](https://automatetheboringstuff.com/3e/chapter18.html), [Requests](https://requests.readthedocs.io/)

### Bài 17. Object và Class
- **Vấn đề**: mỗi sinh viên có tên, tuổi, điểm và vài việc hay làm. Dùng dict thì hàm nằm rải rác
- **Tự trả lời**
  - `self` là ai? Viết `a.drive()` thành `Car.drive(a)` rồi chạy thử cả hai
  - Khi nào không cần class?
- **Sửa**
  - Chọn 1 ví dụ dùng xuyên suốt, hiện có Car, ToanTinTCTA, WorldCup, student
  - Phần không có `__init__` giữ lại, nó cho thấy vấn đề rất tốt
  - `height(160)` luôn trả về `"Short"` dù truyền gì, thay ví dụ khác
  - Kế thừa rút ngắn, chỉ dạy khi con thật sự là một loại của cha
- **Lỗi hay gặp**
  - Quên `self`, ra `takes 0 positional arguments but 1 was given`
  - Để list ngoài `__init__` thì mọi object dùng chung list đó
- **Bài mẫu**: tài khoản ngân hàng có nạp, rút, không cho rút quá số dư
- **Nguồn đọc**: [Docs, Classes](https://docs.python.org/3/tutorial/classes.html), [Think Python 14](https://allendowney.github.io/ThinkPython/chap14.html), [Think Python 15](https://allendowney.github.io/ThinkPython/chap15.html), [Think Python 17](https://allendowney.github.io/ThinkPython/chap17.html), [CS50P tuần 8](https://cs50.harvard.edu/python/weeks/8/)

### Bài 18. Dự án cuối khóa: Sổ chi tiêu (mới)
- **Vấn đề**: tự làm một chương trình từ file trắng, không có ai cho sẵn khung
- **Hướng đi**: bài này không đưa code hoàn chỉnh ngay. Đưa yêu cầu và từng mốc, mỗi mốc chạy được rồi mới qua mốc sau. Lời giải để trong `<details>`
- **Chương trình làm gì**: chạy trên terminal, thêm khoản chi, xem danh sách, tổng theo loại, lưu lại sau khi tắt

| Mốc | Làm được gì | Dùng bài |
|---|---|---|
| 1 | Hiện menu, chọn số, gõ 0 để thoát | 2, 4, 5 |
| 2 | Thêm và xem khoản chi, mỗi khoản là một dict trong list | 3, 6, 7 |
| 3 | Tách thành hàm, nhập sai số không chết chương trình | 10, 12 |
| 4 | Lưu và đọc lại bằng JSON | 15, 16 |
| 5 | Tổng theo loại, xếp từ nhiều tới ít, có `assert` cho hàm tính tổng | 9, 11, 13 |
| 6 | Làm thêm: tách file, đổi khoản chi thành class, xuất CSV | 14, 16, 17 |

- **Tự trả lời**
  - Vì sao hàm tính tổng nên `return` chứ không `print`?
  - File JSON chưa có ở lần chạy đầu thì sao?
  - Lưu tiền bằng `int` hay `float`? Vì sao?
- **Tự chấm**: chạy lại không mất dữ liệu, gõ bậy không chết, mỗi hàm làm một việc, có ít nhất 5 `assert`, bạn khác đọc `README` là chạy được
- **Đề thay thế**: học từ vựng có lặp lại từ sai, quản lý điểm GPA, thi trắc nghiệm đọc câu hỏi từ file
- **Nguồn đọc**: [CS50P, Final Project](https://cs50.harvard.edu/python/project), [Think Python 13](https://allendowney.github.io/ThinkPython/chap13.html), [Automate 12](https://automatetheboringstuff.com/3e/chapter12.html)

## 7. Cách làm với bản nháp

1. Khung 18 bài đã nằm sẵn trong `professional-documents/python-tutorials/01-basics`, bài nào cũng `draft: true`
2. Xem bằng `npm start`. Trên web thật cả mục Python Cơ Bản đang ẩn
3. Viết xong bài nào thì xóa các ô "cần viết", rồi xóa dòng `draft: true` của bài đó
4. Bản cũ lấy lại từ git, ví dụ `git show d209fae:professional-documents/python-tutorials/01-basics/09-functions.md`

## 8. Thứ tự nên làm

1. Bài 2, bài 1. Người mới vào khóa gặp hai bài này đầu tiên
2. Bài 3 và bài 5, vì đang dùng thứ chưa dạy
3. Bài 6, 7, 10, là phần dùng nhiều nhất
4. Bài 13, 11
5. Bài 4, 8, 12, 15, 17, chủ yếu thêm bài tự luyện
6. Bài 9, 14, 16
7. Bài 18 viết cuối, sau khi tự làm xong chương trình đó một lần
