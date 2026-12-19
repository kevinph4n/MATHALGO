---
id: con-tro-va-mang
slug: /cpp-programming/con-tro-va-mang
title: "(Lập Trình C) Con trỏ và Mảng"
sidebar_label: "(Lập Trình C) Con trỏ và Mảng"
sidebar_position: 13
description: "Con trỏ là gì; & và *; Mảng trong bộ nhớ; Tên mảng là con trỏ hằng; Số học con trỏ; Con trỏ tới mảng vs mảng các con trỏ; Con trỏ chỉ mục; Con trỏ char và chuỗi; strtok; Mảng các con trỏ char"
---
---
## **Lời giải bài tập về nhà (Bài tập Chuỗi)**

***Đề: kiểm tra chuỗi đối xứng, bỏ qua dấu cách, không phân biệt hoa thường. Ví dụ "Never odd or even".***

```c
#include <stdio.h>
#include <string.h>
#include <ctype.h>

int main() {
    char s[256];
    int left = 0, right, isPalindrome = 1;

    printf("Nhap chuoi: ");
    fgets(s, 256, stdin);
    s[strcspn(s, "\n")] = '\0';
    right = strlen(s) - 1;

    while (left < right) {
        if (s[left] == ' ') {
            left++;
        } else if (s[right] == ' ') {
            right--;
        } else {
            if (tolower(s[left]) != tolower(s[right])) {
                isPalindrome = 0;
                break;
            }
            left++;
            right--;
        }
    }

    if (isPalindrome)
        printf("Chuoi doi xung\n");
    else
        printf("Chuoi khong doi xung\n");
    return 0;
}
```

***test:*** "Never odd or even" đối xứng; "Abba" đối xứng; "hello" không.

- **`left`** đi từ đầu vào, **`right`** đi từ cuối vào. Gặp dấu cách thì nhích qua, còn lại thì so 2 đầu, khác nhau là kết luận luôn rồi **`break`**.
- So bằng **`tolower`** cả 2 bên nên "A" với "a" coi như nhau.

---

## **I. Con trỏ là gì**

### **1/ Định nghĩa**

- **Con trỏ** là biến chứa **địa chỉ** của một biến khác.
- 2 phép toán đi kèm:
    - **`&x`** đọc là **"địa chỉ của x"**: **`p = &x;`** cho p trỏ tới x
    - **`*p`** đọc là **"giá trị ở chỗ p trỏ tới"**: **`*p = 5;`** là gán 5 vào chính biến x

***ví dụ***
```c
int x = 10;
int *p;
// p là con trỏ tới int
p = &x;
// p giữ địa chỉ của x
*p = 20;
// đi tới chỗ p trỏ (tức x) và gán 20, x thành 20
printf("%d", x);
// 20

int *q = NULL;
// chưa trỏ đi đâu thì gán NULL cho an toàn
```

### **2/ Cách hiểu**

- Bộ nhớ như **một dãy nhà có số nhà** (địa chỉ). Biến x là **một căn nhà**, con trỏ p là **tờ giấy ghi số nhà** của x.
- **`*p`** là "đi tới căn nhà ghi trên giấy". Đổi đồ trong nhà qua **`*p`** thì x đổi theo.

***Lưu ý***: dấu **`*`** có **2 nghĩa**:

- ở **khai báo** (**`int *p;`**) nghĩa là **"p là con trỏ"**;
- ở **biểu thức** (**`*p = 5;`**) nghĩa là **"tới chỗ p trỏ tới"**.

Dùng **`*p`** khi p chưa trỏ vào đâu (đang là rác) là **chương trình sập**.

---

## **II. Mảng nằm trong bộ nhớ như thế nào**

### **1/ Các phần tử nằm sát nhau**

- **`int a[4] = {90, 91, 92, 93};`** (int 4 byte), bắt đầu ở địa chỉ 1000:

| Phần tử | a[0] | a[1] | a[2] | a[3] |
|---|---|---|---|---|
| Địa chỉ | 1000 | 1004 | 1008 | 1012 |
| Giá trị | 90 | 91 | 92 | 93 |

***Lưu ý***: slide vẽ int chiếm **2 byte** (1000, 1002...), đó là máy 16-bit đời cũ. Máy bây giờ **int = 4 byte**. Ý tưởng y vậy, chỉ khác con số.

### **2/ Cùng địa chỉ nhưng khác kiểu**

- **`a`** (giống **`&a[0]`**): kiểu **`int *`**, cộng 1 là nhảy **1 phần tử** (4 byte).
- **`&a`**: kiểu **`int (*)[4]`** (con trỏ tới cả mảng), cộng 1 là nhảy **cả mảng** (16 byte).
- **`b`** với **`int b[2][4]`**: kiểu **`int (*)[4]`** (con trỏ tới 1 hàng), cộng 1 là nhảy **1 hàng**.
- **`b[0]`**: kiểu **`int *`**, cộng 1 là nhảy 1 phần tử.
- **`c`** với **`int c[2][2][2]`**: kiểu **`int (*)[2][2]`** (con trỏ tới 1 tầng), cộng 1 là nhảy **1 tầng** (16 byte).

***GHI NHỚ***: **`a`**, **`&a[0]`**, **`&a`** in ra **cùng một số**, nhưng **`a + 1`** nhảy 1 phần tử còn **`&a + 1`** nhảy qua cả mảng. **Kiểu của con trỏ quyết định mỗi bước nhảy bao xa.**

---

## **III. Tên mảng là con trỏ hằng & số học con trỏ**

### **1/ Định nghĩa**

- C quy định **tên mảng là con trỏ hằng** trỏ tới phần tử thứ 0, kiểu của nó là **kiểu của phần tử thứ 0**:
    - **`int a[N]`** thì **`a`** có kiểu **`int *`**
    - **`int b[M][N]`** thì **`b`** có kiểu **`int (*)[N]`**
    - **`int c[L][M][N]`** thì **`c`** có kiểu **`int (*)[M][N]`**
- **"Hằng"** là **không đổi được chỗ nó trỏ**: **`a++`** hay **`a = p`** đều lỗi.

### **2/ Ví dụ**

```c
int a[5] = {10, 20, 30, 40, 50};
int *p = a;
// p trỏ tới a[0], không cần &

// 4 cách viết giống nhau để lấy phần tử thứ i
// a[i]    *(a + i)    p[i]    *(p + i)

p++;
// p giờ trỏ tới a[1], con trỏ thường thì tăng được
printf("%d", *p);
// 20
printf("%d", &a[4] - p);
// hiệu 2 con trỏ là số phần tử giữa chúng, ra 3

for (int *q = a; q < a + 5; q++)
    printf("%d ", *q);
// duyệt mảng bằng con trỏ
```

### **3/ Cách hiểu**

- **`p + i`** **không cộng i byte** mà cộng **i phần tử**.
- Vì vậy **`*(p + i)`** luôn đúng là phần tử thứ i, dù mảng là **`int`**, **`double`** hay **`char`**.
- Đây cũng là lý do **`scanf("%s", s)`** **không cần `&`**: **`s`** vốn đã là địa chỉ rồi.

---

## **IV. Con trỏ tới mảng vs mảng các con trỏ**

- Khai báo con trỏ trỏ tới mảng 1 chiều: **`<kiểu> (*<tên biến>)[kích thước];`**
- Khai báo con trỏ trỏ tới mảng 2 chiều: **`<kiểu> (*<tên biến>)[kích thước hàng][kích thước cột];`**

- **`int (*p)[4];`**: p là **1 con trỏ**, trỏ tới **một mảng 4 int**. Dùng để trỏ 1 hàng của ma trận **`int b[M][4]`**, hay làm tham số hàm nhận mảng 2 chiều.
- **`int *p[4];`**: p là **mảng 4 phần tử**, mỗi phần tử là **con trỏ int**. Ví dụ **`char *names[4]`**.

***GHI NHỚ***: đọc khai báo thì bắt đầu **từ tên biến**, ưu tiên phần **trong ngoặc tròn**, rồi tới **`[]` bên phải**, cuối cùng mới **`*` bên trái**.

- **`(*p)`** nghĩa là "p là con trỏ" trước.
- Không có ngoặc thì **`p[4]`** nghĩa là "p là mảng" trước.

---

## **V. Con trỏ chỉ mục (trải phẳng mảng nhiều chiều)**

### **1/ Định nghĩa**

- **Con trỏ chỉ mục** trỏ tới **phần tử đầu tiên** của mảng, rồi đi tới mọi phần tử bằng **một chỉ mục duy nhất**.
- Mảng nhiều chiều thì phải **ép kiểu `(int *)`** khi gán.

### **2/ Công thức**

- **`int a[N]`**: **`int *p = a;`** thì **`a[i] = p[i]`**
- **`int b[M][N]`**: **`int *p = (int *)b;`** thì **`b[i][j] = p[i * N + j]`**
- **`int c[L][M][N]`**: **`int *p = (int *)c;`** thì **`c[i][j][k] = p[i * M * N + j * N + k]`**

### **3/ Ví dụ (slide)**

```c
int a[4], b[4], c[4][3], d[4][3];

int *pa = a;
// pa là con trỏ chỉ mục trỏ tới a[0]
for (int i = 0; i < 4; i++) {
    *(pa + i) = i;
    // lưu giá trị vào a[i] thông qua pa
    b[i] = *(pa + i);
    // lấy a[i] thông qua pa rồi lưu vào b[i]
}

int *pc = (int *)c;
// mảng nhiều chiều phải ép kiểu, pc trỏ tới c[0][0]
for (int i = 0; i < 4; i++) {
    for (int j = 0; j < 3; j++) {
        *(pc + i * 3 + j) = i * 3 + j;
        // lưu giá trị vào c[i][j]
        d[i][j] = *(pc + i * 3 + j);
        // lấy c[i][j] rồi lưu vào d[i][j]
    }
}
```

***kết quả:*** a và b đều là 0 1 2 3; c và d đều là 0 tới 11 xếp theo hàng.

***Lưu ý***: **`sizeof(a)`** của mảng là kích thước **cả mảng** (4 × 4 = 16 byte), còn **`sizeof(pa)`** của con trỏ chỉ là kích thước **một địa chỉ** (8 byte trên máy 64-bit). **Con trỏ không biết mảng dài bao nhiêu.**

---

## **VI. Con trỏ kiểu `char` và chuỗi**

### **1/ Ví dụ**

```c
char s1[6] = {'H', 'e', 'l', 'l', 'o', '\0'};
char s2[] = "Ciao";
// s2 là mảng chứa bản sao của "Ciao", sửa được, vd s2[0] = 'c';
char *ps = "Aloha";
// ps là con trỏ tới hằng chuỗi, không được sửa ps[0] = 'a' (sập chương trình)
ps = s1;
// con trỏ thì đổi chỗ trỏ được
ps = s2;
// s2 = "Hi";
// lỗi vì tên mảng là con trỏ hằng, phải dùng strcpy(s2, "Hi")
```

### **2/ So sánh `char s[] = "Aloha";` và `char *ps = "Aloha";`**

- **Bản chất**: **`s[]`** là mảng 6 byte chứa **bản sao** chuỗi; **`*ps`** là con trỏ tới **hằng chuỗi** nằm ở **vùng chỉ đọc**.
- **Sửa kí tự**: **`s[]`** sửa được, **`*ps`** **không được**.
- **Trỏ sang chuỗi khác**: **`s[]`** không được (phải **`strcpy`**), **`*ps`** được (**`ps = s1;`**).
- **`sizeof`**: **`s[]`** ra 6, **`*ps`** ra 8 (kích thước con trỏ).

***Lưu ý***: slide ghi hàm **`strcopy(s1, s2)`**, hàm này **không tồn tại**, tên đúng là **`strcpy`**. Viết **`strcopy`** trong bài thi là lỗi biên dịch.

### **3/ `strtok`: hàm tách từ**

```c
char s[] = "This is a test";
// phải là mảng (vì strtok sửa chuỗi), không phải char *s = "..."
char *word = strtok(s, " ");
// lần 1 truyền chuỗi, trả về "This"
while (word != NULL) {
    printf("%s\n", word);
    word = strtok(NULL, " ");
    // mấy lần sau truyền NULL để đi tiếp
}
// tách xong thì s chỉ còn "This" (strtok đã thay các dấu cách bằng '\0')
```

---

## **VII. Mảng các con trỏ kiểu `char`**

### **1/ Ví dụ**

```c
char *errorMsgs[4] = {"Cannot Open File", "Read Error", "Write Error", "Media Failure"};
printf("%s", errorMsgs[1]);
// Read Error

char names[4][20] = {"An", "Binh", "Chau", "Dung"};
// so với mảng 2 chiều kí tự
```

### **2/ So sánh `char *a[4]` (mảng con trỏ) và `char a[4][20]` (mảng 2 chiều)**

- **Bộ nhớ**: mảng con trỏ thì chuỗi dài bao nhiêu chiếm bấy nhiêu; mảng 2 chiều thì dòng nào cũng 20 byte (phí nếu chuỗi ngắn).
- **Sửa nội dung chuỗi**: mảng con trỏ không được (nếu trỏ tới hằng chuỗi); mảng 2 chiều được.
- **Đổi chỗ 2 chuỗi**: mảng con trỏ chỉ cần đổi 2 con trỏ (nhanh); mảng 2 chiều phải **`strcpy`** 3 lần.
- **Nhập từ bàn phím**: mảng con trỏ không được (chưa có chỗ chứa); mảng 2 chiều được (như Chuỗi bài 16).

---

## **VIII. Tự kiểm tra**

***Câu 1.*** **`int a[5] = {10, 20, 30, 40, 50}; int *p = a + 1;`** thì **`printf("%d %d %d", *p, p[2], *(p + 3));`** in ra gì?

- ***đáp án:*** **`20 40 50`**. p trỏ tới **`a[1]`** nên **`p[2]`** là **`a[3]`**, **`*(p+3)`** là **`a[4]`**.

***Câu 2.*** **`int b[3][4]; int *p = (int *)b;`** thì **`b[2][1]`** là **`p[?]`**?

- ***đáp án:*** **`p[2 * 4 + 1] = p[9]`**.

***Câu 3.*** **`int *p[4]`** khác **`int (*p)[4]`** chỗ nào?

- ***đáp án:*** cái đầu là **mảng 4 con trỏ int**, cái sau là **1 con trỏ trỏ tới mảng 4 int**.

***Câu 4.*** sao **`scanf("%d", &n)`** cần **`&`** mà **`scanf("%s", s)`** thì không?

- ***đáp án:*** **`scanf`** cần **địa chỉ** để ghi vào. n là biến thường nên phải **`&n`**, còn **`s`** là tên mảng, **vốn đã là địa chỉ** rồi.

***Câu 5.*** **`char *t = "Hello"; t[0] = 'h';`** chạy được không?

- ***đáp án:*** **không**. t trỏ tới hằng chuỗi ở **vùng chỉ đọc**, sửa là sập. Muốn sửa thì khai báo **`char t[] = "Hello";`**.

***Câu 6.*** **`strcmp("abc", "abd")`** ra âm, 0 hay dương?

- ***đáp án:*** **âm**, vì kí tự khác nhau đầu tiên là **`'c' < 'd'`** nên "abc" đứng trước.

---

## **Bài tập về nhà**

***Đề: nhập mảng n số nguyên. Chỉ dùng con trỏ (không dùng dấu `[]` khi truy cập phần tử), hãy đảo ngược mảng rồi in ra.***

- Gợi ý: 2 con trỏ, một trỏ đầu, một trỏ cuối, đổi chỗ rồi nhích dần vào giữa (giống bài palindrome ở trên).
- Lời giải nằm ở đầu bài [Lab 07](./14-lab07.md).
