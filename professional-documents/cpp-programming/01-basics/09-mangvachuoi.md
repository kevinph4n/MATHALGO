---
id: mang-va-chuoi
slug: /cpp-programming/mang-va-chuoi
title: "(Lập Trình C) Mảng và Chuỗi kí tự"
sidebar_label: "(Lập Trình C) Mảng và Chuỗi kí tự"
sidebar_position: 9
description: "Mảng 1 chiều; Các thao tác mảng hay gặp; Mảng 2 chiều; Chuỗi kí tự và kí tự kết thúc; Nhập/xuất chuỗi; string.h; ctype.h và mã ASCII; Mảng các chuỗi, mảng n chiều"
---
---
## **Lời giải bài tập về nhà (Bài tập Lệnh)**

***Đề: nhập số nguyên dương n, cho biết n có phải số đối xứng không (vd 12321, 4554).***

```c
#include <stdio.h>

int main() {
    int n, temp, reversed = 0;

    printf("Nhap so nguyen duong n: ");
    scanf("%d", &n);

    temp = n;
    while (temp > 0) {
        reversed = reversed * 10 + temp % 10;
        temp = temp / 10;
    }

    if (reversed == n)
        printf("%d la so doi xung\n", n);
    else
        printf("%d khong la so doi xung\n", n);
    return 0;
}
```

***test:*** 12321 đối xứng; 4554 đối xứng; 123 không.

- Đảo ngược số (Lệnh bài 7) rồi so với số gốc. Đảo trên **bản sao `temp`**, vì đảo xong thì n bị chia về 0, hết lấy ra so.

---

## **I. Mảng 1 chiều**

### **1/ Định nghĩa**

- **Mảng** là nhiều biến **cùng kiểu**, xài **chung một tên**, nằm **sát nhau** trong bộ nhớ.
- Mỗi biến là một **phần tử**, lấy ra bằng **chỉ mục** (index).

### **2/ Khai báo & khởi tạo**

```c
#define MAX 100
int a[5];
// 5 phần tử a[0] .. a[4], chưa khởi tạo thì là rác
int marks[3] = {7, 9, 10};
int classes[5] = {1, 2, 3};
// thiếu thì phần còn lại = 0, thành {1, 2, 3, 0, 0}
int count[6] = {0};
// mẹo cho tất cả bằng 0
double balances[] = {10000.5, 15000.12};
// bỏ trống kích thước thì máy tự đếm = 2
int b[MAX];
// kích thước phải là hằng, tức số viết thẳng hoặc #define

classes[2] = 1;
// gán phần tử thứ 3
myClass = classes[2];
// đọc phần tử thứ 3
```

### **3/ Quy tắc**

- **Chỉ mục chạy từ 0 tới kích thước − 1**: mảng 5 phần tử có **`a[0]..a[4]`**, còn **`a[5]`** là **ngoài mảng**.
- **Kích thước phải là hằng**: **`int a[n];`** với n là biến thì slide không cho. Khai báo dư **`a[MAX]`** rồi dùng biến **`n`** để nhớ số phần tử thật.
- **C không kiểm tra vượt chỉ mục**: đụng **`a[10]`** của mảng 10 phần tử vẫn chạy, nhưng **ghi đè lên biến khác**, lỗi kiểu này tìm muốn khóc.
- **Không gán hay so sánh cả mảng**: **`a = b;`** hay **`if (a == b)`** đều sai, phải duyệt từng phần tử.
- **Số phần tử của mảng**: **`sizeof(a) / sizeof(a[0])`**, chỉ đúng ở **chỗ khai báo mảng**, vào trong hàm là sai (xem bài Hàm).

### **4/ Các thao tác mảng hay gặp**

```c
for (int i = 0; i < n; i++) scanf("%d", &a[i]);
// nhập
for (int i = 0; i < n; i++) printf("%d ", a[i]);
// xuất
for (int i = 0; i < n; i++) sum += a[i];
// tổng

int maxPos = 0;
for (int i = 1; i < n; i++) if (a[i] > a[maxPos]) maxPos = i;
// vị trí lớn nhất

int found = 0;
for (int i = 0; i < n; i++) if (a[i] == x) found = 1;
// tìm kiếm tuần tự

a[n] = x; n++;
// thêm vào cuối (nhớ n < MAX)

for (int i = pos; i < n - 1; i++) a[i] = a[i + 1];
n--;
// xóa phần tử ở vị trí pos, dồn các phần tử sau sang trái

for (int i = n; i > pos; i--) a[i] = a[i - 1];
a[pos] = x; n++;
// chèn x vào vị trí pos, dồn sang phải, duyệt từ cuối

for (int i = 0; i < n / 2; i++) {
    int t = a[i]; a[i] = a[n - 1 - i]; a[n - 1 - i] = t;
}
// đảo mảng

for (int i = 0; i < n - 1; i++)
    for (int j = 0; j < n - 1 - i; j++)
        if (a[j] > a[j + 1]) { int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; }
// sắp xếp tăng dần (bubble sort)
```

***tại sao chèn thì phải dồn từ cuối?*** dồn từ pos đi lên thì **`a[pos+1] = a[pos]`** đè mất **`a[pos+1]`** trước khi kịp dời nó đi, kết quả cả đống phần tử thành bản sao của **`a[pos]`**. Xóa thì ngược lại, dồn từ trái qua.

---

## **II. Mảng 2 chiều**

### **1/ Định nghĩa**

- Mảng 2 chiều là **mảng mà mỗi phần tử là một mảng** (mỗi hàng là một mảng).
- Trong bộ nhớ các hàng nằm **nối đuôi nhau**: hết hàng 0 rồi tới hàng 1.

### **2/ Khai báo & duyệt**

```c
int a[3][4];
// 3 hàng, 4 cột = 12 phần tử
int b[2][3] = {1, 2, 3, 4, 5, 6};
int c[2][3] = {{1, 2, 3}, {4, 5, 6}};
// theo từng hàng, dễ đọc hơn
int d[][3] = {{1, 2, 3}, {3, 4}};
// chỉ được bỏ trống kích thước đầu tiên

for (int i = 0; i < m; i++) {
    for (int j = 0; j < n; j++)
        printf("%8.2f", a[i][j]);
    printf("\n");
    // hết 1 hàng thì xuống dòng
}
// vòng ngoài chạy hàng, vòng trong chạy cột
```

### **3/ Các vùng hay lấy (ma trận vuông n×n)**

- **Đường chéo chính**: **`i == j`**, duyệt gọn **`a[i][i]`**
- **Đường chéo phụ**: **`i + j == n - 1`**, duyệt gọn **`a[i][n - 1 - i]`**
- **Tam giác trên**: **`j > i`**, tức **`for (j = i + 1; j < n; j++)`**
- **Tam giác dưới**: **`j < i`**, tức **`for (j = 0; j < i; j++)`**
- **Tổng hàng / cột**: cố định i chạy j (hoặc ngược lại), nhớ **reset tổng = 0** mỗi hàng/cột

***GHI NHỚ***: trải phẳng ma trận **n cột** ra mảng 1 chiều thì **`a[i][j]`** nằm ở vị trí **`i * n + j`**. Công thức này dùng ở Mảng bài 10 và bài Con trỏ.

---

## **III. Chuỗi kí tự**

### **1/ Định nghĩa**

- **Chuỗi** là **mảng kiểu `char`** kết thúc bằng kí tự **NULL `'\0'`** (mã ASCII 0).
- Hàm chuỗi nào cũng nhìn **`'\0'`** để biết chuỗi hết ở đâu.

```c
char words[6];
// chứa chuỗi dài tối đa 5 (chừa 1 ô cho '\0')
char s1[6] = {'H', 'e', 'l', 'l', 'o', '\0'};
char s2[6] = "Hello";
// viết kiểu hằng chuỗi thì '\0' được thêm tự động
char s3[] = "Hello";
// kích thước tự tính = 6

for (int i = 0; s[i] != '\0'; i++)
    ...
// duyệt chuỗi, chạy tới khi gặp '\0'
```

### **2/ Phân biệt mấy kí hiệu dễ nhầm**

- **`'H'`** (nháy đơn): **một kí tự**, kiểu **`char`**
- **`"H"`** (nháy kép): **chuỗi** gồm **`'H'`** và **`'\0'`**
- **`'\0'`**: kí tự kết thúc chuỗi, **mã 0**
- **`'0'`**: chữ số không, **mã 48**

### **3/ Nhập / xuất chuỗi**

- **`scanf("%s", s)`**: nhập **1 từ**, gặp **khoảng trắng là dừng**, không có **`&`**.
- **`gets(s)`**: nhập cả dòng nhưng **không giới hạn độ dài nên dễ tràn mảng**, đã bị **xóa khỏi C chuẩn**, đừng dùng.
- **`gets_s(s, size)`**: nhập cả dòng có giới hạn, chủ yếu có trên Visual Studio.
- **`fgets(s, size, stdin)`**: nhập cả dòng có giới hạn, chạy ở mọi trình biên dịch, nhưng **lấy luôn kí tự xuống dòng vào chuỗi**, phải tự xóa.
- **`printf("%s", s)`**: xuất chuỗi, không tự xuống dòng.
- **`puts(s)`**: xuất chuỗi và **tự xuống dòng**.

***3 đoạn code dùng liên tục:***
```c
fgets(s, 256, stdin);
s[strcspn(s, "\n")] = '\0';
// xóa '\n' (cần string.h)

int len = 0;
while (s[len] != '\0' && s[len] != '\n')
    len++;
s[len] = '\0';
// xóa '\n' mà không dùng string.h

scanf("%d", &n);
getchar();
fgets(s, 256, stdin);
// nhập số rồi nhập chuỗi thì getchar() nuốt '\n' mà scanf để lại, không thì fgets đọc ra chuỗi rỗng
```

### **4/ Thư viện `string.h`**

- **`strlen(s)`**: độ dài chuỗi (**không tính `'\0'`**).
- **`strcpy(dst, src)`**: chép src vào dst. Chuỗi **không gán bằng `=` được**.
- **`strcat(dst, src)`**: nối src vào cuối dst, dst phải **đủ chỗ**.
- **`strcmp(s1, s2)`**: ra **0** nếu bằng, **số âm** nếu s1 đứng trước, **số dương** nếu s1 đứng sau (theo thứ tự từ điển). Chuỗi **không so bằng `==` được**. Chữ hoa đứng trước chữ thường.
- **`strchr(s, c)`**: tìm kí tự c, không có thì ra **`NULL`**.
- **`strstr(s, sub)`**: tìm chuỗi sub, không có thì ra **`NULL`**.
- **`strtok(s, delim)`**: tách từ. Lần đầu truyền **`s`**, các lần sau truyền **`NULL`**. **Làm hỏng chuỗi gốc**.
- **`strcspn(s, set)`**: vị trí đầu tiên gặp kí tự thuộc set, dùng để xóa **`'\n'`**.

### **5/ Thư viện `ctype.h` và mã ASCII**

- **`isalpha(c)`**: c là chữ cái
- **`isdigit(c)`**: c là chữ số
- **`isalnum(c)`**: chữ cái hoặc chữ số
- **`isspace(c)`**: khoảng trắng, tab, xuống dòng
- **`islower(c)`** / **`isupper(c)`**: chữ thường / chữ hoa
- **`toupper(c)`** / **`tolower(c)`**: đổi sang chữ hoa / chữ thường

***Có thể bạn không biết...***: không có **`ctype.h`** vẫn làm được bằng **mã ASCII**: **`'0' = 48`**, **`'A' = 65`**, **`'a' = 97`**.

- Kiểm tra chữ số: **`c >= '0' && c <= '9'`**. Lấy giá trị số: **`c - '0'`** (**`'7' - '0' = 7`**).
- Thường sang hoa: **`c - 32`**. Hoa sang thường: **`c + 32`**.
- Kí tự thực chất là số nên **làm chỉ mục được luôn**: **`count[(unsigned char)c]++`** (Lab06 bài 3, Chuỗi bài 6).

---

## **IV. Mảng các chuỗi, mảng n chiều**

```c
char citations[2][6];
// 2 chuỗi, mỗi chuỗi dài tối đa 5
char a[2][6] = {"Hello", "Ciao"};
char b[2][6] = {{'H', 'e', 'l', 'l', 'o', '\0'}, {'C', 'i', 'a', 'o', '\0'}};
// khởi tạo bằng danh sách kí tự, giống hệt a
printf("%s", a[1]);
// a[1] là nguyên chuỗi "Ciao"
strcpy(a[0], "Hi");
// đổi chuỗi phải dùng strcpy

int c[2][3][4];
// mảng 3 chiều gồm tầng, hàng, cột
c[1][0][2] = 5;
```

- Mảng n chiều thì mỗi chiều thêm một cặp **`[ ]`**, truy cập bằng n chỉ mục.
- Mảng **trên 3 chiều** hiếm dùng vì tốn bộ nhớ và truy cập chậm hơn.

***Lưu ý: lỗi hay gặp với mảng & chuỗi***

- **Vượt chỉ mục**: **`for (i = 0; i <= n; i++)`** (dấu **`<=`**) chạy tới **`a[n]`**, ra ngoài mảng.
- **Thiếu `'\0'`**: **`char w[5] = {'H','e','l','l','o'};`** hết chỗ cho **`'\0'`**, in ra kèm rác. Còn **`char w2[5] = {'C','i','a','o'};`** thì chạy được là do **may**: thiếu giá trị nên ô cuối tự bằng 0. Tự ghép chuỗi xong nhớ **`t[k] = '\0';`**.
- **Mảng đếm không khởi tạo**: **`int count[6];`** là rác, phải **`= {0}`**.
- **So sánh / gán chuỗi bằng `==`, `=`**: phải dùng **`strcmp`**, **`strcpy`**.
- **Thiếu 1 ô**: chuỗi dài 5 cần mảng **từ 6 ô trở lên**.

---

## **Bài tập về nhà**

***Đề: nhập mảng n số nguyên (n ≤ 100). Đếm có bao nhiêu số dương, bao nhiêu số âm, rồi in mảng theo thứ tự ngược lại.***

- Gợi ý: 2 biến đếm trong 1 vòng lặp, in ngược thì cho i chạy từ **`n - 1`** về 0.
- Lời giải nằm ở đầu bài [Lab 06](./10-lab06.md).
