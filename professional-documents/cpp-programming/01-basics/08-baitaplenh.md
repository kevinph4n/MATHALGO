---
id: bai-tap-lenh-dieu-khien
slug: /cpp-programming/bai-tap-lenh-dieu-khien
title: "(Lập Trình C) Bài tập Lệnh điều khiển"
sidebar_label: "(Lập Trình C) Bài tập Lệnh điều khiển"
sidebar_position: 8
description: "Bài tập if, switch, while, do while, for: tam giác, ngày kế tiếp, sổ thu chi, tiền điện bậc thang, chữ số, đổi cơ số, thừa số nguyên tố, tổng chuỗi..."
---
---
## **I. Bài 1. Tam giác: loại, chu vi, diện tích**

***Đề: nhập 3 số thực dương là độ dài 3 cạnh. Nếu không tạo thành tam giác thì in `Khong phai tam giac`. Ngược lại in loại tam giác (đều, cân, vuông, thường), chu vi và diện tích, lấy 2 chữ số thập phân.***

***Ý tưởng:***
- 3 số là 3 cạnh tam giác khi **tổng 2 cạnh bất kỳ lớn hơn cạnh còn lại**, phải xét đủ 3 cặp.
- Cạnh là số thực nên **không so bằng trực tiếp** bằng `==`. Ví dụ `0.1 + 0.2 == 0.3` trong C là **sai**, vì máy lưu số thực ở hệ nhị phân nên có sai số rất nhỏ. Thay vào đó coi 2 số là bằng nhau khi hiệu của chúng nhỏ hơn một ngưỡng `EPS`.
- Diện tích tính bằng **công thức Heron**: với nửa chu vi `p`, diện tích bằng căn của `p(p − a)(p − b)(p − c)`.
- Xét từ trường hợp **đặc biệt nhất** xuống: đều trước, rồi vuông, rồi cân, cuối cùng là thường. Tam giác đều cũng là tam giác cân, xét cân trước thì in sai.

```c
#include <stdio.h>
#include <math.h>

#define EPS 1e-9

int main() {
    double a, b, c;
    printf("Nhap 3 canh: ");
    scanf("%lf %lf %lf", &a, &b, &c);

    if (a + b <= c || a + c <= b || b + c <= a) {
        printf("Khong phai tam giac\n");
        return 0;
    }

    int can = fabs(a - b) < EPS || fabs(b - c) < EPS || fabs(a - c) < EPS;
    int deu = fabs(a - b) < EPS && fabs(b - c) < EPS;
    int vuong = fabs(a * a + b * b - c * c) < EPS || fabs(a * a + c * c - b * b) < EPS ||
                fabs(b * b + c * c - a * a) < EPS;

    if (deu)
        printf("Tam giac deu\n");
    else if (vuong && can)
        printf("Tam giac vuong can\n");
    else if (vuong)
        printf("Tam giac vuong\n");
    else if (can)
        printf("Tam giac can\n");
    else
        printf("Tam giac thuong\n");

    double p = (a + b + c) / 2;
    printf("Chu vi: %.2f\n", a + b + c);
    printf("Dien tich: %.2f\n", sqrt(p * (p - a) * (p - b) * (p - c)));
    return 0;
}
```

***Test:***
- `6 8 10` ra tam giác vuông, chu vi `24.00`, diện tích `24.00`
- `7 7 7` ra tam giác đều, chu vi `21.00`, diện tích `21.22`
- `2 3 6` ra không phải tam giác

***Lưu ý***: dùng `math.h` thì khi compile bằng `gcc` trên Linux phải thêm `-lm` ở cuối lệnh.

---

## **II. Bài 2. Ngày kế tiếp**

***Đề: nhập một ngày hợp lệ dạng `ngay thang nam`. In ra ngày kế tiếp cùng dạng.***

***Ý tưởng:***
- Cần biết tháng đó có bao nhiêu ngày. So tháng với một nhóm giá trị rời rạc nên dùng `switch`, gộp các `case` cùng kết quả.
- **Năm nhuận** là năm chia hết cho 4 nhưng không chia hết cho 100, hoặc chia hết cho 400. Vì vậy 2000 nhuận còn 1900 thì không.
- Có số ngày rồi thì cộng 1 vào ngày. Vượt số ngày của tháng thì về ngày 1, sang tháng sau. Vượt tháng 12 thì về tháng 1, sang năm sau.

```c
#include <stdio.h>

int main() {
    int d, m, y, soNgay;
    printf("Nhap ngay thang nam: ");
    scanf("%d %d %d", &d, &m, &y);

    switch (m) {
        case 4: case 6: case 9: case 11:
            soNgay = 30;
            break;
        case 2:
            soNgay = ((y % 4 == 0 && y % 100 != 0) || y % 400 == 0) ? 29 : 28;
            break;
        default:
            soNgay = 31;
    }

    d++;
    if (d > soNgay) {
        d = 1;
        m++;
        if (m > 12) {
            m = 1;
            y++;
        }
    }
    printf("Ngay ke tiep: %d %d %d\n", d, m, y);
    return 0;
}
```

***Test:***
- `28 2 2024` ra `29 2 2024` (2024 nhuận)
- `28 2 2100` ra `1 3 2100` (2100 không nhuận)
- `31 12 2026` ra `1 1 2027`

---

## **III. Bài 3. Sổ thu chi**

***Đề: nhập lần lượt các khoản tiền trong tháng, số dương là khoản thu, số âm là khoản chi, nhập `0` để kết thúc. In tổng thu, tổng chi và số dư cuối tháng. Nếu số dư âm thì in thêm `Canh bao: chi nhieu hon thu`.***

***Ý tưởng:*** không biết trước có bao nhiêu khoản nên dùng mẫu **đọc trước vòng lặp** ở bài Cấu trúc điều khiển: đọc 1 khoản, còn khác 0 thì xử lý rồi đọc khoản tiếp theo.

```c
#include <stdio.h>

int main() {
    long long khoan, tongThu = 0, tongChi = 0;
    printf("Nhap khoan tien (0 de ket thuc): ");
    scanf("%lld", &khoan);
    while (khoan != 0) {
        if (khoan > 0)
            tongThu += khoan;
        else
            tongChi += -khoan;
        printf("Nhap khoan tien (0 de ket thuc): ");
        scanf("%lld", &khoan);
    }

    long long soDu = tongThu - tongChi;
    printf("Tong thu: %lld\n", tongThu);
    printf("Tong chi: %lld\n", tongChi);
    printf("So du: %lld\n", soDu);
    if (soDu < 0)
        printf("Canh bao: chi nhieu hon thu\n");
    return 0;
}
```

***Test:***
- `3000000 -1200000 -450000 500000 0` ra thu `3500000`, chi `1650000`, dư `1850000`
- `-200000 0` ra dư `-200000` và có cảnh báo

---

## **IV. Bài 4. Tiền điện bậc thang**

***Đề: một khu trọ tính tiền điện theo bậc như sau. 50 kWh đầu giá 1 800 đồng mỗi kWh, 50 kWh tiếp theo giá 2 000, 100 kWh tiếp theo giá 2 400, từ kWh thứ 201 trở đi giá 3 000. Nhập số kWh của từng phòng, nhập số âm để kết thúc. In tiền điện của từng phòng và tổng tiền cả khu.***

***Ý tưởng:***
- Tính theo bậc nghĩa là **mỗi bậc chỉ tính phần điện nằm trong bậc đó**. Dùng 300 kWh thì không phải 300 × 3 000, mà là 50 kWh giá bậc 1, 50 kWh giá bậc 2, 100 kWh giá bậc 3, và 100 kWh còn lại giá bậc 4.
- Cách gọn: lần lượt "cắt" từng bậc ra khỏi số điện còn lại. Mỗi bậc lấy `min(conLai, doRongBac)`.
- Các con số giá và độ rộng bậc để thành **hằng có tên**, đổi giá thì chỉ sửa một chỗ.

```c
#include <stdio.h>

#define BAC1 50
#define BAC2 50
#define BAC3 100
#define GIA1 1800
#define GIA2 2000
#define GIA3 2400
#define GIA4 3000

int main() {
    int kwh, phong = 0;
    long long tongKhu = 0;
    printf("So kWh phong %d (so am de dung): ", phong + 1);
    scanf("%d", &kwh);
    while (kwh >= 0) {
        int conLai = kwh, lay;
        long long tien = 0;

        lay = conLai < BAC1 ? conLai : BAC1;
        tien += (long long)lay * GIA1;
        conLai -= lay;

        lay = conLai < BAC2 ? conLai : BAC2;
        tien += (long long)lay * GIA2;
        conLai -= lay;

        lay = conLai < BAC3 ? conLai : BAC3;
        tien += (long long)lay * GIA3;
        conLai -= lay;

        tien += (long long)conLai * GIA4;

        phong++;
        tongKhu += tien;
        printf("Phong %d: %lld dong\n", phong, tien);
        printf("So kWh phong %d (so am de dung): ", phong + 1);
        scanf("%d", &kwh);
    }
    printf("Tong tien ca khu: %lld dong\n", tongKhu);
    return 0;
}
```

***Test:***
- `40` ra `72000`
- `120` ra `50×1800 + 50×2000 + 20×2400 = 238000`
- `300` ra `90000 + 100000 + 240000 + 300000 = 730000`
- Nhập `40 120 300 -1` thì tổng cả khu là `1040000`

---

## **V. Bài 5. Nhiệt độ cao nhất, thấp nhất trong tuần**

***Đề: nhập nhiệt độ trung bình của 7 ngày trong tuần (số thực, có thể âm). In nhiệt độ cao nhất kèm ngày thứ mấy, nhiệt độ thấp nhất kèm ngày thứ mấy, và biên độ (cao nhất trừ thấp nhất). Có nhiều ngày cùng cao nhất thì lấy ngày đầu tiên.***

***Ý tưởng:***
- Lấy **ngày đầu tiên** làm mốc cho cả cao nhất lẫn thấp nhất, rồi so các ngày còn lại với mốc. Đừng lấy mốc là `0`: nếu cả tuần âm độ thì không ngày nào "lớn hơn 0", kết quả sai.
- So bằng `>` chứ không `>=` để giữ lại ngày **đầu tiên** khi bằng nhau.

```c
#include <stdio.h>

int main() {
    double t, cao, thap;
    int ngayCao = 1, ngayThap = 1;
    printf("Nhiet do 7 ngay: ");
    scanf("%lf", &t);
    cao = thap = t;
    for (int ngay = 2; ngay <= 7; ngay++) {
        scanf("%lf", &t);
        if (t > cao) {
            cao = t;
            ngayCao = ngay;
        }
        if (t < thap) {
            thap = t;
            ngayThap = ngay;
        }
    }
    printf("Cao nhat: %.1f (ngay %d)\n", cao, ngayCao);
    printf("Thap nhat: %.1f (ngay %d)\n", thap, ngayThap);
    printf("Bien do: %.1f\n", cao - thap);
    return 0;
}
```

***Test:***
- `24.5 27 31.2 31.2 26 22.8 25` ra cao `31.2` ngày 3, thấp `22.8` ngày 6, biên độ `8.4`
- `-3 -7.5 -1 -4 -2 -6 -5` ra cao `-1.0` ngày 3, thấp `-7.5` ngày 2

---

## **VI. Bài 6. Số Harshad**

***Đề: số Harshad là số nguyên dương chia hết cho tổng các chữ số của nó. Ví dụ 156 có tổng chữ số 12, và 156 = 12 × 13 nên là số Harshad. Nhập `n`, in số chữ số, tổng các chữ số, và cho biết `n` có phải số Harshad không.***

***Ý tưởng:***
- `n % 10` lấy chữ số cuối, `n / 10` bỏ chữ số cuối. Lặp tới khi hết chữ số.
- Vòng lặp làm hỏng `n`, nên **chép `n` ra một biến khác** trước khi tách, để cuối bài còn `n` gốc mà kiểm tra chia hết.

```c
#include <stdio.h>

int main() {
    int n;
    printf("Nhap n: ");
    scanf("%d", &n);

    int x = n, soChuSo = 0, tong = 0;
    while (x > 0) {
        tong += x % 10;
        soChuSo++;
        x /= 10;
    }

    printf("So chu so: %d\n", soChuSo);
    printf("Tong cac chu so: %d\n", tong);
    if (n % tong == 0)
        printf("%d la so Harshad (%d = %d x %d)\n", n, n, tong, n / tong);
    else
        printf("%d khong phai so Harshad\n", n);
    return 0;
}
```

***Test:***
- `156` ra 3 chữ số, tổng 12, là số Harshad (`156 = 12 x 13`)
- `2027` ra 4 chữ số, tổng 11, không phải số Harshad

---

## **VII. Bài 7. Đảo số rồi cộng**

***Đề: nhập số nguyên dương `n` (tối đa 9 chữ số). Gọi `r` là số đảo ngược của `n` (ví dụ 1250 đảo thành 521). In `r` và tổng `n + r`, rồi cho biết tổng đó có phải số đối xứng không (đọc xuôi ngược đều như nhau).***

***Ý tưởng:***
- Đảo số: lấy chữ số cuối của `n` **gắn vào bên phải** kết quả bằng `r = r * 10 + n % 10`. Nhân 10 để đẩy các chữ số cũ sang trái một hàng.
- Một số là đối xứng khi **bằng chính số đảo ngược của nó**. Vậy kiểm tra đối xứng chỉ là đảo thêm một lần nữa rồi so.
- Tổng có thể vượt `int` nên dùng `long long`.

```c
#include <stdio.h>

int main() {
    long long n;
    printf("Nhap n: ");
    scanf("%lld", &n);

    long long x = n, r = 0;
    while (x > 0) {
        r = r * 10 + x % 10;
        x /= 10;
    }

    long long tong = n + r;
    long long y = tong, daoTong = 0;
    while (y > 0) {
        daoTong = daoTong * 10 + y % 10;
        y /= 10;
    }

    printf("So dao nguoc: %lld\n", r);
    printf("Tong: %lld\n", tong);
    if (daoTong == tong)
        printf("Tong la so doi xung\n");
    else
        printf("Tong khong phai so doi xung\n");
    return 0;
}
```

***Chạy tay phần đảo với `n = 1250`:***

| x | x % 10 | r |
|---|---|---|
| 1250 | 0 | 0 |
| 125 | 5 | 5 |
| 12 | 2 | 52 |
| 1 | 1 | 521 |

***Test:***
- `1250` ra đảo `521`, tổng `1771`, đối xứng
- `57` ra đảo `75`, tổng `132`, không đối xứng

***Có thể bạn chưa biết***: lặp lại "đảo rồi cộng" thì đa số số sẽ tới một số đối xứng sau vài bước. Riêng **196** thì tới nay chưa ai tìm ra, dù máy tính đã thử hàng tỷ bước. Câu hỏi "196 có bao giờ tới số đối xứng không" vẫn còn bỏ ngỏ.

---

## **VIII. Bài 8. Đổi sang hệ cơ số b**

***Đề: nhập số nguyên không âm `n` và cơ số `b` (2 ≤ b ≤ 9). In biểu diễn của `n` trong hệ cơ số `b`.***

***Ý tưởng:***
- Chia `n` cho `b` lấy dư liên tục, **đọc các số dư theo thứ tự ngược lại** là ra kết quả. Ví dụ 23 ở hệ 2: dư lần lượt 1, 1, 1, 0, 1, đọc ngược là `10111`.
- Muốn in đúng chiều mà không cần đảo, tìm trước **lũy thừa lớn nhất của `b` không vượt quá `n`**, rồi chia từ hàng cao xuống hàng thấp, giống cách mình đọc một số từ trái qua phải.
- `n = 0` thì in luôn `0`.

```c
#include <stdio.h>

int main() {
    long long n;
    int b;
    printf("Nhap n va co so b: ");
    scanf("%lld %d", &n, &b);
    if (b < 2 || b > 9) {
        printf("Co so khong hop le\n");
        return 0;
    }

    long long hang = 1;
    while (hang <= n / b)
        hang *= b;

    printf("%lld o he %d la: ", n, b);
    while (hang > 0) {
        printf("%lld", n / hang);
        n %= hang;
        hang /= b;
    }
    printf("\n");
    return 0;
}
```

***Test:***
- `23 2` ra `10111`
- `2026 8` ra `3752`
- `0 5` ra `0`

***Tại sao điều kiện là `hang <= n / b` mà không phải `hang * b <= n`?*** Với `n` gần giới hạn của `long long`, phép nhân `hang * b` có thể **tràn số** trước khi kịp so. Chia thì không bao giờ tràn.

---

## **IX. Bài 9. Phân tích thừa số nguyên tố dạng lũy thừa**

***Đề: nhập số nguyên `n ≥ 2`, phân tích thành thừa số nguyên tố và in dạng lũy thừa. Ví dụ `360 = 2^3 * 3^2 * 5`.***

***Ý tưởng:***
- Thử chia `n` cho `d = 2, 3, 4, ...`. Còn chia hết thì chia và **đếm số lần chia**. Không cần kiểm tra `d` có nguyên tố không: các số như 4 hay 6 không bao giờ chia hết được nữa, vì các thừa số 2 và 3 đã bị chia hết từ trước.
- Chỉ cần thử `d` tới khi `d * d > n`. Lúc đó nếu `n` còn lớn hơn 1 thì phần còn lại **chắc chắn là số nguyên tố**.
- Biến `dau` để in dấu ` * ` trước mọi thừa số **trừ thừa số đầu tiên**. Mẹo này dùng được cho mọi bài "in danh sách có dấu ngăn cách".

```c
#include <stdio.h>

int main() {
    long long n;
    printf("Nhap n (n >= 2): ");
    scanf("%lld", &n);
    printf("%lld = ", n);

    int dau = 1;
    for (long long d = 2; d * d <= n; d++) {
        int mu = 0;
        while (n % d == 0) {
            n /= d;
            mu++;
        }
        if (mu > 0) {
            if (!dau)
                printf(" * ");
            if (mu == 1)
                printf("%lld", d);
            else
                printf("%lld^%d", d, mu);
            dau = 0;
        }
    }
    if (n > 1) {
        if (!dau)
            printf(" * ");
        printf("%lld", n);
    }
    printf("\n");
    return 0;
}
```

***Test:***
- `360` ra `360 = 2^3 * 3^2 * 5`
- `1024` ra `1024 = 2^10`
- `999983` ra `999983 = 999983` (số nguyên tố)

***Vì sao chỉ thử tới căn bậc hai?*** Nếu `n` là hợp số thì `n = p × q` với `p ≤ q`, suy ra `p × p ≤ n`. Vậy hợp số nào cũng có một ước nhỏ hơn hoặc bằng căn của nó. Với `n` khoảng 1 tỷ và là số nguyên tố, thử tới `n` mất khoảng 1 tỷ lần chia, thử tới căn chỉ mất khoảng 31 600 lần.

---

## **X. Bài 10. Tổng chuỗi có dấu đan xen**

***Đề: nhập số nguyên dương `n` (n ≤ 20). Tính `S = 1 − 2!/1 + 3!/2 − 4!/3 + ...` gồm `n` số hạng: số hạng đầu bằng 1, số hạng thứ `k` (k ≥ 2) bằng `k!/(k − 1)`, dấu cộng trừ đan xen. In `S`.***

***Ý tưởng:***
- Tính giai thừa lại từ đầu ở mỗi số hạng thì lãng phí. Dùng `k! = (k − 1)! × k`: mỗi vòng chỉ nhân thêm `k` vào giai thừa của vòng trước.
- Dấu đổi luân phiên thì giữ một biến `dau` bằng `1` hoặc `-1`, mỗi vòng nhân `-1`.
- Nhìn kỹ một chút: `k! = k × (k − 1) × (k − 2)!`, nên `k!/(k − 1) = k × (k − 2)!` luôn là **số nguyên**. Vậy cả bài làm bằng số nguyên được, không cần số thực.

```c
#include <stdio.h>

int main() {
    int n;
    printf("Nhap n: ");
    scanf("%d", &n);

    long long S = 1, giaiThua = 1;
    int dau = 1;
    for (int k = 2; k <= n; k++) {
        giaiThua *= k;
        dau = -dau;
        S += dau * (giaiThua / (k - 1));
    }
    printf("S = %lld\n", S);
    return 0;
}
```

***Test:***
- `1` ra `S = 1`
- `4` ra `1 − 2 + 3 − 8 = −6`
- `5` ra `−6 + 30 = 24`

***Lưu ý***: `21!` đã vượt `long long`, nên đề giới hạn `n ≤ 20`.

---

## **Bài tự luyện**

***Đề: nhập số nguyên dương `n`. In ra mọi số đối xứng từ 1 tới `n` có tổng chữ số là số chẵn, mỗi số cách nhau một dấu cách, và cuối cùng in có bao nhiêu số như vậy.***

<details>
<summary>Xem lời giải</summary>

```c
#include <stdio.h>

int main() {
    int n, dem = 0;
    printf("Nhap n: ");
    scanf("%d", &n);
    for (int i = 1; i <= n; i++) {
        int x = i, dao = 0, tong = 0;
        while (x > 0) {
            dao = dao * 10 + x % 10;
            tong += x % 10;
            x /= 10;
        }
        if (dao == i && tong % 2 == 0) {
            printf("%d ", i);
            dem++;
        }
    }
    printf("\nCo %d so\n", dem);
    return 0;
}
```

- Một vòng tách chữ số làm được 2 việc cùng lúc: đảo số và cộng chữ số.
- Kết hợp đúng 2 kỹ thuật ở Bài 6 và Bài 7.

***Test***: `n = 100` ra `2 4 6 8 11 22 33 44 55 66 77 88 99` và `Co 13 so`.

</details>
