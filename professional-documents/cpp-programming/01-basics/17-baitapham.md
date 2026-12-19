---
id: bai-tap-ham
slug: /cpp-programming/bai-tap-ham
title: "(Lập Trình C) Bài tập Hàm"
sidebar_label: "(Lập Trình C) Bài tập Hàm"
sidebar_position: 17
description: "10 bài tập Hàm: lũy thừa, số nguyên tố, nhập xuất mảng, đếm phần tử lớn hơn trung bình cộng, tổng mảng, đảo mảng, hàng có tổng lớn nhất, đếm loại kí tự, đếm từ, tách từ"
---
---
## **Lời giải bài tập về nhà (Lab 08)**

***Đề: viết hàm `void insertArray(int arr[], int *n, int pos, int x)` chèn x vào vị trí pos của mảng n số nguyên, viết chương trình chính để kiểm tra.***

```c
#include <stdio.h>

#define MAX 100

void insertArray(int arr[], int *n, int pos, int x);

int main() {
    int a[MAX], n, pos, x;

    printf("Nhap so phan tu n: ");
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        printf("a[%d] = ", i);
        scanf("%d", &a[i]);
    }
    printf("Nhap vi tri pos (0..%d) va gia tri x: ", n);
    scanf("%d %d", &pos, &x);

    insertArray(a, &n, pos, x);
    printf("Mang sau khi chen: ");
    for (int i = 0; i < n; i++)
        printf("%d ", a[i]);
    printf("\n");
    return 0;
}

void insertArray(int arr[], int *n, int pos, int x) {
    for (int i = *n; i > pos; i--)
        arr[i] = arr[i - 1];
    arr[pos] = x;
    *n = *n + 1;
}
```

***test:*** 1 2 4 5, pos = 2, x = 3 ra 1 2 3 4 5; pos = 0 thì x đứng đầu; pos = n thì x đứng cuối.

- **`*n = *n + 1`** sửa luôn n trong main, nên lúc gọi phải truyền **`&n`**.

---

- 10 bài tập cho phần Hàm. Bài nào cũng theo khung: **nguyên mẫu ở đầu file, `main` ngay sau, định nghĩa hàm ở cuối**.

---

## **I. Bài 1. Lũy thừa không dùng `math.h`**

***Đề: viết hàm tính và trả về x mũ y với x là số thực, y là số nguyên dương (không dùng math.h). Gợi ý nguyên mẫu: `double power(double x, int y)`.***

***Ý tưởng:*** bắt đầu từ **`result = 1`**, nhân thêm x đúng y lần.

```c
#define _CRT_SECURE_NO_WARNINGS
#include <stdio.h>

// gọi tên hàm trước
double power(double x, int y);

int main() {
    double x;
    int y;
    printf("Nhap so thuc x: ");
    scanf("%lf", &x);
    printf("Nhap so nguyen duong y: ");
    scanf("%d", &y);
    //lấy x, y áp dụng vào tính toán
    printf("%.2f ^ %d = %.4f\n", x, y, power(x, y));
    return 0;
}
// viết ruột của hàm
double power(double x, int y) {
    double result = 1;
    for (int i = 1; i <= y; i++)
        result = result * x;
    return result;
}
```

***test:*** x = 2, y = 10 ra 1024.0000; x = 1.5, y = 3 ra 3.3750.

---

## **II. Bài 2. Kiểm tra số nguyên tố**

***Đề: viết hàm kiểm tra n có phải số nguyên tố, trả về 1 nếu phải, 0 nếu không. Gợi ý nguyên mẫu: `int isPrime(int n)`.***

***Ý tưởng:*** n < 2 thì không nguyên tố. Thử chia d từ 2 tới √n (**`d * d <= n`**), gặp ước là **`return 0`** luôn, thử hết mà không gặp thì **`return 1`**.

```c
#define _CRT_SECURE_NO_WARNINGS
#include <stdio.h>
//gọi tên hàm
int isPrime(int n);

int main() {
    int n;
    printf("Nhap so nguyen n: ");
    scanf("%d", &n);
    if (isPrime(n))
        printf("%d la so nguyen to\n", n);
    else
        printf("%d khong la so nguyen to\n", n);
    return 0;
}
//ruột của hàm
int isPrime(int n) {
    if (n < 2)
        return 0;
    for (int d = 2; d * d <= n; d++)
        if (n % d == 0)
            return 0;
    return 1;
}
```

***test:*** 2, 17 là số nguyên tố; 0, 1, 9, −5 thì không.

- **`return`** kết thúc hàm ngay nên khỏi cần biến cờ với **`break`** như Mảng bài 1.

---

## **III. Bài 3. Nhập và xuất mảng**

***Đề: viết 2 hàm riêng, một hàm nhập các phần tử cho mảng 1 chiều số nguyên, một hàm xuất mảng ra màn hình. Gợi ý nguyên mẫu: `void inputArray(int arr[], int n)` và `void printArray(int arr[], int n)`.***

***Ý tưởng:*** mảng truyền vào hàm là **truyền địa chỉ**, nên **`inputArray`** ghi thẳng vào mảng của main.

```c
#include <stdio.h>

#define MAX 100

void inputArray(int arr[], int n);
void printArray(int arr[], int n);

int main() {
    int a[MAX], n;

    printf("Nhap so phan tu n: ");
    scanf("%d", &n);
    inputArray(a, n);
    printArray(a, n);
    return 0;
}

void inputArray(int arr[], int n) {
    for (int i = 0; i < n; i++) {
        printf("a[%d] = ", i);
        scanf("%d", &arr[i]);
    }
}

void printArray(int arr[], int n) {
    printf("Mang: ");
    for (int i = 0; i < n; i++)
        printf("%d ", arr[i]);
    printf("\n");
}
```

***test:*** n = 3, nhập 5 −2 7 ra Mang: 5 −2 7.

---

## **IV. Bài 4. Đếm phần tử lớn hơn trung bình cộng**

***Đề: viết hàm đếm số phần tử lớn hơn trung bình cộng của mảng 1 chiều số nguyên. Gợi ý nguyên mẫu: `int countGreateThanMean(int arr[], int n)`.***

***Ý tưởng:*** giống Mảng bài 2, **duyệt 2 lần**: lần 1 tính trung bình cộng, lần 2 đếm.

```c
#include <stdio.h>

#define MAX 100

void inputArray(int arr[], int n);
int countGreateThanMean(int arr[], int n);

int main() {
    int a[MAX], n;

    printf("Nhap so phan tu n: ");
    scanf("%d", &n);
    inputArray(a, n);
    printf("So phan tu lon hon trung binh cong: %d\n", countGreateThanMean(a, n));
    return 0;
}

void inputArray(int arr[], int n) {
    for (int i = 0; i < n; i++) {
        printf("a[%d] = ", i);
        scanf("%d", &arr[i]);
    }
}

int countGreateThanMean(int arr[], int n) {
    double sum = 0, mean;
    int count = 0;
    for (int i = 0; i < n; i++)
        sum = sum + arr[i];
    mean = sum / n;
    for (int i = 0; i < n; i++)
        if (arr[i] > mean)
            count++;
    return count;
}
```

***test:*** 1 2 3 4 10 có trung bình 4 nên ra 1; 1 2 3 4 có trung bình 2.5 nên ra 2.

---

## **V. Bài 5. Tổng các phần tử của mảng**

***Đề: viết hàm tính tổng các phần tử của mảng 1 chiều số nguyên. Gợi ý nguyên mẫu: `int sumArray(int arr[], int n)`.***

```c
#include <stdio.h>

#define MAX 100

void inputArray(int arr[], int n);
int sumArray(int arr[], int n);

int main() {
    int a[MAX], n;

    printf("Nhap so phan tu n: ");
    scanf("%d", &n);
    inputArray(a, n);
    printf("Tong cac phan tu: %d\n", sumArray(a, n));
    return 0;
}

void inputArray(int arr[], int n) {
    for (int i = 0; i < n; i++) {
        printf("a[%d] = ", i);
        scanf("%d", &arr[i]);
    }
}

int sumArray(int arr[], int n) {
    int sum = 0;
    for (int i = 0; i < n; i++)
        sum = sum + arr[i];
    return sum;
}
```

***test:*** 1 2 3 4 ra 10.

---

## **VI. Bài 6. Đảo ngược mảng**

***Đề: viết hàm đảo ngược thứ tự các phần tử trong mảng 1 chiều (đổi trực tiếp trên mảng truyền vào, không phải chỉ in ngược). Gợi ý nguyên mẫu: `void reverseArray(int arr[], int n)`.***

***Ý tưởng:*** đổi chỗ **`arr[i]`** với **`arr[n - 1 - i]`**, i chạy tới **giữa mảng** (**`i < n / 2`**).

```c
#include <stdio.h>

#define MAX 100

void inputArray(int arr[], int n);
void printArray(int arr[], int n);
void reverseArray(int arr[], int n);

int main() {
    int a[MAX], n;

    printf("Nhap so phan tu n: ");
    scanf("%d", &n);
    inputArray(a, n);
    reverseArray(a, n);
    printArray(a, n);
    return 0;
}

void inputArray(int arr[], int n) {
    for (int i = 0; i < n; i++) {
        printf("a[%d] = ", i);
        scanf("%d", &arr[i]);
    }
}

void printArray(int arr[], int n) {
    printf("Mang: ");
    for (int i = 0; i < n; i++)
        printf("%d ", arr[i]);
    printf("\n");
}

void reverseArray(int arr[], int n) {
    for (int i = 0; i < n / 2; i++) {
        int t = arr[i];
        arr[i] = arr[n - 1 - i];
        arr[n - 1 - i] = t;
    }
}
```

***test:*** 1 2 3 4 5 ra 5 4 3 2 1; 1 2 3 4 ra 4 3 2 1.

- i chạy hết mảng thay vì tới giữa là **đổi 2 lần**, mảng về lại như cũ.
- Hàm sửa được mảng gốc vì mảng truyền bằng địa chỉ, khỏi cần con trỏ hay **`return`**.

---

## **VII. Bài 7. Hàng có tổng lớn nhất**

***Đề: viết hàm xác định hàng có tổng các phần tử lớn nhất của ma trận m × n số thực, trả về chỉ số của hàng đó. Gợi ý nguyên mẫu: `int findMaxSumRow(int mat[][100], int m, int n)`.***

***Ý tưởng:*** tính tổng từng hàng (cố định i chạy j), giữ lại **chỉ số** của hàng có tổng lớn nhất. Hàng đầu tiên (**`i == 0`**) thì lấy luôn làm mốc.

```c
#include <stdio.h>

#define MAX 100

int findMaxSumRow(double mat[][MAX], int m, int n);

int main() {
    double a[MAX][MAX];
    int m, n;

    printf("Nhap so hang m va so cot n: ");
    scanf("%d %d", &m, &n);
    for (int i = 0; i < m; i++)
        for (int j = 0; j < n; j++) {
            printf("a[%d][%d] = ", i, j);
            scanf("%lf", &a[i][j]);
        }
    printf("Hang co tong lon nhat: %d\n", findMaxSumRow(a, m, n));
    return 0;
}

int findMaxSumRow(double mat[][MAX], int m, int n) {
    int maxRow = 0;
    double maxSum;
    for (int i = 0; i < m; i++) {
        double sum = 0;
        for (int j = 0; j < n; j++)
            sum = sum + mat[i][j];
        if (i == 0 || sum > maxSum) {
            maxSum = sum;
            maxRow = i;
        }
    }
    return maxRow;
}
```

***test:***

- 3 × 2: 1 2 / 5.5 0.5 / −1 −2 có tổng 3, 6, −3 ra hàng **1**
- 2 × 2 toàn số âm: −5 −1 / −3 −2 có tổng −6, −5 ra hàng **1**

***Lưu ý***:

- Đề nói **số thực** mà nguyên mẫu gợi ý ghi **`int mat[][100]`**, nên code dùng **`double mat[][MAX]`** theo đề.
- Không khởi tạo **`maxSum = 0`**, vì ma trận toàn số âm thì không hàng nào vượt được 0.

---

## **VIII. Bài 8. Đếm chữ hoa, chữ thường, chữ số**

***Đề: viết hàm nhận vào một chuỗi, đếm và in ra số chữ cái in hoa, số chữ cái in thường và số chữ số trong chuỗi. Gợi ý nguyên mẫu: `void countCharacters(char str[])`.***

***Ý tưởng:*** bậc thang **`isupper`**, **`islower`**, **`isdigit`** như Chuỗi bài 4. Đề bảo hàm **in ra** nên hàm là **`void`** và **`printf`** bên trong.

```c
#include <stdio.h>
#include <string.h>
#include <ctype.h>

void countCharacters(char str[]);

int main() {
    char s[256];

    printf("Nhap chuoi: ");
    fgets(s, 256, stdin);
    s[strcspn(s, "\n")] = '\0';
    countCharacters(s);
    return 0;
}

void countCharacters(char str[]) {
    int upper = 0, lower = 0, digits = 0;
    for (int i = 0; str[i] != '\0'; i++) {
        if (isupper(str[i]))
            upper++;
        else if (islower(str[i]))
            lower++;
        else if (isdigit(str[i]))
            digits++;
    }
    printf("So chu in hoa: %d\n", upper);
    printf("So chu in thuong: %d\n", lower);
    printf("So chu so: %d\n", digits);
}
```

***test:*** "Hello World 2026 ABc" ra 4 chữ hoa, 9 chữ thường, 4 chữ số.

---

## **IX. Bài 9. Đếm số từ**

***Đề: viết hàm đếm số từ trong chuỗi, biết từ là cụm kí tự viết liền nhau và các từ cách nhau bởi dấu cách hoặc dấu câu. Ví dụ "Ngon ngu lap trinh C." có 5 từ. Gợi ý nguyên mẫu: `int countWords(char str[])`.***

***Ý tưởng:***

- Như Chuỗi bài 3, đếm **chỗ bắt đầu của từ**: kí tự không phải dấu phân cách mà **đứng đầu chuỗi** hoặc **ngay sau một dấu phân cách**.
- Dấu phân cách là dấu cách hoặc dấu câu, viết thành hàm phụ **`isSeparator`** (dùng **`isspace`**, **`ispunct`** của **`ctype.h`**) để dùng lại ở bài 10.

```c
#include <stdio.h>
#include <string.h>
#include <ctype.h>

int isSeparator(char c);
int countWords(char str[]);

int main() {
    char s[256];

    printf("Nhap chuoi: ");
    fgets(s, 256, stdin);
    s[strcspn(s, "\n")] = '\0';
    printf("So tu: %d\n", countWords(s));
    return 0;
}

int isSeparator(char c) {
    return isspace(c) || ispunct(c);
}

int countWords(char str[]) {
    int count = 0;
    for (int i = 0; str[i] != '\0'; i++)
        if (!isSeparator(str[i]) && (i == 0 || isSeparator(str[i - 1])))
            count++;
    return count;
}
```

***test:*** "Ngon ngu lap trinh C." ra 5; "  Xin chao,ban!  " ra 3; chuỗi rỗng ra 0.

---

## **X. Bài 10. Tách và đếm các từ**

***Đề: viết hàm tách và đếm các từ trong chuỗi, trả về số từ và lưu các từ vào mảng 2 chiều kiểu char. Gợi ý nguyên mẫu: `int getWords(char str[], char words[][51])`, giả sử từ dài tối đa 50 kí tự.***

***Ý tưởng:*** y như tách chuỗi ở Lab 07: bỏ qua dấu phân cách, nhớ **`beginIdx`**, chạy hết từ, nhớ **`endIdx`**, rồi chép đoạn đó vào **`words[count]`** và đặt **`'\0'`**.

```c
#include <stdio.h>
#include <string.h>
#include <ctype.h>

int isSeparator(char c);
int getWords(char str[], char words[][51]);

int main() {
    char s[256], words[128][51];
    int n;

    printf("Nhap chuoi: ");
    fgets(s, 256, stdin);
    s[strcspn(s, "\n")] = '\0';

    n = getWords(s, words);
    printf("So tu: %d\n", n);
    for (int i = 0; i < n; i++)
        printf("%s\n", words[i]);
    return 0;
}

int isSeparator(char c) {
    return isspace(c) || ispunct(c);
}

int getWords(char str[], char words[][51]) {
    int len = strlen(str), i = 0, count = 0;
    while (i < len) {
        while (i < len && isSeparator(str[i]))
            i++;
        int beginIdx = i;
        while (i < len && !isSeparator(str[i]))
            i++;
        int endIdx = i;
        if (beginIdx < endIdx) {
            int k = 0;
            for (int t = beginIdx; t < endIdx && k < 50; t++) {
                words[count][k] = str[t];
                k++;
            }
            words[count][k] = '\0';
            count++;
        }
    }
    return count;
}
```

***test:*** "Ngon ngu lap trinh C." ra 5 từ Ngon / ngu / lap / trinh / C; "Xin chao,ban!!" ra 3 từ.

- **`k < 50`** chặn từ dài quá 50 kí tự, chừa 1 ô cho **`'\0'`** (vì vậy cột là 51).
- Chuỗi 256 kí tự có tối đa 128 từ nên mảng **`words[128][51]`** là đủ.

---

## **Bài tập về nhà**

***Đề: viết chương trình nhập điểm của n sinh viên (lưu vào mảng), định nghĩa các hàm để: nhập điểm, tính điểm trung bình, đếm số sinh viên đạt (điểm ≥ 5), tìm điểm cao nhất.***

- Gợi ý: đây đúng dạng đề kiểm tra, "định nghĩa các hàm để thực hiện 3, 4 chức năng, dùng mảng lưu dữ liệu". Làm theo khung mục VI bài Hàm.
- Lời giải nằm ở đầu bài [Phụ lục](./18-phuluc.md).
