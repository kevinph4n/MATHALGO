---
id: cac-thanh-phan-ct-may-tinh
slug: /cpp-programming/cac-thanh-phan-ct-may-tinh
title: "(Lập Trình C) Các thành phần của chương trình máy tính"
sidebar_label: "(Lập Trình C) Các thành phần của chương trình máy tính"
sidebar_position: 1
description: "Biến (variables) và Hằng (Constants); Phép gán và Phép toán số học; Thứ tự ưu tiên; Liên kết; Comment..."
---
---
## **I. Biến (Variable)**

### **1/ Định nghĩa**
- **Biến** là một vùng nhớ được đặt tên, dùng để lưu dữ liệu trong lúc chương trình chạy.
- Dữ liệu đang nằm trong vùng nhớ đó gọi là **giá trị** của biến, và giá trị này đổi được.
- Tại một thời điểm, biến chỉ giữ **đúng một** giá trị.
- Biến phải được **khai báo trước** khi dùng lần đầu.

### **2/ Kiểu dữ liệu của biến quyết định 3 thứ**

- Biến chứa được **loại dữ liệu** gì: số nguyên, số thực, kí tự...
- Làm được **phép toán** gì trên nó: số thì cộng trừ được, kí tự thì so sánh được...
- Biến chiếm **bao nhiêu byte** trong bộ nhớ: ví dụ `int` thường 4 byte, `char` 1 byte.

### **3/ Cách hiểu**
- Coi bộ nhớ như một dãy tủ đồ có đánh số. Khai báo biến là **thuê một ô tủ**, dán nhãn tên biến lên cửa. Giá trị là món đồ bên trong.
- Mỗi ô chỉ để vừa một món: bỏ món mới vào thì món cũ bị lấy ra mất. Vì vậy cho `x = 5` rồi `x = 7` thì cuối cùng `x` là `7`.
- Số trên cửa tủ chính là **địa chỉ** của biến. Tới bài Con trỏ mình sẽ làm việc trực tiếp với con số này.

---

## **II. Khai báo và khởi tạo**

### **1/ Định nghĩa**

- **Khai báo (declare)**: báo cho máy biết "có một biến tên này, kiểu này", máy cấp vùng nhớ. Ví dụ `int soLuong;`
- **Khởi tạo (initialize)**: khai báo và cho luôn giá trị ban đầu. Ví dụ `int soLuong = 0;`
- **Giá trị rác (garbage value)**: biến khai báo mà chưa gán gì thì vùng nhớ đó vẫn còn dữ liệu cũ của ai đó để lại. Đọc ra là một số "trên trời rơi xuống".

### **2/ Ví dụ**

Đổi số phút ra giờ và phút:

```c
#include <stdio.h>

int main() {
    int tongPhut = 135;          // khởi tạo
    int gio, phut;               // khai báo, chưa có giá trị
    gio = tongPhut / 60;
    phut = tongPhut % 60;
    printf("%d phut = %d gio %d phut\n", tongPhut, gio, phut);
    return 0;
}
```

Kết quả: `135 phut = 2 gio 15 phut`

***Lỗi hay gặp***: dùng biến trước khi gán. Ví dụ khai báo `int tong;` rồi cộng dồn `tong = tong + x;` luôn. Lúc này `tong` đang là giá trị rác nên kết quả sai mà không báo lỗi gì. Biến dùng để cộng dồn thì luôn khởi tạo `= 0`.

---

## **III. Đặt tên biến**
### **1/ Quy tắc (bắt buộc)**

- Chỉ dùng **chữ cái, chữ số và dấu gạch dưới `_`**.
- Kí tự đầu **không được là chữ số**: `2diem` ✗, `diem2` ✓
- **Phân biệt hoa thường**: `tongTien` và `tongtien` là 2 biến khác nhau.
- Không trùng **từ khóa** của C như `int`, `for`, `return`.

### **2/ Quy ước (nên theo)**

- **camelCase**: `tongTien`, `soLuongHang`. MathAlgo dùng kiểu này cho biến trong cả khóa.
- **snake_case**: `tong_tien`, `so_luong_hang`
- **PascalCase**: `TongTien`, `SoLuongHang`
- **Hằng**: viết HOA, nối bằng `_`, ví dụ `PHI_SHIP`, `SO_NGAY_TUAN`.

Tên biến nên nói được biến đó chứa gì. `a`, `b`, `x1` chỉ ổn trong vài dòng ngắn, còn lại thì `diemTrungBinh` dễ đọc hơn nhiều.

---

## **IV. Hằng (Constants)**
### **1/ Định nghĩa**
- **Hằng có tên (named constant)**: giống biến nhưng giá trị cho lúc khai báo và **không đổi được nữa**. Trong C khai báo bằng `const`.
- **Hằng không tên (literal)**: giá trị viết thẳng vào code, ví dụ `20`, `3.14`, `'A'`, `"Xin chao"`.

***Ví dụ***: tính tiền một đơn hàng có phí ship cố định.

```c
#include <stdio.h>

int main() {
    const int PHI_SHIP = 15000;
    int giaHang = 120000;
    int tongTien = giaHang + PHI_SHIP;
    printf("Tong tien: %d\n", tongTien);
    return 0;
}
```

### **2/ Tại sao nên đặt tên cho hằng?**
So sánh `tongTien = giaHang + 15000` với `tongTien = giaHang + PHI_SHIP`:
- **Dễ đọc**: số `15000` đứng một mình thì không ai biết là gì. Người ta gọi kiểu số này là *magic number*.
- **Dễ sửa**: phí ship lên 20 000 thì chỉ sửa đúng một dòng khai báo, không phải lục cả chương trình.
- **An toàn**: lỡ tay gán `PHI_SHIP = 0` ở đâu đó thì trình biên dịch báo lỗi ngay.

---

## **V. Phép gán (Assignment)**

### **1/ Định nghĩa**

Phép gán (kí hiệu `=`) dùng để **lưu giá trị vào biến**:

- Vế **trái** phải là **một biến**.
- Vế **phải** là một giá trị hoặc một biểu thức, kiểu hợp với biến bên trái.
- Thứ tự làm: **tính vế phải trước, rồi cất vào vế trái**.

### **2/ Ví dụ**

***Đúng***:

- `soLuong = 3;` gán hằng 3 vào biến `soLuong`.
- `tongTien = soLuong * donGia;` tính vế phải trước rồi gán.
- `tienCu = tongTien;` chép giá trị của `tongTien` sang `tienCu`.

***Sai***:

- `3 = soLuong;` vế trái là hằng, không có chỗ để chứa.
- `soLuong * donGia = tongTien;` vế trái là biểu thức, không phải biến.

### **3/ Cách hiểu bản chất**

- Dấu `=` trong lập trình **khác** dấu `=` trong toán. Trong toán nó là một mệnh đề "hai vế bằng nhau". Trong lập trình nó là một **hành động**: "lấy giá trị bên phải bỏ vào ô bên trái".
- Vì vậy `dem = dem + 1` trong lập trình hoàn toàn hợp lý: lấy giá trị cũ của `dem`, cộng 1, cất lại vào `dem`. Còn trong toán thì `x = x + 1` vô nghiệm.
- Muốn so sánh bằng thì C dùng `==`. Nhầm `=` với `==` trong điều kiện `if` là lỗi kinh điển số 1 của người mới.

---

## **VI. Phép toán số học, thứ tự ưu tiên, tính liên kết**

### **1/ Thứ tự ưu tiên**
- **Cao nhất**: `*`, `/`, `%` (liên kết trái sang phải)
- **Kế tiếp**: `+`, `-` (liên kết trái sang phải)
- **Thấp nhất**: `=` (liên kết phải sang trái)

### **2/ Ví dụ**

- `4 + 6 * 2` bằng 16
- `(4 + 6) * 2` bằng 20
- `20 - 8 - 5` bằng 7, vì tính từ trái sang: `(20 - 8) - 5`
- `18 / 3 * 2` bằng 12, vì `(18 / 3) * 2`
- `23 % 4` bằng 3, vì 23 chia 4 dư 3
- `a = b = 7` gán `b = 7` trước rồi mới `a = b`, vì `=` liên kết phải sang trái

***Phép `%` gặp rất nhiều về sau***:
- `n % 2 == 1` thì `n` lẻ.
- `n % d == 0` thì `n` chia hết cho `d`.
- `n % 10` là chữ số hàng đơn vị của `n`, còn `n / 10` là bỏ đi chữ số đó. Cặp này dùng để tách từng chữ số của một số.

***Lưu ý***: không chắc thứ tự ưu tiên thì cứ thêm ngoặc. Thừa ngoặc không sai, thiếu ngoặc mới sai.

### **3/ Chia số nguyên**

- Trong C, nếu **cả 2 số đều là số nguyên** thì `/` là **chia lấy phần nguyên**: `7 / 2` bằng `3`, không phải `3.5`.
- Muốn ra số thực thì ít nhất một bên phải là số thực: `7.0 / 2` hoặc `(double)7 / 2` đều ra `3.5`.
- Vì sao máy lại làm vậy? Số nguyên được lưu dưới dạng nhị phân không có phần lẻ, nên phép chia trên số nguyên chỉ giữ thương. Phần lẻ muốn giữ thì phải lấy riêng bằng `%`. Hai phép này luôn thỏa đẳng thức của phép chia có dư mà bạn học từ cấp 1:

```c
a == (a / b) * b + a % b
```

***Ví dụ***: 23 quyển vở chia cho 4 bạn, mỗi bạn được `23 / 4 = 5` quyển, còn dư `23 % 4 = 3` quyển. Kiểm tra lại `5 * 4 + 3 = 23` ✓

---

## **VII. Chú thích (Comment)**

### **1/ Định nghĩa**

- Chú thích là đoạn chữ viết trong code để **người đọc** hiểu, máy bỏ qua hoàn toàn.
- `// chú thích một dòng`
- `/* chú thích nhiều dòng */`

### **2/ Ví dụ**

```c
#include <stdio.h>

int main() {
    const double LAI_SUAT_NAM = 0.06;   // lãi suất 6% một năm
    double tienGui = 10000000;
    /* tiền lãi sau 1 năm, chưa tính lãi kép
       (lãi kép sẽ làm ở bài vòng lặp) */
    double tienLai = tienGui * LAI_SUAT_NAM;
    printf("Tien lai: %.0f\n", tienLai);
    return 0;
}
```

***Nên chú thích cái gì***: chú thích **vì sao** làm vậy, đừng chú thích **cái code đã nói rõ**. Kiểu `i = i + 1; // tăng i lên 1` là thừa.

---

## **Bài tự luyện**

***Đề: một người chạy bộ được `s` mét trong `t` giây (`s`, `t` là số nguyên dương nhập từ bàn phím). In ra thời gian chạy dưới dạng phút và giây, và vận tốc trung bình theo km/h với 2 chữ số thập phân. Dùng hằng cho các số 60 và 3.6.***

<details>
<summary>Xem lời giải</summary>

```c
#include <stdio.h>

int main() {
    const int GIAY_MOI_PHUT = 60;
    const double MS_SANG_KMH = 3.6;   // 1 m/s = 3.6 km/h
    int s, t;
    printf("Nhap quang duong (m) va thoi gian (giay): ");
    scanf("%d %d", &s, &t);

    int phut = t / GIAY_MOI_PHUT;
    int giay = t % GIAY_MOI_PHUT;
    double vanToc = (double)s / t * MS_SANG_KMH;

    printf("Thoi gian: %d phut %d giay\n", phut, giay);
    printf("Van toc trung binh: %.2f km/h\n", vanToc);
    return 0;
}
```

- `(double)s / t` ép `s` sang số thực trước khi chia. Nếu viết `s / t` thì là chia nguyên và mất phần lẻ.
- `GIAY_MOI_PHUT` và `MS_SANG_KMH` là hằng, nên đọc code là hiểu 60 và 3.6 từ đâu ra.

***Test***: `s = 5000`, `t = 1530` ra `25 phut 30 giay` và `11.76 km/h`.

</details>
