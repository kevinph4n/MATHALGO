---
id: bai-tap-lenh
slug: /cpp-programming/bai-tap-lenh
title: "(Lập Trình C) Bài tập Lệnh điều khiển"
sidebar_label: "(Lập Trình C) Bài tập Lệnh điều khiển"
sidebar_position: 8
description: "11 bài tập Lệnh: tam giác, số ngày của tháng, Henry, River Falls, max/min, tách chữ số, số đảo ngược, nhị phân, thừa số nguyên tố, tổng giai thừa, chữ số tăng/giảm dần"
---
---
## **Lời giải bài tập về nhà (Lab 05)**

***Đề: taxi: km đầu 15 000đ; km thứ 2 tới 30 mỗi km 12 000đ; từ km 31 mỗi km 10 000đ. Nhập số km, tính tiền.***

```c
#define _CRT_SECURE_NO_WARNINGS
#include <stdio.h>

int main() {
    double km, money;

    printf("Nhap so km: ");
    scanf("%lf", &km);

    if (km <= 1)
        money = km * 15000;
    else if (km <= 30)
        money = 15000 + (km - 1) * 12000;
    else
        money = 15000 + 29 * 12000 + (km - 30) * 10000;

    printf("So tien phai tra: %.0f dong\n", money);
    return 0;
}
```

***test:***

- 0.5 km ra 7 500đ
- 10 km ra 15 000 + 9·12 000 = **123 000đ**
- 35 km ra 15 000 + 29·12 000 + 5·10 000 = **413 000đ**

- Bậc 2 là từ km thứ 2 tới km thứ 30, tức rộng **29 km** chứ không phải 30. Đếm sai chỗ này là lệch tiền liền.

---

- 11 bài tập cho phần Lệnh điều khiển. Bài nào có thuật toán hay thì có thêm **Cách 2**.
- Code bên dưới ẩn dòng **`#define _CRT_SECURE_NO_WARNINGS`** cho gọn.

---

## **I. Bài 1. Phân loại tam giác**

***Đề: nhập 3 số nguyên dương là 3 cạnh. Cho biết có phải tam giác không, nếu phải thì là tam giác gì (thường, cân, vuông, đều, vuông cân).***

***Ý tưởng:***

- Là tam giác khi **tổng 2 cạnh bất kỳ lớn hơn cạnh còn lại** (đủ cả 3 cặp).
- Tính sẵn 2 biến cờ **`can`**, **`vuong`**, rồi xét bậc thang từ **đặc biệt nhất** trở xuống: đều, vuông cân, vuông, cân, thường.

```c
#define _CRT_SECURE_NO_WARNINGS
#include <stdio.h>

int main() {
    int a, b, c;

    printf("Nhap 3 canh a, b, c: ");
    scanf("%d %d %d", &a, &b, &c);

    if (a + b > c && a + c > b && b + c > a) { //bất đẳng thức tam giác (dkien 3 số dương tạo thành 3 cạnh tam giác)
        int can = (a == b || b == c || a == c); // || là OR
        int vuong = (a * a + b * b == c * c || a * a + c * c == b * b || b * b + c * c == a * a);

        if (a == b && b == c)
            printf("Tam giac deu\n");
        else if (can && vuong) // && là AND
            printf("Tam giac vuong can\n");
        else if (vuong)
            printf("Tam giac vuong\n");
        else if (can)
            printf("Tam giac can\n");
        else
            printf("Tam giac thuong\n");
    } else {
        printf("Khong phai 3 canh cua mot tam giac\n");
    }
    return 0;
}
```

***test:***

- 3 4 5 ra vuông
- 2 2 3 ra cân
- 5 5 5 ra đều
- 1 2 3 ra không phải tam giác (1 + 2 = 3, không lớn hơn)

***tại sao xét đều trước cân?*** tam giác đều thì cũng là cân, xét cân trước là in sai.

***Có thể bạn không biết...***: với cạnh là **số nguyên** thì tam giác vuông cân **không bao giờ có**, vì cạnh huyền bằng cạnh góc vuông nhân √2. Code vẫn giữ nhánh này cho đủ yêu cầu đề.

---

## **II. Bài 2. Số ngày của tháng**

***Đề: nhập tháng và năm, cho biết tháng đó có bao nhiêu ngày. 
(Biết tháng 1, 3, 5, 7, 8, 10, 12 có 31 ngày, còn lại trừ tháng 2 thì có 30 ngày. Riêng tháng 2 nếu là năm nhuận thì 29 ngày, không nhuận thì 28 ngày. Biết năm nhuận là năm chia hết cho 4, riêng với năm tròn thế kỉ (chia hết cho 100) thì phải chia hết cho 400)***

***Ý tưởng:*** so tháng với **mấy giá trị rời rạc** nên dùng **switch** gộp case. Tháng 2 thì xét năm nhuận bằng **`?:`**.

```c
#define _CRT_SECURE_NO_WARNINGS
#include <stdio.h>

int main() {
    int month, year, days;

    printf("Nhap thang va nam: ");
    scanf("%d %d", &month, &year);

    switch (month) {
        case 1: case 3: case 5: case 7: case 8: case 10: case 12:
            days = 31;
            break;
        case 4: case 6: case 9: case 11:
            days = 30;
            break;
        case 2:
            days = ((year % 4 == 0 && year % 100 != 0) || year % 400 == 0) ? 29 : 28;
            // năm nhuận chia hết cho 4, riêng năm tròn thế kỉ (chia hết 100) thì phải chia hết cho 400
            break;
        default:
            days = 0;
    }

    if (days == 0)
        printf("Thang khong hop le\n");
    else
        printf("Thang %d/%d co %d ngay\n", month, year, days);
    return 0;
}
```

***test:***

- 2 2024 ra 29
- 2 1900 ra 28
- 2 2000 ra 29
- 13 2020 ra tháng không hợp lệ


---

## **III. Bài 3. Lợi nhuận bán xe (Henry)**

***Đề: nhập giá bán, giá mua, xuất lợi nhuận. Chạy liên tục, giá bán bằng 0 thì dừng.***

***Ý tưởng:*** **input mồi** giá bán trước vòng **`while (salePrice != 0)`**, cuối thân lặp nhập lại giá bán.

```c
#define _CRT_SECURE_NO_WARNINGS
#include <stdio.h>

int main() {
    double salePrice, purchasePrice, profit;

    printf("Nhap gia ban (0 to stop): ");
    scanf("%lf", &salePrice);
    while (salePrice != 0) {
        printf("Nhap gia mua: ");
        scanf("%lf", &purchasePrice);
        profit = salePrice - purchasePrice;
        printf("Loi nhuan: %.2f\n", profit);
        printf("Nhap gia ban (0 to stop): ");
        scanf("%lf", &salePrice);
    }
    return 0;
}
```

***test:*** (500, 420) ra 80.00; (300, 310) ra −10.00; nhập 0 thì dừng.

---

## **IV. Bài 4. Giá nhà River Falls**

***Đề: nhập số lô đất, số phòng ngủ, phòng tắm, ô tô trong gara. Xuất ra price = 50.000 + 17.000/phòng ngủ + 12.500/phòng tắm + 6.000/ô tô (USD). Lặp tới khi nhập số lô bằng 0.***

***Ý tưởng:*** Giá cố định thì để **`#define`** cho đúng tinh thần hằng được đặt tên.

```c
#define _CRT_SECURE_NO_WARNINGS
#include <stdio.h>

#define BASE_PRICE 50000
#define PRICE_PER_BEDROOM 17000
#define PRICE_PER_BATHROOM 12500
#define PRICE_PER_CAR 6000

int main() {
    int soLoDat, soPhongNgu, soPhongTam, soOTo;
    double price;
    printf("Nhap so lo dat (0 to stop): ");
    scanf("%d", &soLoDat);
    while (soLoDat != 0) {
        printf("Nhap so phong ngu: ");
        scanf("%d", &soPhongNgu);
        printf("Nhap so o to trong garage: ");
        scanf("%d", &soOTo);
        price = BASE_PRICE + PRICE_PER_BEDROOM * soPhongNgu + PRICE_PER_BATHROOM * soPhongTam + PRICE_PER_CAR * soOTo;
        printf("Gia nha la: $%lf\n", price);
        printf("Nhap so lo dat (0 to stop): ");
        scanf("%d", &soLoDat);
    }
    return 0;
}
```

***test:*** lô 12, 3 phòng ngủ, 2 phòng tắm, 2 xe ra **138000 USD**.

---

## **V. Bài 5. Số lớn nhất, nhỏ nhất (khác 0)**

***Đề: nhập số nguyên tới khi nhập 0. Xuất số nhỏ nhất và lớn nhất (khác 0) đã nhập.***

***Ý tưởng:*** khởi tạo **`largest = smallest = số đầu tiên`** (không phải 0, lỡ nhập toàn số âm). Dùng **2 if riêng**. Biến **`count`** để biết người dùng có nhập 0 ngay từ đầu không.

```c
#include <stdio.h>

int main() {
    int number, largest, smallest, count = 0;

    printf("Nhap so nguyen (0 de dung): ");
    scanf("%d", &number);
    largest = number;
    smallest = number;
    while (number != 0) {
        if (number > largest)
            largest = number;
        if (number < smallest)
            smallest = number;
        count++;
        printf("Nhap so nguyen (0 de dung): ");
        scanf("%d", &number);
    }

    if (count > 0) {
        printf("So lon nhat: %d\n", largest);
        printf("So nho nhat: %d\n", smallest);
    } else {
        printf("Khong co so nao duoc nhap\n");
    }
    return 0;
}
```

***test:***

- −5 12 3 −8 0 ra lớn nhất 12, nhỏ nhất −8
- 0 ra không có số nào được nhập

---

## **VI. Bài 6. Số lượng và tổng các chữ số**

***Đề: nhập số nguyên dương, xuất số lượng chữ số và tổng các chữ số.***

***Ý tưởng:*** **`n % 10`** lấy chữ số cuối, **`n / 10`** bỏ chữ số cuối. Dùng **do while** để số 0 vẫn được tính là có 1 chữ số.

```c
#include <stdio.h>

int main() {
    int n, count = 0, sum = 0;

    printf("Nhap so nguyen duong: ");
    scanf("%d", &n);

    do {
        sum = sum + n % 10;
        count++;
        n = n / 10;
    } while (n > 0);

    printf("So luong chu so: %d\n", count);
    printf("Tong cac chu so: %d\n", sum);
    return 0;
}
```

***test:***

- 12345 ra 5 chữ số, tổng 15
- 0 ra 1 chữ số, tổng 0

***tại sao do while?*** **`while (n > 0)`** mà nhập 0 thì chạy **0 lần**, ra "0 chữ số", sai. **do while** chạy ít nhất 1 lần nên 0 có đúng 1 chữ số.

---

## **VII. Bài 7. Số đảo ngược**

***Đề: nhập số nguyên dương, xuất số đảo ngược. Ví dụ 12345 thì ra 54321.***

***Ý tưởng:*** lấy chữ số cuối của n **gắn vào bên phải** kết quả: **`reversed = reversed * 10 + n % 10`** (nhân 10 để đẩy các chữ số cũ sang trái 1 hàng).

```c
#include <stdio.h>

int main() {
    int n, reversed = 0;

    printf("Nhap so nguyen duong: ");
    scanf("%d", &n);

    while (n > 0) {
        reversed = reversed * 10 + n % 10;
        n = n / 10;
    }
    printf("So dao nguoc: %d\n", reversed);
    return 0;
}
```

***chạy tay với 12345:***

| n | n % 10 | reversed |
|---|---|---|
| 12345 | 5 | 5 |
| 1234 | 4 | 54 |
| 123 | 3 | 543 |
| 12 | 2 | 5432 |
| 1 | 1 | 54321 |

***Lưu ý***: **1200** đảo ra **21** (vì "0021" là số 21). Muốn in đủ "0021" thì in từng chữ số ngay trong vòng lặp.

---

## **VIII. Bài 8. Thập phân sang nhị phân**

***Đề: chuyển một số thập phân sang nhị phân.***

***Ý tưởng:*** chia 2 lấy dư liên tục, đọc ngược số dư là ra nhị phân. Ghép số dư vào đúng hàng bằng **`place = 1, 10, 100, ...`** (giống KT1 bài 12).

```c
#include <stdio.h>

int main() {
    int n, original;
    long long binary = 0, place = 1;

    printf("Nhap so nguyen khong am: ");
    scanf("%d", &n);
    original = n;

    while (n > 0) {
        binary = binary + (n % 2) * place;
        place = place * 10;
        n = n / 2;
    }
    printf("%d o he nhi phan la: %lld\n", original, binary);
    return 0;
}
```

***test:*** 13 ra 1101; 0 ra 0; 255 ra 11111111.

***Lưu ý***: cách này chỉ đúng tới khoảng n = 500 000, lớn hơn là tràn **`long long`**.

### **Cách 2. Đọc từng bit bằng phép dịch bit**

- Máy vốn lưu số ở dạng nhị phân rồi, chỉ cần **đọc từng bit** từ trái qua: **`(n >> i) & 1`** là bit thứ i.
- Bỏ mấy số 0 vô nghĩa ở đầu bằng cờ **`started`**. Không giới hạn độ lớn, không cần đảo.

```c
#include <stdio.h>

int main() {
    int n, started = 0;

    printf("Nhap so nguyen khong am: ");
    scanf("%d", &n);

    printf("%d o he nhi phan la: ", n);
    for (int i = 30; i >= 0; i--) {
        int bit = (n >> i) & 1;
        if (bit == 1)
            started = 1;
        if (started)
            printf("%d", bit);
    }
    if (!started)
        printf("0");
    printf("\n");
    return 0;
}
```

---

## **IX. Bài 9. Phân tích thừa số nguyên tố**

***Đề: biểu diễn một số nguyên thành tích các số nguyên tố. Ví dụ 120 = 2 * 2 * 2 * 3 * 5.***

***Ý tưởng:*** thử d = 2, 3, 4... Còn chia hết thì in d và chia n cho d; hết chia hết thì tăng d. **Không cần kiểm tra d có nguyên tố không**, vì mấy số như 4 sẽ không bao giờ chia hết (các thừa số 2 đã bị chia hết trước đó rồi).

```c
#include <stdio.h>

int main() {
    int n, d = 2, first = 1;

    printf("Nhap so nguyen n (n >= 2): ");
    scanf("%d", &n);

    printf("%d = ", n);
    while (n > 1) {
        if (n % d == 0) {
            if (!first)
                printf(" * ");
            printf("%d", d);
            first = 0;
            n = n / d;
        } else {
            d++;
        }
    }
    printf("\n");
    return 0;
}
```

***test:*** 120 ra 120 = 2 * 2 * 2 * 3 * 5; 97 ra 97 = 97.

- Biến **`first`** để in **`" * "`** trước mọi thừa số **trừ thừa số đầu tiên**. Mẹo này dùng cho mọi bài "in danh sách có dấu ở giữa".

### **Cách 2. Chỉ thử tới √n**

- Chỉ cần thử d tới **`d * d <= n`**. Xong vòng lặp mà **n vẫn lớn hơn 1** thì phần còn lại **chắc chắn là số nguyên tố**.
- n là số nguyên tố lớn (vd 1 000 000 007) thì cách 1 thử khoảng 1 tỷ lần, cách 2 chỉ khoảng 31 600 lần.

```c
#include <stdio.h>

int main() {
    int n, first = 1;

    printf("Nhap so nguyen n (n >= 2): ");
    scanf("%d", &n);

    printf("%d = ", n);
    for (int d = 2; d * d <= n; d++) {
        while (n % d == 0) {
            if (!first)
                printf(" * ");
            printf("%d", d);
            first = 0;
            n = n / d;
        }
    }
    if (n > 1) {
        if (!first)
            printf(" * ");
        printf("%d", n);
    }
    printf("\n");
    return 0;
}
```

---

## **X. Bài 10. S = 1 + 1·2 + 1·2·3 + … + 1·2·…·n**

***Đề: nhập n nguyên dương, tính S (tức 1! + 2! + … + n!).***

***Ý tưởng:*** **k! = (k−1)! × k**, nên mỗi vòng chỉ cần nhân thêm k rồi cộng vào S. Không cần vòng lặp lồng để tính lại từng giai thừa.

```c
#include <stdio.h>

int main() {
    int n;
    long long factorial = 1, s = 0;

    printf("Nhap so nguyen duong n: ");
    scanf("%d", &n);

    for (int k = 1; k <= n; k++) {
        factorial = factorial * k;
        s = s + factorial;
    }
    printf("S = %lld\n", s);
    return 0;
}
```

***test:*** 4 ra 1 + 2 + 6 + 24 = **33**.

***Lưu ý***: n từ **21** trở lên là tràn **`long long`**. Xài **`int`** thì tràn từ **13**.

---

## **XI. Bài 11. Chữ số tăng dần / giảm dần**

***Đề: nhập n ≥ 10. Cho biết các chữ số của n tăng dần, giảm dần hay không. Ví dụ 1223 là tăng dần.***

***Ý tưởng:***

- Tách chữ số **từ phải qua trái**, nên chữ số vừa lấy (**`digit`**) nằm **bên trái** chữ số trước đó (**`last`**).
- Tăng dần bị phá khi **`digit > last`**, giảm dần bị phá khi **`digit < last`**. Dùng **2 biến cờ**.

```c
#include <stdio.h>

int main() {
    int n, last, digit;
    int increasing = 1, decreasing = 1;

    do {
        printf("Nhap so nguyen duong n (n >= 10): ");
        scanf("%d", &n);
    } while (n < 10);

    last = n % 10;
    n = n / 10;
    while (n > 0) {
        digit = n % 10;
        if (digit > last)
            increasing = 0;
        if (digit < last)
            decreasing = 0;
        last = digit;
        n = n / 10;
    }

    if (increasing)
        printf("So nguyen duong co cac chu so tang dan\n");
    else if (decreasing)
        printf("So nguyen duong co cac chu so giam dan\n");
    else
        printf("So nguyen duong khong co cac chu so tang dan hay giam dan\n");
    return 0;
}
```

***test:***

- 1223 ra tăng dần
- 9751 ra giảm dần
- 1324 ra không
- 1111 ra tăng dần (thỏa cả 2, ưu tiên in tăng dần)

***Lưu ý***: 1223 có 2 số 2 bằng nhau mà vẫn tính là "tăng dần", nên đề đang hiểu là **không giảm**. Vì vậy chỉ phá cờ khi **lớn hơn hẳn**.

---

## **Bài tập về nhà**

***Đề: nhập số nguyên dương n. Cho biết n có phải số đối xứng không (đọc xuôi hay ngược đều giống nhau, ví dụ 12321, 4554).***

- Gợi ý: tận dụng Bài 7.
- Lời giải nằm ở đầu bài [Mảng và Chuỗi kí tự](./09-mangvachuoi.md).
