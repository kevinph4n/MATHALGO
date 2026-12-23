---
id: bai-tap-mang
slug: /cpp-programming/bai-tap-mang
title: "(Lập Trình C) Bài tập Mảng"
sidebar_label: "(Lập Trình C) Bài tập Mảng"
sidebar_position: 11
description: "10 bài tập Mảng: số nguyên tố, độ lệch chuẩn, biểu đồ tần suất, phần tử xuất hiện nhiều nhất, đoạn tăng dài nhất, đoạn có tổng lớn nhất, đỉnh và đáy, trộn 2 mảng đã sắp xếp, ma phương, nhân ma trận"
---
---
Các bài dưới đều khai báo mảng dư `MAX` phần tử rồi dùng biến `n` để nhớ số phần tử thật, như đã nói ở bài Mảng và Chuỗi. Đề không nói gì thêm thì coi như dữ liệu nhập vào hợp lệ.

---

## **I. Bài 1. Số nguyên tố trong mảng**

***Đề: nhập mảng `n` số nguyên (n ≤ 100). In các số nguyên tố trong mảng theo thứ tự xuất hiện, tổng của chúng, và vị trí (chỉ mục) của số nguyên tố lớn nhất. Mảng không có số nguyên tố nào thì in `Khong co so nguyen to`.***

***Ý tưởng:***
- Kiểm tra `x` nguyên tố: `x < 2` thì không phải. Còn lại thử chia cho `d` từ 2 tới khi `d * d > x`, chia hết lần nào là không phải.
- Vị trí lớn nhất thì giữ **chỉ mục** chứ không giữ giá trị, ban đầu cho bằng `-1` nghĩa là "chưa thấy số nào".

```c
#include <stdio.h>

#define MAX 100

int main() {
    int a[MAX], n;
    printf("Nhap n: ");
    scanf("%d", &n);
    for (int i = 0; i < n; i++)
        scanf("%d", &a[i]);

    long long tong = 0;
    int viTriMax = -1;
    printf("Cac so nguyen to:");
    for (int i = 0; i < n; i++) {
        int x = a[i], laNT = (x >= 2);
        for (int d = 2; d * d <= x && laNT; d++)
            if (x % d == 0)
                laNT = 0;
        if (laNT) {
            printf(" %d", x);
            tong += x;
            if (viTriMax == -1 || x > a[viTriMax])
                viTriMax = i;
        }
    }
    printf("\n");

    if (viTriMax == -1)
        printf("Khong co so nguyen to\n");
    else
        printf("Tong: %lld\nSo nguyen to lon nhat %d o vi tri %d\n", tong, a[viTriMax], viTriMax);
    return 0;
}
```

***Test:***
- `7` và `10 13 4 29 1 29 6` ra `13 29 29`, tổng `71`, lớn nhất `29` ở vị trí `3` (lần xuất hiện đầu tiên)
- `3` và `1 0 -7` ra `Khong co so nguyen to`

***Lưu ý***: điều kiện `d * d <= x && laNT` dừng vòng thử ngay khi đã biết không phải nguyên tố, khỏi thử tiếp cho phí.

---

## **II. Bài 2. Trung bình và độ lệch chuẩn**

***Đề: nhập điểm (số thực) của `n` bạn (n ≤ 100). In điểm trung bình, độ lệch chuẩn, và số bạn có điểm cao hơn trung bình, tất cả lấy 2 chữ số thập phân.***

***Ý tưởng:***
- Trung bình `TB` là tổng chia `n`.
- **Độ lệch chuẩn** đo các điểm nằm rải xa trung bình cỡ nào: lấy trung bình của bình phương các độ lệch `(x − TB)²`, rồi khai căn. Lớp có điểm sát nhau thì độ lệch chuẩn nhỏ, lớp phân hóa mạnh thì lớn.
- Phải có `TB` rồi mới tính được độ lệch, nên **duyệt mảng 2 lần**. Đây chính là lý do cần lưu điểm vào mảng thay vì đọc tới đâu tính tới đó.

```c
#include <stdio.h>
#include <math.h>

#define MAX 100

int main() {
    double a[MAX], tong = 0;
    int n;
    printf("Nhap n: ");
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%lf", &a[i]);
        tong += a[i];
    }
    double tb = tong / n;

    double tongBinhPhuong = 0;
    int caoHon = 0;
    for (int i = 0; i < n; i++) {
        tongBinhPhuong += (a[i] - tb) * (a[i] - tb);
        if (a[i] > tb)
            caoHon++;
    }

    printf("Trung binh: %.2f\n", tb);
    printf("Do lech chuan: %.2f\n", sqrt(tongBinhPhuong / n));
    printf("So ban cao hon trung binh: %d\n", caoHon);
    return 0;
}
```

***Test:***
- `5` và `7 8 9 6 10` ra trung bình `8.00`, độ lệch chuẩn `1.41`, `2` bạn cao hơn
- `4` và `5 5 5 5` ra `5.00`, `0.00`, `0` bạn

---

## **III. Bài 3. Biểu đồ tần suất điểm**

***Đề: nhập lần lượt điểm nguyên (0 tới 10) của các bạn trong lớp, nhập số ngoài khoảng đó thì dừng. In bảng mỗi mức điểm có bao nhiêu bạn, kèm một thanh gồm từng ấy dấu `*`. Bỏ qua mức điểm không có ai.***

***Ý tưởng:***
- Điểm chỉ có 11 giá trị 0 tới 10, nên dùng **mảng đếm** `dem[11]`: gặp điểm `x` thì `dem[x]++`. Chỉ mục của mảng chính là mức điểm.
- Không cần lưu từng điểm, chỉ cần lưu số đếm. Có 1 000 bạn thì mảng vẫn chỉ 11 ô.

```c
#include <stdio.h>

int main() {
    int dem[11] = {0}, x, tongSo = 0;
    printf("Nhap diem (ngoai 0..10 de dung): ");
    scanf("%d", &x);
    while (x >= 0 && x <= 10) {
        dem[x]++;
        tongSo++;
        scanf("%d", &x);
    }

    printf("Diem | So ban\n");
    for (int d = 0; d <= 10; d++) {
        if (dem[d] == 0)
            continue;
        printf("%4d | %2d ", d, dem[d]);
        for (int k = 0; k < dem[d]; k++)
            printf("*");
        printf("\n");
    }
    printf("Tong: %d ban\n", tongSo);
    return 0;
}
```

***Test***: `8 7 8 10 5 8 7 -1` ra

```
Diem | So ban
   5 |  1 *
   7 |  2 **
   8 |  3 ***
  10 |  1 *
Tong: 7 ban
```

---

## **IV. Bài 4. Phần tử xuất hiện nhiều nhất**

***Đề: nhập mảng `n` số nguyên (n ≤ 100, giá trị bất kỳ, có thể rất lớn hoặc âm). In phần tử xuất hiện nhiều nhất và số lần xuất hiện. Nhiều phần tử cùng nhiều nhất thì lấy phần tử xuất hiện trước trong mảng.***

***Ý tưởng:***
- Giá trị có thể lớn hay âm nên **không dùng mảng đếm** như Bài 3 được.
- Với mỗi `a[i]`, đếm xem nó xuất hiện bao nhiêu lần trong cả mảng bằng một vòng lặp con. Giữ lại phần tử có số lần lớn nhất.
- So bằng `>` chứ không `>=` để khi hòa thì giữ phần tử đứng trước.
- Mỗi phần tử đếm một vòng `n` lần, tổng cộng khoảng `n × n` phép so. Với `n ≤ 100` là 10 000 phép, quá nhẹ. Khi `n` cỡ triệu thì cần cách khác (sắp xếp rồi đếm, hoặc bảng băm), sẽ gặp ở khóa Cấu trúc dữ liệu.

```c
#include <stdio.h>

#define MAX 100

int main() {
    int a[MAX], n;
    printf("Nhap n: ");
    scanf("%d", &n);
    for (int i = 0; i < n; i++)
        scanf("%d", &a[i]);

    int giaTri = a[0], soLan = 0;
    for (int i = 0; i < n; i++) {
        int dem = 0;
        for (int j = 0; j < n; j++)
            if (a[j] == a[i])
                dem++;
        if (dem > soLan) {
            soLan = dem;
            giaTri = a[i];
        }
    }
    printf("%d xuat hien nhieu nhat, %d lan\n", giaTri, soLan);
    return 0;
}
```

***Test:***
- `8` và `-4 1000000 7 -4 7 3 7 -4` ra `-4` xuất hiện `3` lần (hòa với `7`, nhưng `-4` đứng trước)
- `3` và `5 6 7` ra `5`, `1` lần

---

## **V. Bài 5. Đoạn tăng dài nhất**

***Đề: nhập mảng `n` số nguyên (n ≤ 100). Tìm đoạn **liên tiếp** tăng ngặt dài nhất. In độ dài, vị trí bắt đầu và các phần tử của đoạn. Nhiều đoạn dài bằng nhau thì lấy đoạn đầu tiên.***

***Ý tưởng:***
- Chỉ cần **duyệt 1 lần**. Giữ độ dài đoạn tăng đang xét `hienTai`. Nếu `a[i] > a[i − 1]` thì đoạn được nối dài, ngược lại thì đoạn bị gãy, mở đoạn mới bắt đầu tại `i`.
- Mỗi bước so `hienTai` với kỷ lục `dai`, lớn hơn thì cập nhật kỷ lục và vị trí bắt đầu.

```c
#include <stdio.h>

#define MAX 100

int main() {
    int a[MAX], n;
    printf("Nhap n: ");
    scanf("%d", &n);
    for (int i = 0; i < n; i++)
        scanf("%d", &a[i]);

    int dai = 1, batDau = 0;
    int hienTai = 1, batDauHienTai = 0;
    for (int i = 1; i < n; i++) {
        if (a[i] > a[i - 1]) {
            hienTai++;
        } else {
            hienTai = 1;
            batDauHienTai = i;
        }
        if (hienTai > dai) {
            dai = hienTai;
            batDau = batDauHienTai;
        }
    }

    printf("Do dai %d, bat dau o vi tri %d:", dai, batDau);
    for (int i = batDau; i < batDau + dai; i++)
        printf(" %d", a[i]);
    printf("\n");
    return 0;
}
```

***Test:***
- `10` và `3 5 2 4 6 9 1 2 3 4` ra độ dài `4` từ vị trí `2`: `2 4 6 9` (đoạn `1 2 3 4` cũng dài 4 nhưng đứng sau)
- `4` và `9 7 7 1` ra độ dài `1` từ vị trí `0`: `9`

---

## **VI. Bài 6. Đoạn có tổng lớn nhất**

***Đề: nhập mảng `n` số nguyên (n ≤ 100, có số âm). Tìm đoạn liên tiếp (ít nhất 1 phần tử) có tổng lớn nhất. In tổng đó và đoạn tương ứng. Ví dụ biến động giá một cổ phiếu qua các ngày, đoạn có tổng lớn nhất là khoảng thời gian nên giữ cổ phiếu.***

***Ý tưởng:***
- Cách thô là thử mọi cặp đầu và cuối, khoảng `n × n` đoạn. Có cách chỉ cần **duyệt 1 lần**, gọi là **thuật toán Kadane**.
- Giữ `hienTai` là tổng lớn nhất của đoạn **kết thúc tại vị trí `i`**. Tại `i` chỉ có 2 lựa chọn: nối `a[i]` vào đoạn trước, hoặc bỏ đoạn trước để bắt đầu lại từ `a[i]`. Đoạn trước có tổng âm thì nối vào chỉ làm thiệt, nên bắt đầu lại.
- Kỷ lục là giá trị lớn nhất mà `hienTai` từng đạt.

```c
#include <stdio.h>

#define MAX 100

int main() {
    int a[MAX], n;
    printf("Nhap n: ");
    scanf("%d", &n);
    for (int i = 0; i < n; i++)
        scanf("%d", &a[i]);

    long long hienTai = a[0], tot = a[0];
    int dauHienTai = 0, dau = 0, cuoi = 0;
    for (int i = 1; i < n; i++) {
        if (hienTai < 0) {
            hienTai = a[i];
            dauHienTai = i;
        } else {
            hienTai += a[i];
        }
        if (hienTai > tot) {
            tot = hienTai;
            dau = dauHienTai;
            cuoi = i;
        }
    }

    printf("Tong lon nhat: %lld, doan:", tot);
    for (int i = dau; i <= cuoi; i++)
        printf(" %d", a[i]);
    printf("\n");
    return 0;
}
```

***Test:***
- `9` và `-2 1 -3 4 -1 2 1 -5 4` ra tổng `6`, đoạn `4 -1 2 1`
- `3` và `-8 -3 -6` ra tổng `-3`, đoạn `-3` (toàn âm thì lấy số lớn nhất)

***Vì sao đúng?*** Đoạn tốt nhất kết thúc tại `i` hoặc là chính `a[i]`, hoặc là đoạn tốt nhất kết thúc tại `i − 1` nối thêm `a[i]`. Ý tưởng "đáp án tại bước `i` dựng từ đáp án tại bước `i − 1`" này có tên là **quy hoạch động**, một trong những kỹ thuật quan trọng nhất của thuật toán.

---

## **VII. Bài 7. Đỉnh và đáy**

***Đề: nhập mảng `n` số nguyên (n ≤ 100) là độ cao đo dọc một con đường. Một vị trí bên trong (không tính 2 đầu) là **đỉnh** nếu cao hơn cả 2 vị trí kề nó, là **đáy** nếu thấp hơn cả 2 vị trí kề nó. In số đỉnh, số đáy, và đỉnh cao nhất. Không có đỉnh nào thì in `Khong co dinh`.***

***Ý tưởng:*** chỉ xét `i` từ 1 tới `n − 2` để `a[i − 1]` và `a[i + 1]` luôn nằm trong mảng. Xét cả `i = 0` là truy cập `a[-1]`, ra ngoài mảng.

```c
#include <stdio.h>

#define MAX 100

int main() {
    int a[MAX], n;
    printf("Nhap n: ");
    scanf("%d", &n);
    for (int i = 0; i < n; i++)
        scanf("%d", &a[i]);

    int soDinh = 0, soDay = 0, dinhCao = 0;
    for (int i = 1; i <= n - 2; i++) {
        if (a[i] > a[i - 1] && a[i] > a[i + 1]) {
            if (soDinh == 0 || a[i] > dinhCao)
                dinhCao = a[i];
            soDinh++;
        } else if (a[i] < a[i - 1] && a[i] < a[i + 1]) {
            soDay++;
        }
    }

    printf("So dinh: %d, so day: %d\n", soDinh, soDay);
    if (soDinh > 0)
        printf("Dinh cao nhat: %d\n", dinhCao);
    else
        printf("Khong co dinh\n");
    return 0;
}
```

***Test:***
- `9` và `120 180 150 150 210 90 300 260 280` ra `3` đỉnh (180, 210, 300), `2` đáy (90, 260), đỉnh cao nhất `300`. Hai vị trí có giá trị 150 đều không phải đáy, vì mỗi cái bằng vị trí kề nó chứ không thấp hơn.
- `4` và `1 2 3 4` ra `0` đỉnh, `0` đáy, `Khong co dinh`

---

## **VIII. Bài 8. Trộn 2 mảng đã sắp xếp**

***Đề: nhập mảng `a` có `n` phần tử và mảng `b` có `m` phần tử (n, m ≤ 100), cả 2 đã sắp tăng dần. Tạo mảng `c` gồm mọi phần tử của `a` và `b`, cũng tăng dần, rồi in `c`.***

***Ý tưởng:***
- Đừng ghép 2 mảng rồi sắp xếp lại từ đầu, làm vậy bỏ phí thông tin "đã sắp xếp sẵn".
- Dùng **2 chỉ mục** `i` chạy trên `a`, `j` chạy trên `b`. Mỗi bước so `a[i]` với `b[j]`, số nhỏ hơn được chép sang `c` và chỉ mục của nó tiến lên. Một mảng hết trước thì chép nốt phần còn lại của mảng kia.
- Mỗi phần tử chỉ được nhìn đúng 1 lần, tổng cộng `n + m` bước. Đây là bước lõi của **merge sort**, một thuật toán sắp xếp nhanh sẽ học ở khóa sau.

```c
#include <stdio.h>

#define MAX 100

int main() {
    int a[MAX], b[MAX], c[2 * MAX], n, m;
    printf("Nhap n va mang a: ");
    scanf("%d", &n);
    for (int i = 0; i < n; i++)
        scanf("%d", &a[i]);
    printf("Nhap m va mang b: ");
    scanf("%d", &m);
    for (int j = 0; j < m; j++)
        scanf("%d", &b[j]);

    int i = 0, j = 0, k = 0;
    while (i < n && j < m) {
        if (a[i] <= b[j])
            c[k++] = a[i++];
        else
            c[k++] = b[j++];
    }
    while (i < n)
        c[k++] = a[i++];
    while (j < m)
        c[k++] = b[j++];

    for (int t = 0; t < k; t++)
        printf("%d ", c[t]);
    printf("\n");
    return 0;
}
```

***Test:***
- `a = 1 4 4 9`, `b = 2 4 10 11 15` ra `1 2 4 4 4 9 10 11 15`
- `a` rỗng (`n = 0`), `b = 3 5` ra `3 5`

---

## **IX. Bài 9. Ma phương**

***Đề: nhập ma trận vuông `n × n` số nguyên (n ≤ 10). Ma trận là **ma phương** nếu tổng mỗi hàng, mỗi cột và cả 2 đường chéo đều bằng nhau. In tổng từng hàng, từng cột, 2 đường chéo, rồi kết luận có phải ma phương không.***

***Ý tưởng:***
- Đường chéo chính gồm các ô `i == j`, đường chéo phụ gồm các ô `i + j == n − 1`.
- Lấy tổng hàng 0 làm **chuẩn**, so mọi tổng khác với chuẩn. Lệch một cái là dựng cờ `khongPhai`.
- Tổng mỗi hàng, mỗi cột nhớ **đặt lại về 0** trước khi tính hàng, cột mới.

```c
#include <stdio.h>

#define MAX 10

int main() {
    int a[MAX][MAX], n;
    printf("Nhap n: ");
    scanf("%d", &n);
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++)
            scanf("%d", &a[i][j]);

    int chuan = 0, khongPhai = 0;
    for (int j = 0; j < n; j++)
        chuan += a[0][j];

    for (int i = 0; i < n; i++) {
        int tongHang = 0;
        for (int j = 0; j < n; j++)
            tongHang += a[i][j];
        printf("Hang %d: %d\n", i, tongHang);
        if (tongHang != chuan)
            khongPhai = 1;
    }
    for (int j = 0; j < n; j++) {
        int tongCot = 0;
        for (int i = 0; i < n; i++)
            tongCot += a[i][j];
        printf("Cot %d: %d\n", j, tongCot);
        if (tongCot != chuan)
            khongPhai = 1;
    }

    int cheoChinh = 0, cheoPhu = 0;
    for (int i = 0; i < n; i++) {
        cheoChinh += a[i][i];
        cheoPhu += a[i][n - 1 - i];
    }
    printf("Cheo chinh: %d, cheo phu: %d\n", cheoChinh, cheoPhu);
    if (cheoChinh != chuan || cheoPhu != chuan)
        khongPhai = 1;

    printf(khongPhai ? "Khong phai ma phuong\n" : "La ma phuong\n");
    return 0;
}
```

***Test:***
- `3` và `2 7 6 / 9 5 1 / 4 3 8` ra mọi tổng đều `15`, là ma phương
- `3` và `1 2 3 / 4 5 6 / 7 8 9` ra hàng `6 15 24`, không phải ma phương

***Có thể bạn chưa biết***: ma phương `3 × 3` dùng các số 1 tới 9 thì tổng luôn là 15, vì tổng 1 tới 9 bằng 45 chia đều cho 3 hàng. Và chỉ có đúng **một** ma phương như vậy, 7 cái còn lại chỉ là nó xoay hoặc lật.

---

## **X. Bài 10. Nhân 2 ma trận**

***Đề: nhập ma trận `A` cỡ `m × n` và ma trận `B` cỡ `n × p` (m, n, p ≤ 10, số nguyên). In ma trận tích `C = A × B` cỡ `m × p`.***

***Ý tưởng:***
- Theo định nghĩa trong Đại số tuyến tính, phần tử `C[i][j]` là **tích vô hướng** của hàng `i` của `A` với cột `j` của `B`: cộng dồn `A[i][k] × B[k][j]` với `k` chạy từ 0 tới `n − 1`.
- Vì vậy cần 3 vòng lặp lồng nhau: `i` chạy hàng của `C`, `j` chạy cột của `C`, `k` chạy dọc hàng và cột để cộng dồn. Tổng cộng `m × p × n` phép nhân.
- Số cột của `A` phải bằng số hàng của `B` thì mới nhân được, đề đã cho cả 2 cùng là `n`.

```c
#include <stdio.h>

#define MAX 10

int main() {
    int A[MAX][MAX], B[MAX][MAX], m, n, p;
    printf("Nhap m n p: ");
    scanf("%d %d %d", &m, &n, &p);
    for (int i = 0; i < m; i++)
        for (int k = 0; k < n; k++)
            scanf("%d", &A[i][k]);
    for (int k = 0; k < n; k++)
        for (int j = 0; j < p; j++)
            scanf("%d", &B[k][j]);

    for (int i = 0; i < m; i++) {
        for (int j = 0; j < p; j++) {
            long long c = 0;
            for (int k = 0; k < n; k++)
                c += (long long)A[i][k] * B[k][j];
            printf("%6lld", c);
        }
        printf("\n");
    }
    return 0;
}
```

***Test***: `m = 2, n = 3, p = 2`, `A = 1 2 3 / 4 5 6`, `B = 7 8 / 9 10 / 11 12` ra

```
    58    64
   139   154
```

Kiểm tra một ô: `C[0][0] = 1×7 + 2×9 + 3×11 = 58` ✓

***Ứng dụng***: mỗi lớp của một mạng neural thực chất là một phép nhân ma trận giữa dữ liệu vào và ma trận trọng số. Card đồ họa (GPU) chạy AI nhanh chính vì nó làm được hàng nghìn phép `c += A[i][k] * B[k][j]` cùng lúc.

---

## **Bài tự luyện**

***Đề: nhập mảng `n` số nguyên (n ≤ 100) và số `x`. Xóa **mọi** phần tử bằng `x` khỏi mảng, giữ nguyên thứ tự các phần tử còn lại, rồi in mảng mới và số phần tử đã xóa. Chỉ dùng 1 mảng, không dùng mảng phụ.***

<details>
<summary>Xem lời giải</summary>

```c
#include <stdio.h>

#define MAX 100

int main() {
    int a[MAX], n, x;
    printf("Nhap n: ");
    scanf("%d", &n);
    for (int i = 0; i < n; i++)
        scanf("%d", &a[i]);
    printf("Nhap x: ");
    scanf("%d", &x);

    int k = 0;
    for (int i = 0; i < n; i++)
        if (a[i] != x)
            a[k++] = a[i];

    printf("Mang moi:");
    for (int i = 0; i < k; i++)
        printf(" %d", a[i]);
    printf("\nDa xoa %d phan tu\n", n - k);
    n = k;
    return 0;
}
```

- `k` là số phần tử đã giữ lại. Gặp phần tử khác `x` thì chép nó về vị trí `k`. Vì `k ≤ i` luôn đúng nên không bao giờ đè lên phần tử chưa xét.
- Cách xóa từng phần tử rồi dồn cả đoạn sau sang trái vẫn đúng, nhưng mỗi lần xóa phải dồn tới `n` phần tử. Cách này chỉ duyệt đúng 1 lần.

***Test***: `7` và `4 1 4 4 2 4 3`, `x = 4` ra `1 2 3` và `Da xoa 4 phan tu`.

</details>
