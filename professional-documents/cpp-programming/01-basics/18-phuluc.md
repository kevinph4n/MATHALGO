---
id: phu-luc-kt2
slug: /cpp-programming/phu-luc-kt2
title: "(Lập Trình C) Phụ lục - Bảng tra, Lỗi thường gặp"
sidebar_label: "(Lập Trình C) Phụ lục - Bảng tra nhanh"
sidebar_position: 18
description: "Bảng tra nhanh cách làm từng dạng bài"
---
---
## **Lời giải bài tập về nhà (Bài tập Hàm)**

***Đề: nhập điểm n sinh viên vào mảng, định nghĩa các hàm để nhập điểm, tính điểm trung bình, đếm số sinh viên đạt (điểm ≥ 5), tìm điểm cao nhất.***

```c
#include <stdio.h>

#define MAX 100

void inputMarks(double marks[], int n);
double averageMark(double marks[], int n);
int countPassed(double marks[], int n);
double maxMark(double marks[], int n);

int main() {
    double marks[MAX];
    int n;

    printf("Nhap so sinh vien n: ");
    scanf("%d", &n);
    inputMarks(marks, n);

    printf("Diem trung binh: %.2f\n", averageMark(marks, n));
    printf("So sinh vien dat: %d\n", countPassed(marks, n));
    printf("Diem cao nhat: %.2f\n", maxMark(marks, n));
    return 0;
}

void inputMarks(double marks[], int n) {
    for (int i = 0; i < n; i++) {
        printf("Diem sinh vien %d: ", i + 1);
        scanf("%lf", &marks[i]);
    }
}

double averageMark(double marks[], int n) {
    double sum = 0;
    for (int i = 0; i < n; i++)
        sum = sum + marks[i];
    return sum / n;
}

int countPassed(double marks[], int n) {
    int count = 0;
    for (int i = 0; i < n; i++)
        if (marks[i] >= 5)
            count++;
    return count;
}

double maxMark(double marks[], int n) {
    double best = marks[0];
    for (int i = 1; i < n; i++)
        if (marks[i] > best)
            best = marks[i];
    return best;
}
```

***test:*** 4 sinh viên 7 4.5 9 5.5 ra trung bình 6.50, 3 sinh viên đạt, cao nhất 9.00.

- Mỗi chức năng một hàm, hàm tính toán thì **`return`** kết quả, **`main`** chỉ lo gọi hàm và in.
- Điểm là số thực nên mảng **`double`**, nhập bằng **`%lf`**.

---

## **I. Bảng tra nhanh**

- **Nhập tới khi gặp 0 / giá trị dừng**: **input mồi + while** (Lệnh bài 3, 4, 5)
- **Nhập lại khi sai**: **do while** (Lệnh bài 11)
- **So với vài giá trị rời rạc**: **switch, gộp case** (Lab05 bài 2, Lệnh bài 2)
- **Chia theo khoảng / bậc thang**: **if - else if** (Lab05 bài 1, 4; Mảng bài 3)
- **Tách / đảo chữ số**: **`% 10`** và **`/ 10`** (Lệnh bài 6, 7, 11)
- **Kiểm tra nguyên tố**: **thử chia tới √x + cờ + break** (Mảng bài 1)
- **Đếm theo giá trị nhỏ** (0..5, kí tự): **mảng đếm `count[x]++`** (Mảng bài 4, Lab06 bài 3, Chuỗi bài 6)
- **Đếm theo giá trị bất kỳ mà giữ thứ tự**: **"đã gặp phía trước chưa?" rồi đếm** (Mảng bài 5, Chuỗi bài 15)
- **Chia dãy thành các đoạn**: **duyệt 1 lần, gãy thì mở đoạn mới** (Mảng bài 6, 7)
- **Đối xứng / tam giác ma trận**: **`j > i`** (Mảng bài 11)
- **Đếm từ, tách từ**: **đếm chỗ bắt đầu từ / `strtok`** (Chuỗi bài 3, 9, 11, 14)
- **Tìm chuỗi con**: **so khớp trực tiếp / `strstr`** (Chuỗi bài 8)
- **Sắp xếp**: **bubble sort** (đổi chỗ, hoặc **`strcpy`** với chuỗi) (Chuỗi bài 16)
- **Xóa, trích, chèn, nối, thay chuỗi không dùng thư viện**: **dịch kí tự sang trái / phải** (Lab07 bài 2, mục V)
- **Hàm cần trả nhiều giá trị hoặc sửa biến bên ngoài**: **tham số con trỏ, gọi bằng `&`** (Lab08 mục II, **`findMinMax`** bài Hàm)
- **Hàm làm việc với mảng**: **tham số mảng + tham số kích thước** (Lab08 mục V, Bài tập Hàm)
