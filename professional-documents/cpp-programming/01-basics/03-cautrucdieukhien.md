---
id: cau-truc-dieu-khien
slug: /cpp-programming/cau-truc-dieu-khien
title: "(Lập Trình C) Cấu trúc điều khiển & Code có cấu trúc"
sidebar_label: "(Lập Trình C) Cấu trúc điều khiển & Code có cấu trúc"
sidebar_position: 3
description: "3 cấu trúc điều khiển cơ bản; Xếp chồng và lồng nhau; Code có cấu trúc và code rối; Đọc dữ liệu tới khi hết; Biến cờ"
---
---
## **I. 3 cấu trúc điều khiển cơ bản**

### **1/ Định nghĩa**

Mọi chương trình, dù dài cỡ nào, đều ghép từ đúng 3 kiểu khối:

- **Tuần tự (sequence)**: làm lần lượt từng lệnh từ trên xuống, không rẽ.
- **Rẽ nhánh (selection)**: kiểm tra một điều kiện rồi chọn đường đi. Có 2 dạng:
    - rẽ đôi: `if (dieuKien) { A } else { B }`
    - rẽ đơn: `if (dieuKien) { A }`
- **Lặp (loop)**: còn đúng điều kiện thì còn làm lại khối lệnh: `while (dieuKien) { A }`

Kết quả này có tên là **định lý Böhm–Jacopini** (1966): mọi thuật toán đều viết được chỉ bằng tuần tự, rẽ nhánh và lặp. Các lệnh như `for`, `do while`, `switch` học sau này chỉ là cách viết gọn hơn của 3 khối này.

### **2/ Ví dụ cả 3 cấu trúc trong một chương trình**

Nhập điểm của `n` bạn, đếm bao nhiêu bạn đậu (điểm từ 5 trở lên):

```c
#include <stdio.h>

int main() {
    int n, i = 0, soDau = 0;
    double diem;
    printf("So ban: ");
    scanf("%d", &n);                 // tuần tự

    while (i < n) {                  // lặp
        printf("Diem ban thu %d: ", i + 1);
        scanf("%lf", &diem);
        if (diem >= 5) {             // rẽ nhánh
            soDau = soDau + 1;
        }
        i = i + 1;
    }

    printf("So ban dau: %d/%d\n", soDau, n);
    return 0;
}
```

### **3/ Cách hiểu**

- Mỗi khối có **đúng 1 cửa vào và 1 cửa ra**. Đi vào từ trên, làm xong thì đi ra ở dưới, không nhảy ngang.
- Nhờ vậy mình có thể coi cả một khối như **một lệnh lớn**. Vòng `while` ở trên dù bên trong có `if`, nhìn từ ngoài vẫn chỉ là "bước 2: đọc điểm và đếm".

---

## **II. Ghép các cấu trúc: xếp chồng và lồng nhau**

### **1/ Hai kiểu ghép**

- **Xếp chồng (stacking)**: khối này nằm **sau** khối kia. Cửa ra của khối trên nối vào cửa vào của khối dưới.
- **Lồng nhau (nesting)**: khối này nằm **bên trong** khối kia, ví dụ một `if` nằm trong thân `while`, hay một `while` nằm trong nhánh `else`.

Ví dụ ở mục I có cả 2 kiểu: phần nhập `n`, vòng `while` và lệnh in kết quả **xếp chồng** nhau, còn `if` thì **lồng** trong `while`.

### **2/ Ví dụ lồng 2 vòng lặp**

In bảng cửu chương từ 2 tới 4, mỗi bảng một dòng:

```c
#include <stdio.h>

int main() {
    int bang = 2;
    while (bang <= 4) {
        int k = 1;
        while (k <= 9) {
            printf("%d ", bang * k);
            k = k + 1;
        }
        printf("\n");
        bang = bang + 1;
    }
    return 0;
}
```

Vòng ngoài chạy 3 lần, mỗi lần vòng trong chạy 9 lần, tổng cộng `3 × 9 = 27` lần in. Nhân số lần lặp của các vòng lồng nhau là cách nhanh nhất để ước lượng chương trình chạy lâu cỡ nào, và là nền của phần **độ phức tạp thuật toán** học ở các khóa sau.

---

## **III. Code có cấu trúc và code rối**

### **1/ Định nghĩa**

- **Code rối (spaghetti code)**: luồng chạy nhảy tới nhảy lui, thường do lạm dụng lệnh nhảy `goto`. Vẫn chạy được, nhưng **khó đọc, khó sửa, dễ sinh lỗi**.
- **Code có cấu trúc**: chỉ ghép từ 3 cấu trúc cơ bản, đọc từ trên xuống là hiểu.

### **2/ Ví dụ**

Cả 2 chương trình dưới đều tính tổng các số nguyên dương nhập vào, gặp số `0` thì dừng.

***Bản rối, dùng `goto`:***

```c
#include <stdio.h>

int main() {
    int x, tong = 0;
nhap:
    scanf("%d", &x);
    if (x == 0) goto ketThuc;
    if (x < 0) goto nhap;
    tong = tong + x;
    goto nhap;
ketThuc:
    printf("%d\n", tong);
    return 0;
}
```

***Bản có cấu trúc:***

```c
#include <stdio.h>

int main() {
    int x, tong = 0;
    scanf("%d", &x);
    while (x != 0) {
        if (x > 0) {
            tong = tong + x;
        }
        scanf("%d", &x);
    }
    printf("%d\n", tong);
    return 0;
}
```

- Bản rối phải dò từng nhãn `nhap`, `ketThuc` mới biết chương trình chạy theo thứ tự nào.
- Bản có cấu trúc đọc một lần là thấy: đọc số, còn khác 0 thì cộng nếu dương rồi đọc tiếp, cuối cùng in tổng.

### **3/ Cách đưa code rối về có cấu trúc**

1. Tìm chỗ nào **quay ngược lên trên**: đó là một vòng lặp. Điều kiện để quay lại chính là điều kiện của `while`.
2. Tìm chỗ nào **chọn một trong hai đường**: đó là `if` hoặc `if else`.
3. Phần còn lại chạy thẳng là tuần tự.
4. Viết lại bằng `while` và `if`, rồi **chạy thử cả 2 bản với cùng một bộ dữ liệu** để chắc chắn kết quả giống nhau.

---

## **IV. Đọc dữ liệu tới khi hết: lệnh đọc trước vòng lặp**

### **1/ Vấn đề**

Nhiều bài không cho biết trước có bao nhiêu số, chỉ nói "đọc tới khi gặp số `0`" hoặc "đọc tới hết dữ liệu". Muốn kiểm tra điều kiện dừng thì **phải có một số trong tay trước khi vào vòng lặp**.

### **2/ Mẫu chuẩn**

```c
scanf("%d", &x);              // đọc giá trị đầu tiên, trước vòng lặp
while (x != DAU_HIEU_DUNG) {
    /* xử lý x ở đây */
    scanf("%d", &x);          // đọc giá trị tiếp theo, ở cuối thân vòng lặp
}
```

Bản có cấu trúc ở mục III chính là mẫu này: `scanf` một lần trước `while`, và một lần ở cuối thân `while`.

### **3/ Đọc tới khi hết dữ liệu (EOF)**

`scanf` trả về **số giá trị đọc được**. Khi hết dữ liệu nó trả về hằng `EOF`. Vì vậy có thể gộp "đọc" và "kiểm tra" vào cùng một chỗ:

```c
#include <stdio.h>

int main() {
    int x, dem = 0;
    long long tong = 0;
    while (scanf("%d", &x) == 1) {
        tong = tong + x;
        dem = dem + 1;
    }
    printf("Doc duoc %d so, tong = %lld\n", dem, tong);
    return 0;
}
```

Gõ từ bàn phím thì báo hết dữ liệu bằng `Ctrl + Z` rồi Enter trên Windows, hoặc `Ctrl + D` trên macOS và Linux.

***Lỗi hay gặp***: chỉ đọc ở **đầu** thân vòng lặp mà không đọc trước vòng lặp. Khi đó giá trị dừng (ví dụ số `0`) vẫn bị xử lý thêm một lần trước khi vòng lặp kịp kiểm tra.

---

## **V. Biến cờ (flag)**

### **1/ Định nghĩa**

- **Biến cờ** là một biến chỉ nhận 2 giá trị, thường là `0` và `1`, dùng để **ghi nhớ một chuyện đã xảy ra hay chưa**.
- Biến cờ là biến bình thường, không phải cấu trúc mới. Chương trình dùng biến cờ vẫn chỉ gồm 3 cấu trúc cơ bản.

### **2/ Ví dụ**

Nhập 10 nhiệt độ đo trong ngày, báo xem có lúc nào âm độ không:

```c
#include <stdio.h>

int main() {
    double t;
    int coAm = 0;                    // cờ: chưa thấy số âm
    int i = 0;
    while (i < 10) {
        scanf("%lf", &t);
        if (t < 0) {
            coAm = 1;                // dựng cờ
        }
        i = i + 1;
    }
    if (coAm == 1) {
        printf("Co luc duoi 0 do\n");
    } else {
        printf("Ca ngay deu tu 0 do tro len\n");
    }
    return 0;
}
```

### **3/ Cách hiểu**

- Cờ giống cái cờ trên hộp thư ở mấy phim Mỹ: có thư thì dựng cờ lên, ai đi ngang nhìn là biết, không cần mở hộp ra xem lại từng lá.
- Đặt cờ **trước** vòng lặp, dựng cờ **trong** vòng lặp, xem cờ **sau** vòng lặp. Đừng in kết luận ngay trong vòng lặp, vì lúc đó chưa xét hết dữ liệu.

---

## **Bài tự luyện**

***Đề: chương trình dưới đây đọc các số nguyên tới khi gặp số `-1`, in ra số lớn nhất trong các số đã đọc (không tính `-1`). Viết lại không dùng `goto`, rồi chạy thử cả 2 bản với dữ liệu `4 9 2 7 -1`.***

```c
#include <stdio.h>

int main() {
    int x, lonNhat = 0, coSo = 0;
docSo:
    scanf("%d", &x);
    if (x == -1) goto inKetQua;
    if (coSo == 0 || x > lonNhat) lonNhat = x;
    coSo = 1;
    goto docSo;
inKetQua:
    if (coSo == 1) printf("%d\n", lonNhat);
    else printf("Khong co so nao\n");
    return 0;
}
```

<details>
<summary>Xem lời giải</summary>

```c
#include <stdio.h>

int main() {
    int x, lonNhat = 0, coSo = 0;
    scanf("%d", &x);                 // đọc trước vòng lặp
    while (x != -1) {
        if (coSo == 0 || x > lonNhat) {
            lonNhat = x;
        }
        coSo = 1;
        scanf("%d", &x);             // đọc số tiếp theo
    }
    if (coSo == 1) {
        printf("%d\n", lonNhat);
    } else {
        printf("Khong co so nao\n");
    }
    return 0;
}
```

- `goto docSo` ở cuối là chỗ quay ngược lên, nên đó là vòng lặp. Điều kiện thoát là `x == -1`, vậy điều kiện tiếp tục lặp là `x != -1`.
- `coSo` là biến cờ, dùng để biết đã đọc được số nào chưa. Nhờ cờ này mà dữ liệu toàn số âm như `-5 -3 -1` vẫn ra đúng `-3`.

***Test***: `4 9 2 7 -1` ra `9`. Nhập ngay `-1` ra `Khong co so nao`.

</details>
