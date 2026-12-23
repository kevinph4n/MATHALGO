---
id: phu-luc-kt2
slug: /cpp-programming/phu-luc
title: "(Lập Trình C) Phụ lục - Bảng tra, Lỗi thường gặp"
sidebar_label: "(Lập Trình C) Phụ lục - Bảng tra nhanh"
sidebar_position: 18
description: "Bảng tra nhanh cách làm từng dạng bài và các lỗi C hay gặp"
---
---
## **I. Bảng tra nhanh theo dạng bài**

| Gặp dạng này | Thì nghĩ tới | Xem lại |
|---|---|---|
| Nhập tới khi gặp giá trị dừng | đọc trước vòng lặp + `while` | Lệnh bài 3, 4 |
| Nhập tới khi hết dữ liệu | `while (scanf(...) == 1)` | Hàm bài 5 |
| Nhập lại khi sai | `do while` | bài Lệnh điều khiển, mục II |
| So với vài giá trị rời rạc | `switch`, gộp `case` | Lệnh bài 2 |
| Chia theo khoảng, theo bậc | `if else if`, cắt từng bậc | Lệnh bài 4 |
| Tách, đếm, đảo chữ số | `% 10` và `/ 10` | Lệnh bài 6, 7 |
| Đổi cơ số | chia lấy dư, hoặc chia từ hàng cao xuống | Lệnh bài 8 |
| Kiểm tra nguyên tố, phân tích thừa số | thử chia tới căn | Lệnh bài 9, Mảng bài 1, Hàm bài 3 |
| Cần 2 lần duyệt (trung bình rồi độ lệch) | lưu vào mảng trước | Mảng bài 2 |
| Đếm theo giá trị nhỏ (điểm, chữ cái) | mảng đếm `dem[x]++` | Mảng bài 3, Chuỗi bài 5, 8 |
| Đếm theo giá trị bất kỳ | vòng lặp lồng đếm từng giá trị | Mảng bài 4 |
| Đoạn liên tiếp dài nhất, tổng lớn nhất | duyệt 1 lần, gãy thì mở đoạn mới | Mảng bài 5, 6 |
| So với phần tử kề | chỉ xét `i` từ 1 tới `n − 2` | Mảng bài 7 |
| 2 mảng đã sắp xếp | 2 chỉ mục chạy song song | Mảng bài 8 |
| Hàng, cột, đường chéo ma trận | `i == j`, `i + j == n − 1`, nhớ đặt lại tổng | Mảng bài 9, Hàm bài 6 |
| Xóa phần tử thỏa điều kiện | chép phần tử giữ lại về vị trí `k` | Bài tập Mảng, bài tự luyện |
| Đếm từ, tách từ | đếm chỗ bắt đầu từ, hoặc `strtok` | Chuỗi bài 3, Hàm bài 8 |
| Chèn, xóa trong chuỗi | dời kí tự, chèn thì dời từ cuối | Chuỗi bài 6 |
| Tìm chuỗi con | thử từng vị trí, hoặc `strstr` | Chuỗi bài 7 |
| Dịch vòng, mã hóa | cộng theo mod | Chuỗi bài 9 |
| Sắp xếp | nổi bọt, chuỗi thì `strcmp` + `strcpy` | Chuỗi bài tự luyện, Hàm bài 4 |
| Tìm trong mảng đã sắp xếp | tìm nhị phân | Hàm bài 5 |
| Hàm trả nhiều giá trị | tham số con trỏ, gọi bằng `&` | Hàm bài 2, 7 |
| Bài toán tự chứa bài toán nhỏ hơn | đệ quy: điểm dừng + bước thu nhỏ | Hàm bài tự luyện |

---

## **II. Lỗi hay gặp**

| Lỗi | Ví dụ | Sửa |
|---|---|---|
| Quên `&` trong `scanf` | `scanf("%d", n);` | `scanf("%d", &n);` |
| Nhập `double` bằng `%f` | `scanf("%f", &x);` với `double x` | dùng `%lf` |
| Nhầm `=` với `==` | `if (x = 0)` | `if (x == 0)` |
| Chia nguyên mất phần lẻ | `double tb = tong / n;` với `tong`, `n` là `int` | `(double)tong / n` |
| Dấu `;` thừa sau `for`, `while`, `if` | `for (i = 0; i < n; i++);` | bỏ dấu `;` |
| Quên `break` trong `switch` | case trên chạy tràn xuống case dưới | thêm `break;` |
| Biến cộng dồn chưa khởi tạo | `int tong; tong += x;` | `int tong = 0;` |
| Vượt chỉ mục mảng | `for (i = 0; i <= n; i++)` với mảng `n` phần tử | `i < n` |
| So chuỗi bằng `==` | `if (s == "abc")` | `strcmp(s, "abc") == 0` |
| Gán chuỗi bằng `=` | `s = "abc";` | `strcpy(s, "abc");` |
| `fgets` đọc ra chuỗi rỗng sau `scanf` | `scanf("%d", &n); fgets(s, ...);` | thêm `getchar();` ở giữa |
| Quên xóa `'\n'` sau `fgets` | độ dài chuỗi dư 1 | `s[strcspn(s, "\n")] = '\0';` |
| Tràn `int` | giai thừa, tích lớn | dùng `long long` và `%lld` |
| So số thực bằng `==` | `if (a * a + b * b == c * c)` với số thực | so `fabs(hieu) < EPS` |
| Thiếu ngoặc khi tăng qua con trỏ | `*dem++;` | `(*dem)++;` |
| Dùng con trỏ chưa trỏ vào đâu | `int *p; *p = 5;` | cho `p` trỏ vào một biến trước |
| Truyền mảng 2 chiều thiếu số cột | `void f(int a[][])` | `void f(int a[][MAX])` |
