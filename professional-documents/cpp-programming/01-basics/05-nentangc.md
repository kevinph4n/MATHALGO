---
id: nen-tang-c
slug: /cpp-programming/nen-tang-c
title: "(Lập Trình C) Nền tảng C - Khung chương trình, Kiểu dữ liệu, Toán tử"
sidebar_label: "(Lập Trình C) Nền tảng C - Khung chương trình, Kiểu dữ liệu, Toán tử"
sidebar_position: 5
description: "Khung một chương trình C; _CRT_SECURE_NO_WARNINGS; int main vs void main; Kiểu dữ liệu và mã định dạng printf/scanf; Toán tử cần nhớ; 0 là SAI"
---
---
## **Lời giải bài tập về nhà (Lab 02)**

***Đề: nhập các số nguyên tới khi nhập số âm thì dừng. In ra có bao nhiêu số chẵn, bao nhiêu số lẻ.***

***pseudocode:***
```c
start
    declarations
        num number
        num evenCount = 0, oddCount = 0
    output "Nhap so nguyen (so am de dung): "
    input number
    while number ≥ 0 do
        if number % 2 = 0 then
            evenCount = evenCount + 1
        else
            oddCount = oddCount + 1
        endif
        output "Nhap so nguyen (so am de dung): "
        input number
    endwhile
    output "So luong so chan: ", evenCount
    output "So luong so le: ", oddCount
stop
```

- Điều kiện dừng là "số âm" (**`number < 0`**), phủ định ra điều kiện lặp **`number ≥ 0`**.
- Số 0 cũng là số chẵn, nên nhập 0 vẫn được đếm.

***test:*** 4 7 0 9 −1 ra 2 số chẵn, 2 số lẻ.

---

## **I. Khung một chương trình C**

### **1/ Mẫu dùng cho mọi bài**

```c
#define _CRT_SECURE_NO_WARNINGS    // chỉ cần khi dùng Visual Studio
#include <stdio.h>                 // printf, scanf, fgets, puts...
#include <string.h>                // strlen, strcpy, strcmp... (khi làm chuỗi)
#include <ctype.h>                 // isalpha, isdigit, toupper... (khi làm kí tự)

int main() {
    // khai báo biến
    // nhập
    // xử lý
    // xuất
    return 0;
}
```

### **2/ Tại sao?**

- ***`_CRT_SECURE_NO_WARNINGS`:*** Visual Studio coi **`scanf`** là "không an toàn" và báo lỗi **C4996**, không cho chạy. Dòng này tắt lỗi đó. Dùng Dev-C++, Code::Blocks hay gcc thì để cũng không sao. Code ở các bài sau sẽ ẩn dòng này cho gọn.
- ***`int main()` hay `void main()`?*** slide dùng **`void main()`**, chạy được trên Visual Studio nhưng **không đúng chuẩn C**. **`int main()` + `return 0;`** mới là chuẩn, chạy được ở mọi nơi.

---

## **II. Kiểu dữ liệu & mã định dạng printf / scanf**

### **1/ Kiểu dữ liệu**

- **`char`** (1 byte): một kí tự. printf **`%c`**, scanf **`" %c"`**
- **`int`** (4 byte): khoảng ±2,1 tỷ. printf và scanf đều **`%d`**
- **`long long`** (8 byte): khoảng ±9,2 × 10¹⁸, dùng cho giai thừa, tích lớn. printf và scanf đều **`%lld`**
- **`float`** (4 byte): khoảng 7 chữ số chính xác. printf và scanf đều **`%f`**
- **`double`** (8 byte): khoảng 15 chữ số chính xác, **nên dùng thay float**. printf **`%f`**, scanf **`%lf`**
- **chuỗi `char s[]`**: printf **`%s`**, scanf **`%s`** (không có **`&`**)

### **2/ Định dạng khi in**

- **`printf("%.2f", 3.14159)`** in ra **`3.14`** (2 chữ số thập phân)
- **`printf("[%5d]", 42)`** in ra **`[   42]`** (canh phải, rộng 5)
- **`printf("[%-5d]", 42)`** in ra **`[42   ]`** (canh trái)
- **`printf("[%8.2f]", 1.5)`** in ra **`[    1.50]`** (in ma trận thẳng cột)
- **`printf("10%%")`** in ra **`10%`**

***Lưu ý***:

- **`scanf`** phải có **`&`** trước tên biến (**`scanf("%d", &n)`**), **trừ chuỗi** (**`scanf("%s", s)`**).
- **`double`** phải nhập bằng **`%lf`**, nhập bằng **`%f`** là ra số rác.
- Nhập kí tự sau khi nhập số thì viết **`scanf(" %c", &ch)`**, có **dấu cách trước `%c`** để bỏ qua dấu xuống dòng còn sót lại.

---

## **III. Toán tử cần nhớ**

### **1/ Các nhóm toán tử**

- **Số học `+ - * / %`**: **`7 / 2 = 3`** (2 số nguyên thì chia lấy nguyên), **`7 % 2 = 1`**. **`%`** chỉ dùng cho số nguyên.
- **Ép kiểu**: **`(double)sum / n`** là chia thực. Viết **`(double)(sum / n)`** là **sai** vì chia nguyên xong mới ép.
- **So sánh `== != < > <= >=`**: ra **1** (đúng) hoặc **0** (sai). **`=`** là gán, **`==`** mới là so sánh.
- **Logic `&& || !`**: **`A && B`** mà A sai thì máy không thèm xét B; **`A || B`** mà A đúng thì không xét B.
- **Tăng/giảm `i++ ++i`**: **`x = i++`** là gán rồi mới tăng, **`x = ++i`** là tăng rồi mới gán. Đứng một mình thì như nhau.
- **Gán kết hợp `+= -= *= /= %=`**: **`sum += a[i]`** giống **`sum = sum + a[i]`**.
- **Lựa chọn `?:`**: **`max = (a > b) ? a : b;`**

***ví dụ***
```c
int i = 5, x;
x = i++;
// x = 5, i = 6
x = ++i;
// i = 7 rồi mới gán, x = 7
double avg = (double)17 / 5;
// avg = 3.4
double sai = (double)(17 / 5);
// sai = 3.0 vì 17 / 5 = 3 rồi mới ép
```

### **2/ Đúng/Sai trong C**

C **không có kiểu đúng/sai riêng**. **0 là SAI**, mọi số **khác 0 là ĐÚNG**. Nên:

- **`if (n % 2)`** giống **`if (n % 2 != 0)`**
- **`while (n)`** giống **`while (n != 0)`**
- biến cờ **`int found = 0;`** rồi **`if (found)`** / **`if (!found)`** là kiểu viết rất phổ biến.

---

## **Bài tập về nhà**

***Đề: viết chương trình C nhập 2 số nguyên a và b (giả sử b khác 0). In ra tổng, hiệu, tích, thương (lấy 2 chữ số thập phân) và phần dư của a chia b.***

- Gợi ý: thương phải là số thực, nhớ ép kiểu cho đúng chỗ.
- Lời giải nằm ở đầu bài [Lệnh điều khiển](./06-lenhdieukhien.md).
