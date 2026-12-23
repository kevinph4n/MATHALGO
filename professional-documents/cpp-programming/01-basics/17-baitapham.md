---
id: bai-tap-ham
slug: /cpp-programming/bai-tap-ham
title: "(Lập Trình C) Bài tập Hàm"
sidebar_label: "(Lập Trình C) Bài tập Hàm"
sidebar_position: 17
description: "8 bài tập Hàm: lũy thừa nhanh, ước chung lớn nhất và rút gọn phân số, số nguyên tố sinh đôi, thống kê mảng và trung vị, tìm kiếm nhị phân, ma trận, đếm loại kí tự qua con trỏ, đảo thứ tự từ"
---
---
Mọi bài dưới đều viết theo khung ở bài Hàm: **nguyên mẫu ở đầu file, `main` ngay sau, định nghĩa các hàm ở cuối**. Hàm tính toán thì `return` kết quả, còn in ra là việc của `main`.

---

## **I. Bài 1. Lũy thừa nhanh**

***Đề: viết hàm `double luyThua(double x, int y)` trả về `x` mũ `y`, với `y` là số nguyên bất kỳ (có thể âm), không dùng `math.h`. Trong `main` nhập `x`, `y` rồi in kết quả với tối đa 10 chữ số có nghĩa.***

***Ý tưởng:***
- Cách thẳng là nhân `x` với chính nó `y` lần, mất `y` phép nhân. Với `y` cỡ 1 tỷ thì quá chậm.
- **Lũy thừa nhanh** dựa trên 2 đẳng thức: `x^(2k) = (x²)^k` và `x^(2k+1) = x × (x²)^k`. Mỗi bước bình phương cơ số và **chia đôi số mũ**, nên chỉ mất khoảng `log₂(y)` bước. Với `y` cỡ 1 tỷ chỉ khoảng 30 bước.
- `y` âm thì `x^y = 1 / x^(−y)`.

```c
#include <stdio.h>

double luyThua(double x, int y);

int main() {
    double x;
    int y;
    printf("Nhap x va y: ");
    scanf("%lf %d", &x, &y);
    printf("%.10g\n", luyThua(x, y));
    return 0;
}

double luyThua(double x, int y) {
    long long e = y;              // dùng long long để -y không bị tràn
    if (e < 0) {
        x = 1 / x;
        e = -e;
    }
    double kq = 1;
    while (e > 0) {
        if (e % 2 == 1)
            kq *= x;
        x *= x;
        e /= 2;
    }
    return kq;
}
```

***Test:***
- `2 10` ra `1024`
- `1.5 3` ra `3.375`
- `2 -3` ra `0.125`
- `1.000001 1000000` ra `2.718280469`, rất gần số `e = 2.71828...`, vì `(1 + 1/n)^n` tiến về `e` khi `n` lớn. Chỉ mất khoảng 20 bước chứ không phải 1 triệu.

***Chạy tay với `x = 3`, `y = 13`:*** `13` ở hệ 2 là `1101`. Mỗi bit 1 nhân thêm cơ số đang có vào kết quả: `3^1 × 3^4 × 3^8 = 3 × 81 × 6561 = 1594323 = 3^13` ✓

---

## **II. Bài 2. Ước chung lớn nhất và rút gọn phân số**

***Đề: viết hàm `int ucln(int a, int b)` theo thuật toán Euclid, và hàm `void rutGon(int *tu, int *mau)` rút gọn phân số tại chỗ, mẫu luôn dương. Trong `main` nhập 2 phân số `a/b` và `c/d` (b, d khác 0), in tổng của chúng ở dạng tối giản.***

***Ý tưởng:***
- **Thuật toán Euclid**: `ucln(a, b) = ucln(b, a mod b)`, lặp tới khi `b = 0` thì `a` là đáp án. Vì sao đúng? Số nào chia hết cả `a` lẫn `b` thì cũng chia hết `a mod b = a − q × b`, và ngược lại, nên 2 cặp có chung tập ước.
- `rutGon` cần sửa cả tử lẫn mẫu nên nhận **2 con trỏ**.
- Tổng `a/b + c/d = (a × d + c × b) / (b × d)`, rồi rút gọn.

```c
#include <stdio.h>

int ucln(int a, int b);
void rutGon(int *tu, int *mau);

int main() {
    int a, b, c, d;
    printf("Nhap a b c d: ");
    scanf("%d %d %d %d", &a, &b, &c, &d);
    int tu = a * d + c * b;
    int mau = b * d;
    rutGon(&tu, &mau);
    if (mau == 1)
        printf("%d\n", tu);
    else
        printf("%d/%d\n", tu, mau);
    return 0;
}

int ucln(int a, int b) {
    if (a < 0) a = -a;
    if (b < 0) b = -b;
    while (b != 0) {
        int r = a % b;
        a = b;
        b = r;
    }
    return a;
}

void rutGon(int *tu, int *mau) {
    int g = ucln(*tu, *mau);
    if (g == 0)
        return;
    *tu /= g;
    *mau /= g;
    if (*mau < 0) {
        *tu = -*tu;
        *mau = -*mau;
    }
}
```

***Test:***
- `1 6 1 3` ra `1/2` (vì `1/6 + 2/6 = 3/6`)
- `3 4 -1 4` ra `1/2`
- `2 3 1 -3` ra `1/3`
- `5 2 1 2` ra `3`

***Chạy tay `ucln(252, 105)`:*** `(252, 105)` thành `(105, 42)` thành `(42, 21)` thành `(21, 0)`, đáp án `21`. Chỉ 3 bước, trong khi thử từng ước từ 105 trở xuống mất hơn 80 bước.

---

## **III. Bài 3. Số nguyên tố sinh đôi**

***Đề: viết hàm `int laNguyenTo(int n)`. Trong `main` nhập `a`, `b` (2 ≤ a ≤ b ≤ 100 000), in số lượng số nguyên tố trong đoạn `[a, b]` và mọi cặp **số nguyên tố sinh đôi** `(p, p + 2)` nằm trọn trong đoạn đó.***

***Ý tưởng:*** có hàm `laNguyenTo` rồi thì `main` đọc như văn xuôi: `if (laNguyenTo(p) && laNguyenTo(p + 2))`. Đó là lợi ích lớn nhất của chia hàm: **mỗi đoạn code đặt một cái tên**.

```c
#include <stdio.h>

int laNguyenTo(int n);

int main() {
    int a, b, dem = 0;
    printf("Nhap a b: ");
    scanf("%d %d", &a, &b);

    for (int p = a; p <= b; p++)
        if (laNguyenTo(p))
            dem++;
    printf("Co %d so nguyen to\n", dem);

    printf("Cap sinh doi:");
    for (int p = a; p + 2 <= b; p++)
        if (laNguyenTo(p) && laNguyenTo(p + 2))
            printf(" (%d, %d)", p, p + 2);
    printf("\n");
    return 0;
}

int laNguyenTo(int n) {
    if (n < 2)
        return 0;
    for (int d = 2; d * d <= n; d++)
        if (n % d == 0)
            return 0;
    return 1;
}
```

***Test:***
- `2 50` ra `15` số nguyên tố, các cặp `(3, 5) (5, 7) (11, 13) (17, 19) (29, 31) (41, 43)`
- `90 100` ra `1` số nguyên tố (97), không có cặp nào

***Có thể bạn chưa biết***: có vô hạn số nguyên tố (Euclid chứng minh từ hơn 2 000 năm trước), nhưng có **vô hạn cặp sinh đôi** hay không thì tới giờ vẫn chưa ai chứng minh được. Đó là **giả thuyết số nguyên tố sinh đôi**, một trong những câu hỏi mở nổi tiếng nhất của toán học.

---

## **IV. Bài 4. Thống kê mảng và trung vị**

***Đề: viết các hàm `void nhapMang(double a[], int n)`, `double trungBinh(const double a[], int n)`, `void sapXep(double a[], int n)` và `double trungVi(double a[], int n)`. Trong `main` nhập `n` (n ≤ 100) và mảng điểm, in trung bình và trung vị.***

***Ý tưởng:***
- **Trung vị** là giá trị đứng giữa khi xếp tăng dần. `n` lẻ thì lấy phần tử chính giữa, `n` chẵn thì lấy trung bình 2 phần tử giữa.
- Trung vị **ít bị ảnh hưởng bởi giá trị lệch hẳn** so với trung bình. Một lớp có 9 bạn 5 điểm và 1 bạn 0 điểm thì trung bình tụt còn 4.5, nhưng trung vị vẫn là 5. Vì vậy thống kê lương hay giá nhà người ta hay dùng trung vị.
- `trungVi` gọi `sapXep`, nên nó **làm đổi thứ tự mảng gốc**. Hàm nào chỉ đọc mảng thì khai báo `const` như `trungBinh`.

```c
#include <stdio.h>

#define MAX 100

void nhapMang(double a[], int n);
double trungBinh(const double a[], int n);
void sapXep(double a[], int n);
double trungVi(double a[], int n);

int main() {
    double a[MAX];
    int n;
    printf("Nhap n: ");
    scanf("%d", &n);
    nhapMang(a, n);
    printf("Trung binh: %.2f\n", trungBinh(a, n));
    printf("Trung vi: %.2f\n", trungVi(a, n));
    return 0;
}

void nhapMang(double a[], int n) {
    for (int i = 0; i < n; i++)
        scanf("%lf", &a[i]);
}

double trungBinh(const double a[], int n) {
    double tong = 0;
    for (int i = 0; i < n; i++)
        tong += a[i];
    return tong / n;
}

void sapXep(double a[], int n) {
    for (int i = 0; i < n - 1; i++)
        for (int j = 0; j < n - 1 - i; j++)
            if (a[j] > a[j + 1]) {
                double t = a[j];
                a[j] = a[j + 1];
                a[j + 1] = t;
            }
}

double trungVi(double a[], int n) {
    sapXep(a, n);
    if (n % 2 == 1)
        return a[n / 2];
    return (a[n / 2 - 1] + a[n / 2]) / 2;
}
```

***Test:***
- `10` và `5 5 5 5 5 5 5 5 5 0` ra trung bình `4.50`, trung vị `5.00`
- `4` và `7 3 9 8` ra trung bình `6.75`, trung vị `7.50`

---

## **V. Bài 5. Tìm kiếm nhị phân**

***Đề: viết hàm `int timNhiPhan(const int a[], int n, int x)` trả về vị trí của `x` trong mảng `a` **đã sắp tăng dần**, không có thì trả về `-1`. Trong `main` nhập mảng, nhập nhiều giá trị `x` tới khi hết dữ liệu, in vị trí của từng `x`.***

***Ý tưởng:***
- Giống tra từ điển giấy: mở ở giữa, từ cần tìm đứng trước thì bỏ nửa sau, đứng sau thì bỏ nửa trước.
- Giữ khoảng tìm `[trai, phai]`. Mỗi bước so `x` với phần tử giữa `a[giua]`, rồi **bỏ đi một nửa** khoảng.
- Mảng 1 triệu phần tử chỉ cần khoảng 20 lần so (vì `2^20` khoảng 1 triệu), trong khi tìm tuần tự có thể mất 1 triệu lần.
- Tính `giua = trai + (phai − trai) / 2` thay vì `(trai + phai) / 2` để tránh tràn số khi `trai + phai` vượt giới hạn `int`.

```c
#include <stdio.h>

#define MAX 100

int timNhiPhan(const int a[], int n, int x);

int main() {
    int a[MAX], n, x;
    printf("Nhap n va mang da sap tang: ");
    scanf("%d", &n);
    for (int i = 0; i < n; i++)
        scanf("%d", &a[i]);

    while (scanf("%d", &x) == 1)
        printf("%d o vi tri %d\n", x, timNhiPhan(a, n, x));
    return 0;
}

int timNhiPhan(const int a[], int n, int x) {
    int trai = 0, phai = n - 1;
    while (trai <= phai) {
        int giua = trai + (phai - trai) / 2;
        if (a[giua] == x)
            return giua;
        if (a[giua] < x)
            trai = giua + 1;
        else
            phai = giua - 1;
    }
    return -1;
}
```

***Test***: mảng `2 5 8 12 16 23 38 56 72 91`, tìm `23 2 91 7` ra vị trí `5`, `0`, `9`, `-1`.

***Lưu ý***: mảng **chưa sắp xếp** thì tìm nhị phân cho kết quả sai mà không báo lỗi gì. Phải sắp xếp trước, hoặc dùng tìm tuần tự.

---

## **VI. Bài 6. Hàng có tổng lớn nhất và ma trận chuyển vị**

***Đề: viết hàm `int hangTongMax(double a[][MAX], int m, int n)` trả về chỉ số hàng có tổng lớn nhất (hòa thì lấy hàng trên cùng), và hàm `void chuyenVi(double a[][MAX], double t[][MAX], int m, int n)` ghi ma trận chuyển vị của `a` vào `t`. Trong `main` nhập ma trận `m × n` (m, n ≤ 10), in chỉ số hàng có tổng lớn nhất rồi in ma trận chuyển vị.***

***Ý tưởng:***
- Tham số mảng 2 chiều **bắt buộc ghi số cột** (`[MAX]`), để máy tính được `a[i][j]` nằm ở đâu.
- **Chuyển vị** là đổi hàng thành cột: `t[j][i] = a[i][j]`. Ma trận `m × n` chuyển vị thành `n × m`.

```c
#include <stdio.h>

#define MAX 10

int hangTongMax(double a[][MAX], int m, int n);
void chuyenVi(double a[][MAX], double t[][MAX], int m, int n);

int main() {
    double a[MAX][MAX], t[MAX][MAX];
    int m, n;
    printf("Nhap m n: ");
    scanf("%d %d", &m, &n);
    for (int i = 0; i < m; i++)
        for (int j = 0; j < n; j++)
            scanf("%lf", &a[i][j]);

    printf("Hang co tong lon nhat: %d\n", hangTongMax(a, m, n));
    chuyenVi(a, t, m, n);
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < m; j++)
            printf("%7.1f", t[i][j]);
        printf("\n");
    }
    return 0;
}

int hangTongMax(double a[][MAX], int m, int n) {
    int tot = 0;
    double tongTot = 0;
    for (int i = 0; i < m; i++) {
        double tong = 0;
        for (int j = 0; j < n; j++)
            tong += a[i][j];
        if (i == 0 || tong > tongTot) {
            tongTot = tong;
            tot = i;
        }
    }
    return tot;
}

void chuyenVi(double a[][MAX], double t[][MAX], int m, int n) {
    for (int i = 0; i < m; i++)
        for (int j = 0; j < n; j++)
            t[j][i] = a[i][j];
}
```

***Test***: `m = 2, n = 3`, ma trận `1.5 2 3 / 4 -5 6.5` ra hàng `0` (tổng 6.5 so với 5.5), chuyển vị

```
    1.5    4.0
    2.0   -5.0
    3.0    6.5
```

---

## **VII. Bài 7. Đếm loại kí tự qua con trỏ**

***Đề: viết hàm `void demKiTu(const char s[], int *hoa, int *thuong, int *so)` đếm số chữ hoa, chữ thường, chữ số trong chuỗi `s`, trả kết quả qua 3 con trỏ. Trong `main` nhập một dòng rồi in 3 con số.***

***Ý tưởng:*** hàm cần trả về **3 giá trị** mà `return` chỉ trả được 1, nên trả qua 3 con trỏ. Nhớ đặt cả 3 về 0 **trong hàm** trước khi đếm, đừng trông chờ chỗ gọi đã khởi tạo.

```c
#include <stdio.h>
#include <string.h>
#include <ctype.h>

#define MAX 256

void demKiTu(const char s[], int *hoa, int *thuong, int *so);

int main() {
    char s[MAX];
    int h, t, d;
    printf("Nhap chuoi: ");
    fgets(s, MAX, stdin);
    s[strcspn(s, "\n")] = '\0';
    demKiTu(s, &h, &t, &d);
    printf("Hoa: %d, thuong: %d, so: %d\n", h, t, d);
    return 0;
}

void demKiTu(const char s[], int *hoa, int *thuong, int *so) {
    *hoa = *thuong = *so = 0;
    for (int i = 0; s[i] != '\0'; i++) {
        unsigned char c = s[i];
        if (isupper(c))
            (*hoa)++;
        else if (islower(c))
            (*thuong)++;
        else if (isdigit(c))
            (*so)++;
    }
}
```

***Test***: `K26 Toan Tin, 2027` ra hoa `3`, thường `5`, số `6`.

***Vì sao `(*hoa)++` phải có ngoặc?*** Không có ngoặc thì `*hoa++` được hiểu là `*(hoa++)`: tăng **con trỏ** sang ô nhớ kế bên chứ không tăng giá trị. Chương trình vẫn chạy nhưng đếm sai.

---

## **VIII. Bài 8. Đảo thứ tự các từ**

***Đề: viết hàm `int tachTu(char s[], char tu[][51])` tách chuỗi `s` thành các từ (cách nhau bởi một hay nhiều dấu cách), lưu vào mảng `tu`, trả về số từ. Giả sử mỗi từ dài tối đa 50 kí tự và có tối đa 100 từ. Trong `main` nhập một câu rồi in các từ theo thứ tự ngược lại, cách nhau 1 dấu cách.***

***Ý tưởng:***
- Dùng `strtok(s, " ")`: lần đầu truyền chuỗi, các lần sau truyền `NULL`, hết từ thì nhận `NULL`. `strtok` tự bỏ qua nhiều dấu cách liền nhau.
- `strtok` **làm hỏng chuỗi gốc** (thay dấu cách bằng `'\0'`), nên chép từng từ ra mảng `tu` bằng `strcpy` trước khi làm gì khác.

```c
#include <stdio.h>
#include <string.h>

#define MAX 256

int tachTu(char s[], char tu[][51]);

int main() {
    char s[MAX], tu[100][51];
    printf("Nhap cau: ");
    fgets(s, MAX, stdin);
    s[strcspn(s, "\n")] = '\0';

    int n = tachTu(s, tu);
    for (int i = n - 1; i >= 0; i--)
        printf("%s%s", tu[i], i > 0 ? " " : "\n");
    if (n == 0)
        printf("\n");
    return 0;
}

int tachTu(char s[], char tu[][51]) {
    int n = 0;
    char *p = strtok(s, " ");
    while (p != NULL && n < 100) {
        strcpy(tu[n], p);
        n++;
        p = strtok(NULL, " ");
    }
    return n;
}
```

***Test:***
- `hieu   ban chat roi   moi code` ra `code moi roi chat ban hieu`
- `MathAlgo` ra `MathAlgo`

---

## **Bài tự luyện**

***Đề: viết hàm đệ quy `long long soBuoc(int n)` trả về số bước tối thiểu để giải bài toán **Tháp Hà Nội** với `n` đĩa, và hàm đệ quy `void inBuoc(int n, char tu, char sang, char trungGian)` in ra từng bước. Trong `main` nhập `n`. Nếu `n ≤ 4` thì in từng bước, còn lại chỉ in số bước.***

*Tháp Hà Nội: có 3 cọc A, B, C. Cọc A có `n` đĩa to dưới nhỏ trên. Mỗi bước chuyển 1 đĩa trên cùng của một cọc sang cọc khác, không bao giờ đặt đĩa to lên đĩa nhỏ. Cần chuyển hết sang cọc C.*

<details>
<summary>Xem lời giải</summary>

```c
#include <stdio.h>

long long soBuoc(int n);
void inBuoc(int n, char tu, char sang, char trungGian);

int main() {
    int n;
    printf("Nhap so dia: ");
    scanf("%d", &n);
    if (n <= 4)
        inBuoc(n, 'A', 'C', 'B');
    printf("Tong cong %lld buoc\n", soBuoc(n));
    return 0;
}

long long soBuoc(int n) {
    if (n == 0)
        return 0;
    return 2 * soBuoc(n - 1) + 1;
}

void inBuoc(int n, char tu, char sang, char trungGian) {
    if (n == 0)
        return;
    inBuoc(n - 1, tu, trungGian, sang);       // dời n - 1 đĩa trên sang cọc trung gian
    printf("Dia %d: %c -> %c\n", n, tu, sang); // dời đĩa to nhất sang đích
    inBuoc(n - 1, trungGian, sang, tu);       // dời n - 1 đĩa từ trung gian về đích
}
```

- Muốn chuyển `n` đĩa từ A sang C: chuyển `n − 1` đĩa trên sang B, chuyển đĩa to nhất sang C, rồi chuyển `n − 1` đĩa từ B sang C. Hai việc "chuyển `n − 1` đĩa" chính là bài toán nhỏ hơn, nên gọi đệ quy.
- Từ đó số bước thỏa `T(n) = 2 × T(n − 1) + 1` với `T(0) = 0`, giải ra `T(n) = 2^n − 1`.

***Test***: `n = 2` ra `Dia 1: A -> B`, `Dia 2: A -> C`, `Dia 1: B -> C`, `Tong cong 3 buoc`. `n = 3` ra 7 bước. `n = 40` ra `1099511627775` bước.

***Có thể bạn chưa biết***: chuyện kể rằng các nhà sư ở một ngôi đền đang chuyển 64 chiếc đĩa vàng, chuyển xong là tận thế. Với 64 đĩa cần `2^64 − 1` bước, mỗi giây một bước thì mất khoảng 585 tỷ năm, gấp hơn 40 lần tuổi của vũ trụ.

</details>
