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

| Mới | Bài | Hiện tại | Lý do |
|---|---|---|---|
| 1 | Biến và kiểu dữ liệu | bài 1, đang nháp | Phải có trước tiên. Trên web giờ người mới gặp Chuỗi đầu tiên |
| 2 | Chuỗi | bài 2 | Thêm index và slicing, đang nằm lạc ở bài Tuple |
| 3 | Điều kiện | bài 3 | |
| 4 | Vòng lặp | bài 4 | Lặp trên `range` và chuỗi trước, vì list chưa học |
| 5 | List và Tuple | bài 5 | Dạy list trước, tuple sau |
| 6 | Dictionary | bài 7 | Dùng nhiều hơn set nên đưa lên |
| 7 | Set | bài 6 | |
| 8 | Comprehension và chọn cấu trúc dữ liệu | bài 8, đang nháp | |
| 9 | Hàm | bài 9 | |
| 10 | Exception | bài 10 | |
| 11 | File | bài 11 | |
| 12 | Module và pip | bài 12, đang nháp | |
| 13 | CSV, JSON, API | bài 13, đang nháp | |
| 14 | Object và Class | bài 14 | |

Đổi thứ tự chỉ cần sửa `sidebar_position`. Đừng đổi `id` và `slug`, đổi là hỏng link cũ.

## 5. Khung từng bài

### Bài 1. Biến và kiểu dữ liệu (viết mới, làm đầu tiên)
- **Vấn đề**: tính tiền trà sữa cho 3 người, giá đổi thì phải sửa số ở mấy chỗ?
- **Tự trả lời**
  - `x = 5` rồi `x = x + 1` thì chuyện gì xảy ra, vế nào chạy trước?
  - Vì sao `input()` luôn trả về chuỗi?
  - Vì sao `0.1 + 0.2` ra `0.30000000000000004`?
- **Lỗi hay gặp**
  - `input()` rồi cộng số, ra `TypeError`
  - `int("3.5")` ra `ValueError`
  - `"3" * 2` ra `33` chứ không ra 6, và không báo lỗi gì
- **Bài mẫu**: nhập số phút, in dạng `h:mm`
- **Thêm**: cách đọc một thông báo lỗi. Đọc dòng cuối trước, rồi tìm số dòng. Dạy ở đây vì mọi bài sau đều cần

### Bài 2. Chuỗi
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

### Bài 3. Điều kiện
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

### Bài 4. Vòng lặp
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
- **Bài mẫu**: đoán số, máy trả lời lớn hơn hay nhỏ hơn. Số bí mật gán sẵn trong code, vì `random` tới bài 12 mới học

### Bài 5. List và Tuple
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

### Bài 6. Dictionary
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

### Bài 7. Set
- **Vấn đề**: hai lớp có danh sách riêng, tìm bạn học cả hai lớp
- **Tự trả lời**: vì sao `x in set` nhanh hơn `x in list`? Đo thử bằng `time` với 1 triệu phần tử rồi ghi số của máy m vào bài
- **Sửa**: thêm hình 2 vòng tròn cho giao, hợp, hiệu. Thêm ví dụ cho `-`
- **Lỗi hay gặp**
  - `{}` là dict rỗng, set rỗng là `set()`
  - `{1, 2}[0]` ra `TypeError`
- **Bài mẫu**: tìm phần tử bị trùng trong list

### Bài 8. Comprehension và chọn cấu trúc dữ liệu
- **Vấn đề**: 4 dòng lọc số chẵn, viết còn 1 dòng được không?
- **Cách dạy**: để vòng `for` bình thường bên cạnh bản 1 dòng, chỉ từng mảnh chuyển đi đâu
- **Tự trả lời**: khi nào không nên dùng comprehension?
- **Phần chọn cấu trúc**: 1 bảng, 3 câu hỏi. Có cần thứ tự? Có cho trùng? Tra theo cái gì?
- **Bài mẫu**: top 3 điểm cao nhất với `sorted(..., key=...)`

### Bài 9. Hàm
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
- **Bài mẫu**: tách bài đoán số ở bài 4 thành 3 hàm

### Bài 10. Exception
- **Vấn đề**: người dùng gõ chữ vào ô nhập số, chương trình chết
- **Tự trả lời**: khi nào nên dùng `if`, khi nào nên dùng `try`?
- **Sửa**
  - Đưa ví dụ chia cho 0 lên trước, ví dụ có đủ `else` và `finally` ra sau
  - Thêm `except ValueError as e` và `raise`
- **Lỗi hay gặp**: `except:` trống nuốt luôn cả lỗi gõ sai tên biến
- **Bài mẫu**: hỏi lại tới khi người dùng nhập đúng số

### Bài 11. File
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

### Bài 12. Module và pip
- **Vấn đề**: file code dài 500 dòng
- **Tự trả lời**: dòng `if __name__ == "__main__":` để làm gì? Thử bỏ nó đi rồi import xem
- **Lỗi hay gặp**
  - Đặt tên file là `random.py` rồi `import random`
  - Cài pip rồi mà import vẫn báo `ModuleNotFoundError`, do khác bản Python
- **Bài mẫu**: `utils.py` và `main.py`

### Bài 13. CSV, JSON, API
- **Vấn đề**: file điểm từ Excel, tính trung bình cả lớp
- **Tự trả lời**: JSON khác dict chỗ nào?
- **Lỗi hay gặp**
  - `json.dumps` ra `Ph\u00fac`, thêm `ensure_ascii=False`
  - Số đọc từ CSV là chuỗi, cộng là dính nhau
- **Bài mẫu**: đọc CSV điểm, ghi file mới có thêm cột trung bình

### Bài 14. Object và Class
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

## 6. Cách làm mà không hỏng bài đang có trên web

1. Tạo file mới cạnh bài cũ, ví dụ `02-strings-moi.md`, với `id` và `slug` khác, thêm `draft: true`
2. Viết và xem bằng `npm start`. Push thoải mái, người dùng vẫn thấy bài cũ
3. Xong thì chép nội dung mới vào file cũ, giữ `id` và `slug` cũ, rồi xóa file nháp

Đừng thêm `draft: true` vào bài cũ, thêm là bài đó biến mất khỏi web.

## 7. Thứ tự nên làm

1. Bài 1, vì đang thiếu hẳn
2. Bài 2 và bài 4, vì đang dùng thứ chưa dạy
3. Bài 5 và bài 6
4. Thêm bài tự luyện cho 8 bài chưa có: 3, 4, 6, 7, 9, 10, 11, 14 (số bài hiện tại)
5. Các bài còn lại
