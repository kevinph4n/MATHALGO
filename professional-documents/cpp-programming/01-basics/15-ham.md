---
id: ham
slug: /cpp-programming/ham
title: "(Lập Trình C) Hàm (Functions)"
sidebar_label: "(Lập Trình C) Hàm (Functions)"
sidebar_position: 15
description: "Định nghĩa hàm; Tham số và đối số; return; Phạm vi biến; Gọi bằng giá trị vs gọi bằng địa chỉ; Truyền mảng cho hàm; Nguyên mẫu hàm; Viết lại bài mảng theo kiểu chia hàm; Đệ quy"
---
---
## **Lời giải bài tập về nhà (Lab 07)**

***Đề: nhập 2 chuỗi S1, S2. Đếm số lần S2 xuất hiện trong S1. Ví dụ S1 = "con meo con cho con", S2 = "con" ra 3.***

```c
#include <stdio.h>
#include <string.h>

int main() {
    char s1[256], s2[256];
    int len1, len2, count = 0;

    printf("Nhap chuoi S1: ");
    fgets(s1, 256, stdin);
    s1[strcspn(s1, "\n")] = '\0';
    printf("Nhap chuoi S2: ");
    fgets(s2, 256, stdin);
    s2[strcspn(s2, "\n")] = '\0';

    len1 = strlen(s1);
    len2 = strlen(s2);
    for (int i = 0; i <= len1 - len2; i++) {
        int j = 0;
        while (j < len2 && s1[i + j] == s2[j])
            j++;
        if (j == len2)
            count++;
    }

    printf("S2 xuat hien %d lan trong S1\n", count);
    return 0;
}
```

***test:*** ví dụ của đề ra 3; "aaaa" với "aa" ra 3 (đếm cả các lần chồng lên nhau).

- Lấy đúng vòng so khớp của thuật toán tìm chuỗi con ở Lab 07, chỉ khác là khớp thì **đếm rồi đi tiếp** chứ không bật cờ để dừng.

---

## **I. Định nghĩa hàm**

### **1/ Cú pháp**

```c
<kiểu trả về> <tên hàm>(<danh sách tham số>) {
    <các lệnh trong thân hàm>
}
```

***ví dụ***
```c
double computeRectangleArea(double length, double width) {
    // length, width là tham số
    double area = length * width;
    return area;
}

int main() {
    double area = computeRectangleArea(3.0, 2.0);
    // 3.0, 2.0 là đối số
    return 0;
}
```

### **2/ Thuật ngữ**

- **Tham số (parameter)**: biến khai báo trong ngoặc ở **chỗ định nghĩa hàm**, để hứng dữ liệu.
- **Đối số (argument)**: giá trị thật truyền vào **lúc gọi hàm**.
- **Kiểu trả về**: kiểu của giá trị hàm gửi lại. **`void`** là không trả về gì.
- **Biểu thức gọi hàm**: **`<tên hàm>(<danh sách đối số>)`**, là lệnh cho hàm chạy, vd **`sum(5, 10)`**.

***lệnh `return`***

- **Kết thúc hàm ngay lập tức** và gửi giá trị về chỗ gọi.
- Hàm **`void`** có thể không có return (hoặc **`return;`** để thoát sớm). Hàm không phải void thì **bắt buộc có** return.
- Có thể có **nhiều return** (vd trong if/else), nhưng mỗi lần chạy **chỉ một cái** được chạy.

---

## **II. Phạm vi biến**

- **Biến cục bộ**: khai báo **trong hàm** (kể cả tham số), chỉ xài được **trong hàm đó**, hàm chạy xong là mất. 2 hàm khác nhau có biến cùng tên **`i`** thì vẫn là **2 biến riêng**.
- **Biến toàn cục**: khai báo **ngoài mọi hàm**, hàm nào cũng xài được. Tiện nhưng khó kiểm soát, bài thi nên tránh, truyền qua tham số cho chắc.
- **Thân hàm** là riêng tư, các lệnh trong đó **chỉ chạy khi hàm được gọi**.
- **Tên hàm**: gọi được ở bất kỳ đâu **sau chỗ** đã khai báo nguyên mẫu hoặc định nghĩa.

***Có thể bạn không biết...***: biến **`static`** trong hàm thì **giữ giá trị giữa các lần gọi**, vd dùng để đếm hàm đã được gọi bao nhiêu lần.

---

## **III. Gọi bằng giá trị vs gọi bằng địa chỉ**

### **1/ Ví dụ**

```c
void swapByValue(int x, int y) {
    // x, y là bản sao
    int t = x; x = y; y = t;
    // chỉ đổi bản sao, u, v ngoài main không đổi
}

void swapByAddress(int *x, int *y) {
    // x, y giữ địa chỉ của u, v
    int t = *x; *x = *y; *y = t;
    // đổi ngay tại địa chỉ, u, v đổi thật
}

int u = 1, v = 2;
swapByValue(u, v);
// u = 1, v = 2
swapByAddress(&u, &v);
// u = 2, v = 1
```

### **2/ So sánh**

- **Gọi bằng giá trị**: truyền vào hằng, biến hay biểu thức; tham số là biến thường (**`int x`**); sửa tham số **không ảnh hưởng** bên ngoài. Dùng khi hàm chỉ cần **đọc** dữ liệu.
- **Gọi bằng địa chỉ**: truyền vào **địa chỉ** (**`&a`**); tham số là **con trỏ** (**`int *x`**); sửa qua **`*x`** là **sửa luôn biến bên ngoài**. Dùng khi hàm cần **sửa biến bên ngoài** hoặc **trả về nhiều kết quả**.

### **3/ Cách hiểu**

- **`scanf("%d", &n)`** chính là **gọi bằng địa chỉ**: scanf cần sửa n nên phải đưa nó địa chỉ của n.
- Muốn một hàm "trả về" **2 giá trị** (vd cả min lẫn max) thì truyền **2 địa chỉ** vào rồi gán qua con trỏ, xem **`findMinMax`** ở mục VI.

---

## **IV. Truyền mảng cho hàm**

### **1/ Quy tắc**

- Truyền mảng là **truyền địa chỉ phần tử đầu**, **không sao chép** mảng, nên hàm **sửa được mảng gốc**.
- Vào trong hàm thì **không còn biết mảng dài bao nhiêu** (**`sizeof(arr)`** chỉ ra 8), nên phải **truyền thêm số phần tử**.

### **2/ Cách khai báo tham số**

- **Mảng 1 chiều**: **`int arr[]`** hoặc **`int *arr`**, kèm **`int n`**
- **Mảng 2 chiều**: **`int arr[][SO_COT]`** hoặc **`int (*arr)[SO_COT]`**, kèm **`int m, int n`**
- **Mảng 3 chiều**: **`int arr[][SO_HANG][SO_COT]`** hoặc **`int (*arr)[SO_HANG][SO_COT]`**, kèm **`int l, int m, int n`**
- **Chuỗi**: **`char s[]`** hoặc **`char *s`**, **không cần** truyền độ dài vì đã có **`'\0'`**

***ví dụ***
```c
#define NUM_OF_COL 4
void inputArr1D(int arr[], int n) {
    for (int i = 0; i < n; i++)
        scanf("%d", &arr[i]);
}
void inputArr2D(int arr[][NUM_OF_COL], int m, int n) {
    // bắt buộc ghi số cột
    for (int i = 0; i < m; i++)
        for (int j = 0; j < n; j++)
            scanf("%d", &arr[i][j]);
}
int a[5], b[2][NUM_OF_COL];
inputArr1D(a, 5);
// truyền tên mảng, không có [] và không có &
inputArr2D(b, 2, NUM_OF_COL);
```

***tại sao mảng 2 chiều bắt buộc ghi số cột?*** để máy tính được **`arr[i][j]`** nằm ở đâu (đầu mảng + **i × số cột + j**). Không biết số cột thì không biết 1 hàng dài bao nhiêu để nhảy qua. Số hàng thì không cần.

***Có thể bạn không biết...***: hàm **chỉ đọc** mảng (xuất, tính tổng) thì khai báo **`const int arr[]`**, lỡ tay gán **`arr[i] = ...`** là trình biên dịch báo lỗi liền.

---

## **V. Nguyên mẫu hàm (prototype)**

```c
int sum(int a, int b);
// nguyên mẫu báo trước là "có hàm sum", kết thúc bằng ;

int main() {
    printf("%d", sum(5, 10));
    // gọi trước chỗ định nghĩa nên cần nguyên mẫu ở trên
    return 0;
}

int sum(int a, int b) {
    // định nghĩa thật
    return a + b;
}
```

- Nguyên mẫu **không thay được định nghĩa**, thiếu định nghĩa là lỗi.
- Trong nguyên mẫu được **bỏ tên tham số**: **`int sum(int, int);`**.
- ***thói quen tốt:*** nguyên mẫu để **đầu file**, **`main`** ngay sau, định nghĩa các hàm để **cuối**. Đọc main là thấy hết luồng chương trình.

---

## **VI. Ví dụ: viết lại bài mảng theo kiểu chia hàm**

- Gộp Mảng bài 1 + bài 2 + tìm min/max, **mỗi việc một hàm**.
- Đề kiểm tra hay yêu cầu **"viết hàm ..."**, nên tập viết theo khung này.

```c
#include <stdio.h>

#define MAX 100

void inputArray(int arr[], int n);
void outputArray(int arr[], int n);
int isPrime(int x);
int sumPrimes(int arr[], int n);
double mean(int arr[], int n);
int countGreater(int arr[], int n, double value);
void findMinMax(int arr[], int n, int *minValue, int *maxValue);

int main() {
    int a[MAX], n, minValue, maxValue;

    printf("Nhap so phan tu n: ");
    scanf("%d", &n);
    inputArray(a, n);
    outputArray(a, n);

    printf("Tong cac so nguyen to: %d\n", sumPrimes(a, n));
    double m = mean(a, n);
    printf("Mean = %.2f, so phan tu lon hon mean: %d\n", m, countGreater(a, n, m));
    findMinMax(a, n, &minValue, &maxValue);
    printf("Min = %d, Max = %d\n", minValue, maxValue);
    return 0;
}

void inputArray(int arr[], int n) {
    for (int i = 0; i < n; i++) {
        printf("a[%d] = ", i);
        scanf("%d", &arr[i]);
    }
}

void outputArray(int arr[], int n) {
    printf("Mang: ");
    for (int i = 0; i < n; i++)
        printf("%d ", arr[i]);
    printf("\n");
}

int isPrime(int x) {
    if (x < 2)
        return 0;
    for (int d = 2; d * d <= x; d++)
        if (x % d == 0)
            return 0;
    return 1;
}

int sumPrimes(int arr[], int n) {
    int sum = 0;
    for (int i = 0; i < n; i++)
        if (isPrime(arr[i]))
            sum = sum + arr[i];
    return sum;
}

double mean(int arr[], int n) {
    double sum = 0;
    for (int i = 0; i < n; i++)
        sum = sum + arr[i];
    return sum / n;
}

int countGreater(int arr[], int n, double value) {
    int count = 0;
    for (int i = 0; i < n; i++)
        if (arr[i] > value)
            count++;
    return count;
}

void findMinMax(int arr[], int n, int *minValue, int *maxValue) {
    *minValue = arr[0];
    *maxValue = arr[0];
    for (int i = 1; i < n; i++) {
        if (arr[i] < *minValue)
            *minValue = arr[i];
        if (arr[i] > *maxValue)
            *maxValue = arr[i];
    }
}
```

***test:*** 2 3 4 9 11 1 ra tổng nguyên tố 16, mean 5.00, 2 phần tử lớn hơn mean, min 1, max 11.

***GHI NHỚ: cách thiết kế hàm***

- **Mỗi hàm làm một việc**, tên là **động từ** (**`inputArray`**, **`sumPrimes`**).
- Hàm tính toán thì **`return` kết quả**, **đừng `printf` bên trong**, để chỗ gọi tự quyết in hay xài tiếp.
- Hàm kiểm tra đúng/sai thì trả về **1/0**, tên bắt đầu bằng **`is`**: **`if (isPrime(x))`** đọc như tiếng Anh luôn.
- Cần trả **nhiều giá trị** thì dùng tham số con trỏ (**`findMinMax`**).

---

## **VII. Đệ quy (mở rộng)**

```c
long long fact(int n) {
    if (n <= 1)
        return 1;
        // điểm dừng, thiếu là đệ quy vô tận
    return n * fact(n - 1);
    // gọi lại chính nó với bài toán nhỏ hơn
}
// fact(5) = 5 * fact(4) = 5 * 4 * fact(3) = ... = 120
```

- **Hàm đệ quy** là hàm **tự gọi lại chính nó**.
- Lúc nào cũng cần 2 phần: **điểm dừng** và **bước làm bài toán nhỏ lại**.
- Bài nào làm được bằng vòng lặp thì vòng lặp thường **nhanh và an toàn hơn**.

---

## **VIII. Tự kiểm tra**

***Câu 1.***
```c
void f(int x) { x = x * 2; }
void g(int *x) { *x = *x * 2; }
int a = 5; f(a); g(&a); printf("%d", a);
```
in ra gì?

- ***đáp án:*** **10**. f nhận **bản sao** nên a không đổi, g nhận **địa chỉ** nên nhân đôi a thật.

***Câu 2.*** trong main có **`int arr[10];`** thì **`sizeof(arr) = 40`**. Truyền arr vào **`void h(int arr[])`** rồi in **`sizeof(arr)`** trong h thì ra bao nhiêu?

- ***đáp án:*** **8** (máy 64-bit). Trong hàm thì arr **chỉ là con trỏ**, nên mới phải truyền thêm n.

***Câu 3.*** **`void z(int arr[], int n)`** gán hết **`arr[i] = 0`**. Gọi **`z(a, 5)`** xong thì mảng a trong main có bị đổi không?

- ***đáp án:*** **có**. Mảng truyền bằng địa chỉ nên hàm sửa thẳng trên mảng gốc.

***Câu 4.*** gọi hàm trước chỗ định nghĩa mà không có nguyên mẫu thì sao?

- ***đáp án:*** lỗi biên dịch, hoặc ra cảnh báo **"implicit declaration"** rồi chạy sai. Cứ khai báo nguyên mẫu ở đầu file cho chắc.

***Câu 5.*** tham số mảng 2 chiều viết **`void f(int arr[][], int m, int n)`** được không?

- ***đáp án:*** **không**, phải ghi số cột: **`int arr[][N]`**.

---

## **Bài tập về nhà**

***Đề: viết 2 hàm rồi gọi thử trong main:***

1. **`void divide(int a, int b, int *quotient, int *remainder)`**: trả về cả thương nguyên và số dư của a chia b qua 2 con trỏ.
2. **`int isPalindromeNumber(int n)`**: trả về 1 nếu n là số đối xứng (vd 12321), 0 nếu không.

- Gợi ý: hàm 2 lấy lại đúng lời giải bài tập về nhà ở đầu bài Mảng và Chuỗi, chỉ cần gói vào hàm.
- Lời giải nằm ở đầu bài [Lab 08](./16-lab08.md).
