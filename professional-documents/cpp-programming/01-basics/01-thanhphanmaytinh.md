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

### **1. Định nghĩa**
- Định nghĩa: Biến là một vị trí trong bộ nhớ được đặt tên để lưu dữ liệu của chương trình.

- Dữ liệu lưu tại đó gọi là giá trị của biến, và có thể thay đổi được.
- Tại một thời điểm, biến chỉ giữ một giá trị.
- Biến phải được khai báo trước khi dùng lần đầu.

### **1/ Kiểu dữ liệu của biến quyết định 3 thứ**

- loại dữ liệu biến chứa được

- các phép toán làm được trên nó

- kích thước bộ nhớ cần dùng. Trong mã giả của môn có 2 kiểu: num (số) và string (chuỗi ký tự).

### **2/ Cách hiểu**
- Coi biến như một cái hộp có dán nhãn đặt trong bộ nhớ, với Nhãn = tên biến, đồ trong hộp = giá trị. 

- Hộp chỉ chứa được 1 món đồ: bỏ món mới vào thì món cũ bị đè mất. Đó là lý do cho **`x = 5`** rồi cho lại  **`x = 7`** thì x sau cùng là **`x = 7`.**

---

## **II. Declare | Initialize**

### **1/ Định nghĩa**

- **Khai báo (declare):** thông báo “có một biến tên này, kiểu nàyˮ. Ví dụ **`num myAnswer`.**

- **Khởi tạo (initialize):** khai báo và cho luôn giá trị ban đầu. Ví dụ **`num myNumber = 10`.**

- **Giá trị rác (garbage value):** giá trị ngẫu nhiên đang nằm sẵn ở ô nhớ của biến khi biến chưa được cho
giá trị xác định lần đầu.

### **2/ Ví dụ về Khai báo + Khởi tạo biến**
***flowchart (lưu đồ):***

![alt text](img/image.png)

***pseudocode (mã giả):***
```c
start
    declarations // đây là mình khai báo (declare)
        num myNumber = 10 // cái myNumber này mình có giá trị nó = 10 luôn, để sử dụng để tính myAnswer (khởi tạo giá trị)
        num myAnswer
    myAnswer = myNumber * 2
    output myAnswer
stop
```
***mã C tương ứng với pseudocode ở trên:***
```c
int main() {
    int myNumber = 10;
    int myAnswer;
    myAnswer = myNumber * 2;
    printf("%d", myAnswer);
}
```

---

## **III. Đặt và Viết tên Biến**
### **1. Quy tắc**

- **Chỉ dùng chữ cái, chữ số, dấu gạch dưới "_"
(slide có nhắc cả "-").**

- **Ký tự đầu không được là chữ số**

***ví dụ:*** 2ndScore ✗

nhưng score2 ✓

- **Có phân biệt chữ viết hoa và chữ thường**

***ví dụ:*** myNumber và mynumber là 2 biến khác nhau 

### **2. Vài quy ước viết phổ biến (Nên theo)**

- **Camel** (kiểu mà MathAlgo khuyến khích dùng nhất, nhất là nếu bạn học cslt ở HCMUS do bài tập toàn dùng kiểu này): myNumber, soThuNhat

- **Snake**: my_number, so_thu_nhat

- **Pascal**: MyNumber, SoThuNhat
- **Constant (Hằng)**: SALE_TAX_RATE

---

## **IV. Hằng (Constants)**
### **1. Định nghĩa**
- **Hằng đã được đặt tên (named constant)**: giống biến nhưng giá trị được cho lúc khai báo và **không đổi được về sau**. Tên viết HOA, phân cách bằng "_". Giúp chương trình dễ đọc và dễ bảo trì.
- **Hằng không đặt tên (literal):** giá trị cố định viết thẳng vào mã, ví dụ: 20; 3.14; 'A', "Xin Chào".

***ví dụ về khai báo và khởi tạo giá trị cho Hằng***:

```c
int main() {
    const float SALE_TAX_RATE = 0.06;
    float price = 10;
    float taxAmount;
    taxAmount = price * SALE_TAX_RATE;
}
```

### **2. Tại sao phải đặt tên cho Hằng?**
***so sánh giữa **`taxAmount = price * 0.06`** và **`taxAmount = price * SALE_TAX_RATE`**:***
- Nhìn vào thì mình thấy rõ là nó sẽ **DỄ ĐỌC** (0.06 đứng riêng thì không ai biết nó là gì, người ta gọi nó là "magic number")
- Nếu thuế đổi từ 6% lên 8% thì sao? Đi lục lại hết từ đầu 0.06 đổi thành 0.08 hả? Nên chỉ cần sửa ở chỗ khai báo. Tức là sẽ **DỄ BẢO TRÌ** hơn.

- **AN TOÀN** hơn cho code, do hằng thì không bị gán đè lên

---

## **V. Phép Gán (Assignment)**

### **1. Định nghĩa**

***Phép gán (kí hiệu **`=`**): được dùng để **lưu giá trị vào biến**.***

***phải tuân theo những quy tắc sau:***

- Toán hạng **bên trái là một biến**
- Toán hạng **bên phải là một giá trị (hoặc một biểu thức) cùng kiểu với biến bên trái**
- **workflow:** tính vế phải trước -> cất vào vế trái

### **2. Ví dụ**

***Ví dụ **ĐÚNG**:***

- myNumber = 10 (gán hằng 10 vào biến myNumber)
- myAnswer = myNumber * 2 (tính vế bên phải trước -> gán giá trị vào biến myAnswer sau)
- myOtherAnswer = myAnswer (sao chép giá trị của biến myAnswer sang biến myOtherAnswer)

***Ví dụ **SAI**:***

- 10 = myNumber (vế trái đang là một hằng -> không có chỗ chứa vào)
- myNumber * 2 = myAnswer (vế trái đang là biểu thức -> không phải biến)
- myNumber = "10" ("10" là chuỗi, myNumber được khai báo là num -> khác kiểu)

### **3. Cách hiểu bản chất**

- Dấu **`=`** trong lập trình **khác dấu `=` trong toán học**. Trong lập trình, dấu **`=`** gọi là **NHẬN GIÁ TRỊ**.
- Vậy nên **`count = count + 1`** trong lập trình hoàn toàn hợp lý (lấy giá trị cũ của count -> cộng thêm 1 -> cất lại vào count)
- Nhưng trong toán học thì **`x = x + 1`** là vô lý.

---

## **VI. Phép toán số học | Thứ tự ưu tiên | Tính liên kết**

### **1. Ưu tiên**
- **Cao nhất:**  **`*` và `/` và `%`** (Liên kết: Trái -> Phải)
- **Cao nhì:** **`+` và `-`** (Liên kết: Trái -> Phải)
- **Thấp nhất:** **`=`** (gán) (Liên kết: Phải -> Trái)

### **2. Ví dụ**

- `2 + 3 * 4` = 14
- `(2 + 3) * 4` = 20
- `10 - 4 - 3` = 3
- `12 / 2 * 3` = 18
- `17 % 5` = 2 (17 chia 5 dư 2)
- `a = b = 5` = a = b = 5 (Liên kết phải -> trái nên b = 5 trước a = 5)

***Đặc biệt phép `%`:*** sau này các bạn sẽ gặp ở rất nhiều bài như là **`n % 2 = 1`** -> n là số lẻ, hay **`n % i = 0`** -> n chia hết cho i, hay **`soGiay % 60`** -> ra số giây lẻ sau khi chuyển sang phút (ví dụ 150s thì là 2p30s).

***lưu ý***: Khi không chắc hay lỡ quên mức độ ưu tiên -> cứ thêm ngoặc. do thừa ngoặc thì sẽ không sai nhưng thiếu ngoặc mà quên mức độ ưu tiên thì sẽ sai.

***lưu ý***: trong C và C++ thì **nếu 2 số đều là số nguyên** -> `/` là chia lấy nguyên (tức là `7 / 2` = 3). Do trong pseudocode hay dùng num nên ra được 3.5. Nên khi cần phần nguyên thì cách an toàn với chắc nhất là viết **`(n - n % d) / d`** (công thức tính chia lấy phần nguyên của n cho d) (đúng ở mọi programming languages)

***ví dụ***: ví dụ có 17 cục kẹo, phải chia đều vào các túi -> tính số kẹo lẻ ra ngoài `17 % 5` = 2 -> `n - n % d` = `17 - 2` = 15 -> `/ d` = `15 / 5` = 3

---

## **VII. Chú thích (Comment)**

### **1. Định nghĩa**

- là lời giải thích bằng văn bản trong code hoặc pseudocode
- máy sẽ bỏ qua (không phải 1 phần của logic chương trình). Mục đích chính của comment là cho người đọc hiểu được workflow, take notes,...

- **`// chú thích dòng` và `/* chú thích đoạn */`**
- trong flowchart thì nó sẽ là hình Annotation (ngoặc vuông) nối nét đứt vào hình cần giải thích. 

### **2. Ví dụ**

***trong flowchart:***

![alt text](img/image1.png)

***pseudocode:***

```c
start
    declarations
        num sqFeet
        // sqFeet is an estimate provided by the seller of the property
        num pricePerFoot
        // pricePerFoot is determined by current market conditions
        num lotPremium
        // lotPremium depends on amenities such as whether lot is waterfront
```

---

## **Bài tập về nhà**

***Đề: viết mã giả nhập bán kính hình tròn, tính và xuất chu vi, diện tích. Dùng hằng PI = 3.14. Sau đó chỉ ra trong bài đâu là biến, đâu là hằng.***

- Gợi ý: chu vi = 2 × PI × r, diện tích = PI × r × r.
- Lời giải nằm ở đầu bài [Lab 01](./02-lab01.md).
