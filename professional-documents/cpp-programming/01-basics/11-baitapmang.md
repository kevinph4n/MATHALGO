---
id: bai-tap-mang
slug: /cpp-programming/bai-tap-mang
title: "(Lập Trình C) Bài tập Mảng"
sidebar_label: "(Lập Trình C) Bài tập Mảng"
sidebar_position: 11
description: "11 bài tập Mảng: tổng số nguyên tố, mean, thuế lũy tiến, mảng đếm, tần suất, dãy con không giảm / không lặp, cực đại, mảng tự mở rộng, 2 chiều sang 1 chiều, ma trận đối xứng"
---
---
## **Lời giải bài tập về nhà (Lab 06)**

***Đề: nhập họ tên, viết hoa chữ cái đầu mỗi từ, còn lại viết thường. Ví dụ "nguYEN vAn a" thành "Nguyen Van A".***

```c
#include <stdio.h>
#include <string.h>
#include <ctype.h>

int main() {
    char s[256];

    printf("Nhap ho ten: ");
    fgets(s, 256, stdin);
    s[strcspn(s, "\n")] = '\0';

    for (int i = 0; s[i] != '\0'; i++) {
        if (i == 0 || s[i - 1] == ' ')
            s[i] = toupper(s[i]);
        else
            s[i] = tolower(s[i]);
    }

    printf("Ket qua: %s\n", s);
    return 0;
}
```

***test:*** "nguYEN vAn a" ra "Nguyen Van A".

- Điều kiện "đầu từ" y chang lúc đếm từ ở Chuỗi bài 3: **đứng đầu chuỗi hoặc ngay sau dấu cách**.
- **`toupper`** / **`tolower`** gặp dấu cách hay chữ số thì để nguyên, nên khỏi cần kiểm tra thêm.

---

- 11 bài tập cho phần Mảng. Bài nào có thuật toán hay thì có thêm **Cách 2**.
- Code bên dưới ẩn dòng **`#define _CRT_SECURE_NO_WARNINGS`** cho gọn.

---

## **I. Bài 1. Tổng các phần tử là số nguyên tố**

***Đề: tính tổng các phần tử là số nguyên tố của một mảng nguyên.***

***Ý tưởng:*** với mỗi phần tử, thử chia d từ 2 tới √x (**`d * d <= x`**). Gặp ước thì cho **cờ = 0** rồi **`break`**. Số nhỏ hơn 2 không nguyên tố, xử lý gọn bằng **`isPrime = (a[i] >= 2)`**.

```c
#include <stdio.h>

int main() {
    int a[100], n, sum = 0;

    printf("Nhap so phan tu n: ");
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        printf("a[%d] = ", i);
        scanf("%d", &a[i]);
    }

    for (int i = 0; i < n; i++) {
        int isPrime = (a[i] >= 2);
        for (int d = 2; d * d <= a[i]; d++) {
            if (a[i] % d == 0) {
                isPrime = 0;
                break;
            }
        }
        if (isPrime)
            sum = sum + a[i];
    }
    printf("Tong cac so nguyen to trong mang: %d\n", sum);
    return 0;
}
```

***test:*** 2 3 4 9 11 1 ra 2 + 3 + 11 = **16**.

### **Cách 2. Sàng Eratosthenes**

- **Đánh dấu trước** mọi số nguyên tố tới **`MAX_VALUE`**: coi tất cả là nguyên tố, rồi với mỗi số nguyên tố i thì **gạch** hết bội của nó. Sau đó kiểm tra chỉ cần **tra `isPrime[x]`**.
- Đáng dùng khi mảng **rất nhiều phần tử**, nhưng phải **biết trước giá trị lớn nhất**.

```c
#include <stdio.h>

#define MAX_VALUE 10000

int main() {
    int a[100], n, sum = 0;
    int isPrime[MAX_VALUE + 1];

    for (int i = 0; i <= MAX_VALUE; i++)
        isPrime[i] = 1;
    isPrime[0] = isPrime[1] = 0;
    for (int i = 2; i * i <= MAX_VALUE; i++)
        if (isPrime[i])
            for (int j = i * i; j <= MAX_VALUE; j += i)
                isPrime[j] = 0;

    printf("Nhap so phan tu n: ");
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        printf("a[%d] (0..%d) = ", i, MAX_VALUE);
        scanf("%d", &a[i]);
    }

    for (int i = 0; i < n; i++)
        if (a[i] >= 0 && a[i] <= MAX_VALUE && isPrime[a[i]])
            sum = sum + a[i];
    printf("Tong cac so nguyen to trong mang: %d\n", sum);
    return 0;
}
```

---

## **II. Bài 2. Mean và số phần tử lớn hơn mean**

***Đề: nhập mảng số nguyên, tính trung bình và đếm số phần tử lớn hơn trung bình.***

***Ý tưởng:*** phải **duyệt 2 lần**: lần 1 tính tổng ra mean, lần 2 mới đếm được (lúc duyệt lần 1 chưa biết mean). Đây chính là **lý do cần mảng**, để giữ dữ liệu lại mà duyệt lần nữa.

```c
#include <stdio.h>

int main() {
    int a[100], n, count = 0;
    double sum = 0, mean;

    printf("Nhap so phan tu n: ");
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        printf("a[%d] = ", i);
        scanf("%d", &a[i]);
        sum = sum + a[i];
    }

    mean = sum / n;
    for (int i = 0; i < n; i++)
        if (a[i] > mean)
            count++;

    printf("Mean = %.2f\n", mean);
    printf("So phan tu lon hon mean: %d\n", count);
    return 0;
}
```

***test:*** 1 2 3 4 10 ra mean 4.00, có 1 phần tử lớn hơn.

---

## **III. Bài 3. Thuế thu nhập cá nhân lũy tiến**

***Đề: tới 10 triệu thuế 0%; tới 15 triệu 5%; tới 20 triệu 10%; trên 20 triệu 15%. Tính lũy tiến từng phần (vd 16 triệu thì thuế 250 + 100 = 350 ngàn).***

***Ý tưởng:*** giống tiền điện Lab05 bài 4: mỗi nhánh = **thuế trọn các bậc dưới + phần dư nhân thuế suất bậc hiện tại**. Nhập theo triệu, in ra ngàn đồng.

```c
#include <stdio.h>

int main() {
    double income, tax;

    printf("Nhap thu nhap thang (trieu dong): ");
    scanf("%lf", &income);

    if (income <= 10)
        tax = 0;
    else if (income <= 15)
        tax = (income - 10) * 0.05;
    else if (income <= 20)
        tax = 5 * 0.05 + (income - 15) * 0.10;
    else
        tax = 5 * 0.05 + 5 * 0.10 + (income - 20) * 0.15;

    printf("Thue thu nhap ca nhan: %.0f ngan dong\n", tax * 1000);
    return 0;
}
```

***test:*** 8 ra 0; 16 ra **350** ngàn; 25 ra **1500** ngàn.

### **Cách 2. Bảng tra bằng mảng**

- Bài này nằm trong bộ bài Mảng, nên nếu thầy muốn xài mảng thì đây là cách **đúng chủ đề**: ngưỡng và thuế suất bỏ vào **2 mảng**, một vòng lặp cộng thuế từng bậc.

```c
#include <stdio.h>

int main() {
    double limit[4] = {10, 15, 20, 1e18};
    double rate[4] = {0, 0.05, 0.10, 0.15};
    double income, tax = 0, prev = 0;

    printf("Nhap thu nhap thang (trieu dong): ");
    scanf("%lf", &income);

    for (int i = 0; i < 4 && income > prev; i++) {
        double upper = (income < limit[i]) ? income : limit[i];
        tax = tax + (upper - prev) * rate[i];
        prev = limit[i];
    }

    printf("Thue thu nhap ca nhan: %.0f ngan dong\n", tax * 1000);
    return 0;
}
```

---

## **IV. Bài 4. Thống kê số người phụ thuộc**

***Đề: nhập lần lượt số người phụ thuộc (0..5) của từng nhân viên; nhập giá trị ngoài 0..5 thì dừng và in bảng: số người phụ thuộc, số lượng nhân viên.***

***Ý tưởng:*** **mảng đếm** **`count[6] = {0}`**, **giá trị nhập vào chính là chỉ mục**: **`count[dependents]++`**. Dùng **input mồi**, lặp khi còn hợp lệ.

```c
#include <stdio.h>

int main() {
    int count[6] = {0};
    int dependents;

    printf("Nhap so nguoi phu thuoc (0..5, so khac de dung): ");
    scanf("%d", &dependents);
    while (dependents >= 0 && dependents <= 5) {
        count[dependents]++;
        printf("Nhap so nguoi phu thuoc (0..5, so khac de dung): ");
        scanf("%d", &dependents);
    }

    printf("\n%-20s%s\n", "So nguoi phu thuoc", "So luong nhan vien");
    for (int i = 0; i < 6; i++)
        printf("%-20d%d\n", i, count[i]);
    return 0;
}
```

***test:*** 0 1 1 2 5 0 3 7 ra: 0 có 2 người, 1 có 2, 2 có 1, 3 có 1, 4 có 0, 5 có 1.

***tại sao không cần 6 biến đếm riêng?*** vì giá trị 0..5 là **số nhỏ liên tiếp**, dùng thẳng làm chỉ mục được. Ý tưởng **mảng đếm** này còn dùng lại ở Lab06 bài 3 và Chuỗi bài 6.

---

## **V. Bài 5. Tần suất từng phần tử**

***Đề: đếm tần suất xuất hiện của từng phần tử. Ví dụ `{25, 12, 43, 12}` ra 25: 1, 12: 2, 43: 1.***

***Ý tưởng:*** với mỗi **`a[i]`**, kiểm tra nó **đã xuất hiện phía trước chưa**. Chưa thì đây là lần gặp đầu, đếm số lần xuất hiện rồi in. Rồi thì bỏ qua cho khỏi in trùng.

```c
#include <stdio.h>

int main() {
    int a[100], n;

    printf("Nhap so phan tu n: ");
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        printf("a[%d] = ", i);
        scanf("%d", &a[i]);
    }

    printf("Tan suat cua tat ca cac phan tu cua mang:\n");
    for (int i = 0; i < n; i++) {
        int seen = 0;
        for (int j = 0; j < i; j++)
            if (a[j] == a[i])
                seen = 1;
        if (!seen) {
            int count = 0;
            for (int j = i; j < n; j++)
                if (a[j] == a[i])
                    count++;
            printf("%d %d\n", a[i], count);
        }
    }
    return 0;
}
```

***test:*** 25 12 43 12 ra 25 1 / 12 2 / 43 1.

- Không dùng mảng đếm như bài 4 được, vì giá trị có thể rất lớn hoặc âm.

---

## **VI. Bài 6. Liệt kê các dãy con không giảm**

***Đề: ví dụ `{2, 3, 4, 5, 5, 4, 5, 6, 7, 8, 9, 0, 1, 2, 2}` ra [2, 3, 4, 5, 5], [4, 5, 6, 7, 8, 9], [0, 1, 2, 2].***

***Ý tưởng:*** duyệt 1 lần, in luôn. **`a[i] >= a[i-1]`** thì nối tiếp vào dãy hiện tại, còn không thì dãy bị **"gãy"**: xuống dòng, mở dãy mới.

```c
#include <stdio.h>

int main() {
    int a[100], n, k = 1;

    printf("Nhap so phan tu n: ");
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        printf("a[%d] = ", i);
        scanf("%d", &a[i]);
    }

    printf("Day con thu %d: %d", k, a[0]);
    for (int i = 1; i < n; i++) {
        if (a[i] >= a[i - 1]) {
            printf(", %d", a[i]);
        } else {
            k++;
            printf("\nDay con thu %d: %d", k, a[i]);
        }
    }
    printf("\n");
    return 0;
}
```

***test:*** dãy như đề ra 3 dãy con: 2, 3, 4, 5, 5 / 4, 5, 6, 7, 8, 9 / 0, 1, 2, 2.

---

## **VII. Bài 7. Liệt kê các dãy con không lặp**

***Đề: cùng dãy trên ra [2, 3, 4, 5], [5, 4], [5, 6, 7, 8, 9, 0, 1, 2], [2].***

***Ý tưởng:*** cùng khung bài 6, chỉ đổi điều kiện gãy: **`a[i]` đã có trong dãy con hiện tại** (từ **`start`** tới i − 1) thì mở dãy mới bắt đầu từ i.

```c
#include <stdio.h>

int main() {
    int a[100], n, k = 1, start = 0;

    printf("Nhap so phan tu n: ");
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        printf("a[%d] = ", i);
        scanf("%d", &a[i]);
    }

    printf("Day con thu %d: %d", k, a[0]);
    for (int i = 1; i < n; i++) {
        int repeated = 0;
        for (int j = start; j < i; j++)
            if (a[j] == a[i])
                repeated = 1;
        if (repeated) {
            k++;
            start = i;
            printf("\nDay con thu %d: %d", k, a[i]);
        } else {
            printf(", %d", a[i]);
        }
    }
    printf("\n");
    return 0;
}
```

***test:*** dãy như đề ra 2, 3, 4, 5 / 5, 4 / 5, 6, 7, 8, 9, 0, 1, 2 / 2.

***cách hiểu***: "không lặp" là trong một dãy con **không có giá trị nào xuất hiện 2 lần**. Dãy "5, 4" bị cắt khi gặp 5 vì 5 đã có rồi. Biến **`start`** đánh dấu đầu dãy hiện tại, ý tưởng này gọi là **cửa sổ trượt (sliding window)**.

---

## **VIII. Bài 8. Phần tử cực đại lớn nhất**

***Đề: phần tử cực đại là phần tử lớn hơn cả 2 phần tử kề nó. Tìm phần tử cực đại lớn nhất. Ví dụ `{2, 7, 12, 25, 4, 57, 27, 44}` ra 57.***

***Ý tưởng:*** chỉ xét i từ **1 tới n − 2** (phần tử có đủ 2 hàng xóm). Gặp cực đại thì so với **`best`**. Cờ **`found`** để xử lý trường hợp không có cực đại nào.

```c
#include <stdio.h>

int main() {
    int a[100], n, best, found = 0;

    printf("Nhap so phan tu n: ");
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        printf("a[%d] = ", i);
        scanf("%d", &a[i]);
    }

    for (int i = 1; i < n - 1; i++) {
        if (a[i] > a[i - 1] && a[i] > a[i + 1]) {
            if (!found || a[i] > best)
                best = a[i];
            found = 1;
        }
    }

    if (found)
        printf("Phan tu cuc dai lon nhat la: %d\n", best);
    else
        printf("Day khong co phan tu cuc dai\n");
    return 0;
}
```

***test:***

- 2 7 12 25 4 57 27 44 có 2 cực đại là 25 và 57, ra **57**
- 1 2 3 ra không có cực đại

***Lưu ý***: phần tử đầu và cuối chỉ có 1 hàng xóm nên không tính (44 ở cuối không phải cực đại).

---

## **IX. Bài 9. Mảng tự mở rộng**

***Đề: duyệt A từ đầu; nếu A[i] chia hết cho k thì thêm k phần tử A[i]/k vào cuối A. Tính tổng các phần tử. Ví dụ A = `{4, 6, 2}`, k = 2 thì A thành `{4, 6, 2, 2, 2, 3, 3, 1, 1, 1, 1, 1, 1}`, tổng 28.***

***Ý tưởng:*** dùng vòng **`for (i = 0; i < n; i++)`** trong khi **n tăng dần ngay trong vòng lặp**, nên mấy phần tử mới thêm cũng được duyệt tới (đúng như ví dụ: 2 thêm vào lại đẻ ra 1, 1).

```c
#include <stdio.h>

#define MAX 1000

int main() {
    int a[MAX], n, k;
    long long sum = 0;

    printf("Nhap so phan tu n: ");
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        printf("A[%d] = ", i);
        scanf("%d", &a[i]);
    }
    printf("Nhap k (k >= 2): ");
    scanf("%d", &k);

    for (int i = 0; i < n; i++) {
        if (a[i] != 0 && a[i] % k == 0 && n + k <= MAX) {
            for (int t = 0; t < k; t++) {
                a[n] = a[i] / k;
                n++;
            }
        }
    }

    printf("Mang sau khi duyet: ");
    for (int i = 0; i < n; i++) {
        printf("%d ", a[i]);
        sum = sum + a[i];
    }
    printf("\nTong cua cac phan tu cua mang sau khi duyet la: %lld\n", sum);
    return 0;
}
```

***test:*** A = 4 6 2, k = 2 ra tổng **28**.

***Lưu ý***: 3 trường hợp làm vòng lặp chạy hoài không dừng: **k = 1**, **phần tử 0** (0 chia hết mọi k, đẻ ra 0 mãi), và **mảng đầy**. Code chặn bằng **`a[i] != 0`** và **`n + k <= MAX`**.

### **Cách 2. Tính thẳng bằng công thức**

- x chia hết cho k thì đẻ ra k phần tử x/k, mà **k × (x/k) = x**, nên mỗi lần "nở" là tổng cộng thêm **đúng x**.
- Vậy mỗi phần tử x ban đầu góp vào tổng **x × (1 + số lần x chia hết liên tiếp cho k)**.
- ***ví dụ:*** 4 chia hết cho 2 hai lần nên góp 4 × 3 = 12; 6 góp 6 × 2 = 12; 2 góp 2 × 2 = 4; tổng **28** ✓.

```c
#include <stdio.h>

int main() {
    int n, k, x;
    long long sum = 0;

    printf("Nhap so phan tu n: ");
    scanf("%d", &n);
    printf("Nhap k (k >= 2): ");
    scanf("%d", &k);

    for (int i = 0; i < n; i++) {
        printf("A[%d] = ", i);
        scanf("%d", &x);
        int times = 0, y = x;
        while (y != 0 && y % k == 0) {
            times++;
            y = y / k;
        }
        sum = sum + (long long)x * (times + 1);
    }
    printf("Tong cua cac phan tu cua mang sau khi duyet la: %lld\n", sum);
    return 0;
}
```

---

## **X. Bài 10. Chép mảng 2 chiều sang 1 chiều**

***Đề: chép các phần tử ma trận m × n sang mảng 1 chiều.***

***Ý tưởng:*** duyệt ma trận theo hàng, cho biến **`k`** chạy song song làm chỉ mục mảng 1 chiều (**`b[k] = a[i][j]; k++`**). Giống công thức **`b[i * n + j] = a[i][j]`**.

```c
#include <stdio.h>

int main() {
    int a[10][10], b[100], m, n, k = 0;

    printf("Nhap so hang m va so cot n: ");
    scanf("%d %d", &m, &n);
    for (int i = 0; i < m; i++)
        for (int j = 0; j < n; j++) {
            printf("a[%d][%d] = ", i, j);
            scanf("%d", &a[i][j]);
        }

    for (int i = 0; i < m; i++)
        for (int j = 0; j < n; j++) {
            b[k] = a[i][j];
            k++;
        }

    printf("Mang mot chieu: ");
    for (int i = 0; i < k; i++)
        printf("%d ", b[i]);
    printf("\n");
    return 0;
}
```

***test:*** 2×3: 1 2 3 / 4 5 6 ra 1 2 3 4 5 6.

---

## **XI. Bài 11. Ma trận đối xứng qua đường chéo chính**

***Đề: nhập ma trận vuông n × n, kiểm tra có đối xứng qua đường chéo chính không (`a[i][j] = a[j][i]` với mọi i, j).***

***Ý tưởng:*** chỉ cần so **tam giác trên** (**`j > i`**) với phần đối xứng của nó. Gặp một cặp khác nhau là đủ kết luận không đối xứng.

```c
#include <stdio.h>

int main() {
    int a[10][10], n, symmetric = 1;

    printf("Nhap kich thuoc ma tran vuong n: ");
    scanf("%d", &n);
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++) {
            printf("a[%d][%d] = ", i, j);
            scanf("%d", &a[i][j]);
        }

    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (a[i][j] != a[j][i])
                symmetric = 0;

    if (symmetric)
        printf("Ma tran doi xung qua duong cheo chinh\n");
    else
        printf("Ma tran khong doi xung qua duong cheo chinh\n");
    return 0;
}
```

***test:*** 1 2 3 / 2 5 6 / 3 6 9 ra đối xứng; 1 2 / 3 4 ra không.

***tại sao j bắt đầu từ i + 1?*** đường chéo thì luôn bằng chính nó, còn cặp (i, j) với (j, i) chỉ cần so **1 lần**. Duyệt cả ma trận vẫn đúng nhưng so thừa gấp đôi.

---

## **Bài tập về nhà**

***Đề: nhập mảng n số nguyên và một số x. Xóa hết các phần tử bằng x ra khỏi mảng, rồi in mảng còn lại.***

- Gợi ý: dồn những phần tử **khác x** lên đầu mảng bằng một biến chỉ mục thứ hai.
- Lời giải nằm ở đầu bài [Bài tập Chuỗi kí tự](./12-baitapchuoi.md).
