---
id: control-structures
slug: /cpp-programming/lenh-dieu-khien
title: "(Lập Trình C) Lệnh điều khiển (Control Structures)"
sidebar_label: "(Lập Trình C) Lệnh điều khiển (Control Structures)"
sidebar_position: 6
description: "{...}, <expression> if, switch, while, do while, for, break, continue, return"
---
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

***Đề: nhập điểm trung bình thang 10, in xếp loại học lực: từ 8 trở lên là Gioi, từ 6.5 tới dưới 8 là Kha, từ 5 tới dưới 6.5 là Trung binh, dưới 5 là Yeu.***
```c
#include <stdio.h>

int main() {
    double diem;
    printf("Nhap diem trung binh: ");
    scanf("%lf", &diem);

    if (diem >= 8)
        printf("Gioi\n");
    else if (diem >= 6.5)
        printf("Kha\n");
    else if (diem >= 5)
        printf("Trung binh\n");
    else
        printf("Yeu\n");
    return 0;
}
```
***cách hiểu***: bậc thang chạy đúng 1 nhánh, gặp điều kiện đúng đầu tiên thì làm rồi thoát, bỏ qua phần còn lại.

Các nhánh sau tự động biết là các điều kiện trước đã sai rồi, nên chỉ cần so đúng điều kiện của mình. Ví dụ tới nhánh `diem >= 6.5` thì chắc chắn `diem < 8`, không cần viết `diem >= 6.5 && diem < 8`.

**VẬY NÊN THỨ TỰ ĐIỀU KIỆN RẤT QUAN TRỌNG**. tưởng tượng nếu đưa **`diem >= 5`** lên đầu thì dù 9.5 điểm cũng ra **Trung binh**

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

***Đề: máy bán nước có 4 nút. Nút 1 là nước suối giá 8 000, nút 2 là trà giá 12 000, nút 3 và nút 4 đều là cà phê (đá và nóng) cùng giá 15 000. Nhập số nút, in tên món và giá. Nút khác thì in `Nut khong hop le`.***
```c
#include <stdio.h>

int main() {
    int nut;
    printf("Chon nut: ");
    scanf("%d", &nut);

    switch (nut) {
        case 1:
            printf("Nuoc suoi: 8000\n");
            break;
        case 2:
            printf("Tra: 12000\n");
            break;
        case 3:
        case 4:
            printf("Ca phe: 15000\n");
            break;
        default:
            printf("Nut khong hop le\n");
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

- **`if - else if`**: so **khoảng** (**`diem >= 8`**), so **số thực**, điều kiện có **`&&`**, **`||`**.
- **`switch`**: so **bằng** với một danh sách **giá trị rời rạc**: menu 1, 2, 3, tháng 1 tới 12, kí tự **`'A'`**, **`'B'`**...

***Có thể bạn không biết...***: nếu các ngưỡng cách đều nhau thì vẫn ép khoảng thành `switch` được, bằng cách chia cho bước nhảy để đưa mỗi khoảng về một số nguyên. Ví dụ quy đổi điểm thang 100 ra điểm chữ với các mốc 90, 80, 70:

```c
#include <stdio.h>

int main() {
    int diem;
    printf("Nhap diem thang 100: ");
    scanf("%d", &diem);

    switch (diem / 10) {
        case 10:
        case 9:
            printf("A\n");      // từ 90 tới 100
            break;
        case 8:
            printf("B\n");      // từ 80 tới 89
            break;
        case 7:
            printf("C\n");      // từ 70 tới 79
            break;
        default:
            printf("F\n");      // dưới 70
            break;
    }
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

***Đề: in các số từ 1 tới 100 bằng 2 cách, `for` và `while`.***
```c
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

***for bỏ trống phần gia tăng:***
```c
for (int x = 1; x; ) {
    printf("Nhap so nguyen (0 de thoat): ");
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

### **2/ Ví dụ**

In các số từ 1 tới 20 trừ bội của 3, và dừng hẳn khi gặp số đầu tiên chia hết cho 17:

```c
#include <stdio.h>

int main() {
    for (int i = 1; i <= 20; i++) {
        if (i % 17 == 0)
            break;           // thoát hẳn vòng lặp
        if (i % 3 == 0)
            continue;        // bỏ qua số này, sang số kế tiếp
        printf("%d ", i);
    }
    printf("\n");

    int i = 1;
    while (i <= 20) {
        int x = i;
        i++;                 // phải tăng trước continue
        if (x % 17 == 0)
            break;
        if (x % 3 == 0)
            continue;
        printf("%d ", x);
    }
    printf("\n");
    return 0;
}
```

Cả 2 vòng đều in `1 2 4 5 7 8 10 11 13 14 16`.

***tại sao trong while phải tăng i trước continue?*** vì **`continue`** trong while nhảy **thẳng về điều kiện**. Nếu **`i++`** nằm sau continue thì tới lúc i = 5 lệnh tăng bị bỏ qua mãi, i kẹt ở 5, **lặp vô tận**. Còn for thì **`i++`** nằm ở phần gia tăng nên không sao.

---

## **IV. Mấy mẫu vòng lặp dùng đi dùng lại**

- **Đếm, tổng, tích**: khởi tạo `dem = 0; tong = 0; tich = 1;` trước vòng lặp, trong vòng lặp thì `dem++; tong += x; tich *= x;`
- **Đọc trước vòng lặp**: `scanf(x); while (x != 0) { xử lý; scanf(x); }`
- **Tách chữ số**: `while (n > 0) { d = n % 10; ...; n /= 10; }`
- **Biến cờ**: `co = 0;` trước vòng lặp, `if (...) co = 1;` trong vòng lặp, `if (co)` sau vòng lặp.
- **Lớn nhất, nhỏ nhất**: lấy **phần tử đầu tiên** làm mốc, so các phần tử còn lại rồi cập nhật.
- **Cập nhật dần**: `luyThua *= a; giaiThua *= k;` thay vì tính lại từ đầu mỗi vòng.
- **Nhập lại khi sai**: `do { scanf(n); } while (n không hợp lệ);`

Bài tập Lệnh điều khiển ở bài sau dùng đủ cả 7 mẫu này.
---

## **Bài tự luyện**

***Đề: nhập số nguyên `n` từ 1 tới 1000, nhập sai thì bắt nhập lại. In ra các số từ 1 tới `n` chia hết cho 4 hoặc cho 6 nhưng không chia hết cho 12, mỗi số cách nhau một dấu cách, rồi in tổng của chúng.***

<details>
<summary>Xem lời giải</summary>

```c
#include <stdio.h>

int main() {
    int n;
    do {
        printf("Nhap n (1..1000): ");
        scanf("%d", &n);
    } while (n < 1 || n > 1000);

    int tong = 0;
    for (int i = 1; i <= n; i++) {
        if (i % 12 == 0)
            continue;
        if (i % 4 == 0 || i % 6 == 0) {
            printf("%d ", i);
            tong += i;
        }
    }
    printf("\nTong: %d\n", tong);
    return 0;
}
```

- `do while` để bắt nhập lại, vì phải nhập ít nhất 1 lần rồi mới kiểm tra được.
- Loại bội của 12 trước bằng `continue`, phần còn lại của thân vòng lặp chỉ còn lo điều kiện "chia hết cho 4 hoặc 6".

***Test***: `n = 30` ra `4 6 8 16 18 20 28 30` và `Tong: 130`.

</details>
