---
id: control-structures
slug: /cpp-programming/lenh-dieu-khien
title: "(Lập Trình C) Lệnh điều khiển (Control Structures)"
sidebar_label: "(Lập Trình C) Lệnh điều khiển (Control Structures)"
sidebar_position: 6
description: "{...}, <expression> if, switch, while, do while, for, break, continue, return"
---
---
## **Lời giải bài tập về nhà (Nền tảng C)**

***Đề: nhập 2 số nguyên a và b (b khác 0). In ra tổng, hiệu, tích, thương (2 chữ số thập phân) và phần dư.***

```c
#define _CRT_SECURE_NO_WARNINGS
#include <stdio.h>

int main() {
    int a, b;

    printf("Nhap a: ");
    scanf("%d", &a);
    printf("Nhap b (khac 0): ");
    scanf("%d", &b);

    printf("Tong: %d\n", a + b);
    printf("Hieu: %d\n", a - b);
    printf("Tich: %d\n", a * b);
    printf("Thuong: %.2f\n", (double)a / b);
    printf("Du: %d\n", a % b);
    return 0;
}
```

***test:*** a = 17, b = 5 ra tổng 22, hiệu 12, tích 85, thương 3.40, dư 2.

- **`(double)a / b`** ép a sang số thực **trước** rồi mới chia nên ra 3.40. Viết **`a / b`** thì ra 3, còn **`(double)(a / b)`** thì ra 3.00.

---

## **I. Các loại lệnh trong C**

- **Lệnh khối \{ ... \}**: gom nhiều lệnh thành một lệnh
- **Lệnh biểu thức `<biểu thức>;`**: ví dụ lệnh gán **`x = y + 1;`**, lệnh gọi hàm **`printf("...");`**
- **Lệnh lựa chọn `if, switch`**: chọn nhóm lệnh để chạy
- **Lệnh vòng lặp `while, do while, for`** : lặp nhóm lệnh khi điều kiện còn đúng (còn thỏa mãn)
- **Lệnh nhảy `break, continue, return`**: thoát/bỏ qua/kết thúc hàm

### **1/ Lệnh if**

***ví dụ***
```c
if (<điều kiện>)
    <lệnh>
    // chạy khi điều kiện đúng
else
    <lệnh>
    // chạy khi điều kiện sai
```
- **`<lệnh>`**: có thể là 1 câu lệnh hoặc 1 khối lệnh \{ \}. Nhiều hơn 1 lệnh mà quên ngoặc nhọn \{ \} thì chỉ lệnh đầu tiên thuộc trong if.

***ví dụ***
```c
if (n > 0)
    printf("Duong\n");
    // khi này printf này nằm trong lệnh if
    count++;            
    // khi này count++ không nằm trong if dù đã thụt lề
if (n > 0) {            
    printf("Duong\n");
    count++;
    // có ngoặc nhọn { } nên cả 2 đều nằm trong lệnh if
}
```

***LƯU Ý***: else luôn đi với if gần nhất phía trên nó, trong cùng khối, mà chưa có else, nên thụt lề sao thì else vẫn gắn với if gần nó nhất

***ví dụ***
```c
if (i)
    if (j)
        doA();
else                    
    doB();
// ở đây dù nhìn thì có vẻ else này là của if(i) nhưng thực chất nó là của if(j) vì if(i) chưa có else riêng mà đã đưa ra thêm if(j) nên else này gắn với if(j)
if (i) {                
    if (j)
        doA();
} else
    doB();
// này thì else mới là của if(i)
```

- **Dạng bậc thang của if - else if - else**

***Đề: nhập số điểm và phân loại Grade (biết từ 80 điểm là A, từ 71 điểm mà dưới 80 là B, từ 61 điểm mà dưới 70 là C, còn lại D)***
```c
#define _CRT_SECURE_NO_WARNINGS
#include <stdio.h>

int main() {
    double mark;
    char grade;
    printf("Nhap so diem: ");
    scanf("%lf", &mark);
    
    if (mark >= 80)
        grade = 'A';
    else if (mark >= 71)
        grade = 'B';
    else if (mark >= 61)
        grade = 'C';
    else
        grade = 'D';
    printf("Grade cua ban la: %c\n", grade);
    return 0;
}
```
***cách hiểu***: bậc thang chạy đúng 1 nhánh, gặp điều kiện đúng đầu tiên thì làm rồi thoát, bỏ qua phần còn lại.

Các nhánh sau sẽ tự động biết là các điều kiện trước đã sai rồi, nên chỉ cần so đúng điều kiện của mình *(giống bài tập phân loại từ BMI lúc trước đã làm)*

**VẬY NÊN THỨ TỰ ĐIỀU KIỆN RẤT QUAN TRỌNG**. tưởng tượng nếu cho **`mark >=61`** lên trước thì dù 90 điểm cũng sẽ ra **`grade = C`**

Ngược lại nếu các điều kiện là độc lập *(ví dụ có thể cùng lúc đúng như bài cập nhật max min)* thì **dùng nhiều if riêng, không dùng else if**

### **2/ Phép toán lựa chọn `?:`**
```c
y = (x > 9) ? 100 : 200;        
// tương đương với if (x > 9) y = 100; else y = 200;
max = (a > b) ? a : b;
printf("%s\n", (n % 2 == 0) ? "Chan" : "Le");
```

***LƯU Ý:*** lồng nhiều tầng `?:` thì sẽ khó đọc

### **3/ Lệnh `switch`**

***Đề: Nhập ranking -> Hệ thống trả về loại huy chương tương ứng (biết hạng 1 vàng, hạng 2 bạc, hạng 3 và 4 đồng, còn lại không có huy chương)***
```c
#define _CRT_SECURE_NO_WARNINGS
#include <stdio.h>

int main() {
    int rank;
    printf("Enter ur ranking: ");
    scanf("%d", &rank);

    switch (rank) {
        case 1:
            printf("Huy chuong vang.\n");
            break;
        case 2:
            printf("Huy chuong bac.\n");
            break;
        case 3:
        case 4:
            printf("Huy chuong dong.\n");
            break;
        default:
            printf("Khong co huy chuong.\n");
            break;
    }

    return 0;
}

```

***quy tắc của `switch`:***

- Biểu thức và các case phải là **`int`** hoặc **`char`**, không switch được trên **`double`** hay chuỗi.
- Mỗi case là **một hằng** và không trùng nhau. Không viết được **`case x:`**, **`case n > 5:`** hay kiểu khoảng **`case 1..5`**.
- **Rơi xuống (fall-through)**: khớp một case mà **không gặp `break`** thì chạy luôn case kế tiếp. Quên break là bẫy, nhưng cố tình bỏ break thì gộp được case như **`case 3: case 4:`** ở trên.
- **`default`** có hoặc không cũng được, nên đặt cuối.

### **4/ Khi nào dùng `if`, khi nào dùng `switch`?**

- **`if - else if`**: so **khoảng** (**`mark >= 80`**), so **số thực**, điều kiện có **`&&`**, **`||`**.
- **`switch`**: so **bằng** với một danh sách **giá trị rời rạc**: menu 1-2-3, tháng 1-12, xếp loại **`'A'`**, **`'B'`**...

***Có thể bạn không biết...***: nếu ngưỡng là **bội của 10** thì vẫn ép khoảng thành switch được bằng **`switch (mark / 10)`**:

```c
#define _CRT_SECURE_NO_WARNINGS
#include <stdio.h>

int main() {
    double mark;
    char grade;

    printf("Nhap so diem: ");
    scanf("%lf", &mark);

    switch ((int)(mark / 10)) { //do nhập thang 100 thì quy về thang 10 là được case
        case 10:case 9:case 8:
            grade = 'A'; // mark tu 80 toi 100
            break;
        case 7:
            grade = 'B'; // mark tu 70 den can 80
            break;
        default:
            grade = 'F'; // mark duoi 70
            break;
    }

    printf("Grade cua ban la: %c\n", grade);
    return 0;
}

```

---

## **II. 3 lệnh vòng lặp**

### **1/ Cú pháp**

```c
while (<điều kiện>)
    <lệnh>

do
    <lệnh>
while (<điều kiện>);
// do while có dấu ; ở cuối

for (<khởi tạo>; <điều kiện>; <gia tăng>)
    <lệnh>
```

### **2/ So sánh**

- **`while`**: hỏi **trước** rồi mới làm, nên có thể chạy **0 lần**. Dùng khi **chưa biết số lần lặp** (nhập tới khi gặp 0, tách chữ số...).
- **`do while`**: làm **trước** rồi mới hỏi, nên chạy **ít nhất 1 lần**. Dùng khi cần làm ít nhất 1 lần: nhập lại khi sai, menu.
- **`for`**: hỏi trước giống while. Dùng khi **biết trước số lần**: duyệt mảng, đếm 1 tới n.

### **3/ Thứ tự chạy của `for`**

- **Khởi tạo** (1 lần duy nhất), **kiểm tra điều kiện**, chạy **thân**, **gia tăng**, rồi lại kiểm tra điều kiện... tới khi điều kiện sai thì thoát.
- Vậy nên **for nào cũng viết lại được thành while**:

```c
// viết = for
for (int i = 1; i <= 100; i++)
    printf("%5d", i);

// viết lại = while
int i = 1;
while (i <= 100) {
    printf("%5d", i);
    i++;
}
```

***Đề: In số từ 1->100 bằng 2 cách for và while***
```c
#define _CRT_SECURE_NO_WARNINGS
#include <stdio.h>

int main() {
    // dùng vòng lặp for
    printf("Chay bang vong lap for\n");
    for (int i = 1; i <= 100; i++) {
        printf("%5d", i);
    }

    printf("\n\n");

    // viết lại bằng vòng lặp while
    printf("Chay bang vong lap while\n");
    int i = 1;
    while (i <= 100) {
        printf("%5d", i);
        i++;
    }

    printf("\n");
    return 0;
}

```

### **4/ Vài dạng hay gặp**

***nhập lại tới khi hợp lệ*** (mẫu **do while** kinh điển):
```c
do {
    printf("Nhap n (1..20): ");
    scanf("%d", &n);
} while (n < 1 || n > 20);
```

***for dùng 2 biến:***
```c
for (int x = 0, y = 10; x <= y; x++, y--)
    printf("x = %d, y = %d\n", x, y);
```

***for bỏ trống phần gia tăng (slide):***
```c
for (int x = 1; x; ) {
    printf("Enter an integer (0 to exit): ");
    scanf("%d", &x);
}
// x được cập nhật bằng scanf trong thân, nhập 0 thì dừng
```

- **`<điều kiện>`** chỉ cần ra 0 (sai) hoặc khác 0 (đúng). **`<khởi tạo>`** và **`<gia tăng>`** còn có thể là lời gọi hàm.

***vòng lặp vô tận, thoát bằng `break`:***
```c
for (;;) { ... if (...) break; }
// for bỏ trống cả 3 phần là lặp vô tận
while (1) { ... if (...) break; }
// y chang
```

***Lưu ý***:

- **Dấu `;` thừa**: **`for (i = 0; i < n; i++);`** hay **`while (x > 0);`** làm thân lặp thành **rỗng** (while còn lặp vô tận luôn).
- Biến khai báo trong **`for (int i = ...)`** chỉ sống **trong vòng for**, ra ngoài muốn xài i thì khai báo trước vòng lặp.
- Thân lặp phải **làm thay đổi điều kiện**, không thì lặp vô tận.

---

## **III. `break` và `continue`**

### **1/ So sánh**

- **`break`**: thoát **hẳn** vòng lặp (hoặc switch).
- **`continue`**: **bỏ qua phần còn lại của lần lặp này**, nhảy sang lần sau.
    - trong **`for`**: nhảy tới phần **gia tăng (`i++`)** rồi mới kiểm tra điều kiện.
    - trong **`while`** / **`do while`**: nhảy **thẳng tới kiểm tra điều kiện**.
- Vòng lặp lồng nhau thì cả 2 chỉ tác động lên **vòng trong cùng** chứa nó.

### **2/ Ví dụ (slide 19)**

```c
for (int i = 0; i < 10; i++) {
    if (i == 5)
        continue;
        // không in 5
    printf("i = %d", i);
}

i = 0;
while (i < 10) {
    printf("i = %d", i);
    i++;
    // phải đặt trước continue
    if (i == 5)
        continue;
}
```

***tại sao trong while phải tăng i trước continue?*** vì **`continue`** trong while nhảy **thẳng về điều kiện**. Nếu **`i++`** nằm sau continue thì tới lúc i = 5 lệnh tăng bị bỏ qua mãi, i kẹt ở 5, **lặp vô tận**. Còn for thì **`i++`** nằm ở phần gia tăng nên không sao.

---

## **IV. Mấy mẫu vòng lặp dùng đi dùng lại**

- **Đếm / tổng / tích**: khởi tạo **`count = 0; sum = 0; prod = 1;`**, trong vòng lặp **`count++; sum += x; prod *= x;`** (Lab05 bài 3, Mảng bài 2)
- **Input mồi**: **`scanf(x); while (x != 0) { xử lý; scanf(x); }`** (Lệnh bài 3, 4, 5; Mảng bài 4)
- **Tách chữ số**: **`while (n > 0) { d = n % 10; ...; n /= 10; }`** (Lệnh bài 6, 7, 11)
- **Biến cờ**: **`found = 0; ... if (...) found = 1; ... if (found)`** (Lab06 bài 1, Mảng bài 8, 11)
- **Max / min**: khởi tạo bằng **phần tử đầu**, so rồi cập nhật (Lệnh bài 5, Lab06 bài 1)
- **Cập nhật dần**: **`power *= a; factorial *= k;`** thay vì tính lại từ đầu (Lab05 bài 5, Lệnh bài 10)
- **Nhập lại khi sai**: **`do { scanf(n); } while (n không hợp lệ);`** (Lệnh bài 11)

---

## **Bài tập về nhà**

***Đề: viết chương trình C nhập số nguyên dương n (nhập sai thì bắt nhập lại). In ra các số từ 1 đến n chia hết cho 3 nhưng không chia hết cho 5.***

- Gợi ý: **`do while`** để bắt nhập lại, **`for`** + **`continue`** để bỏ qua số không thỏa.
- Lời giải nằm ở đầu bài [Lab 05](./07-lab05.md).
