---
id: cau-truc-dieu-khien
slug: /cpp-programming/cau-truc-dieu-khien
title: "(Lập Trình C) Cấu trúc điều khiển & Cấu trúc hóa"
sidebar_label: "(Lập Trình C) Cấu trúc điều khiển & Cấu trúc hóa"
sidebar_position: 3
description: "Chương trình phi cấu trúc; 3 cấu trúc điều khiển cơ bản; Xếp chồng và lồng nhau; Cấu trúc hóa logic; Đầu vào mồi (priming input); Biến cờ"
---
---
## **Lời giải bài tập về nhà (Lab 01)**

***Đề: nhập giá gốc của một món hàng và phần trăm giảm giá (ví dụ 20 nghĩa là giảm 20%). In ra số tiền được giảm và giá sau khi giảm. Nhớ có prompt và nhãn.***

***pseudocode:***
```c
start
    declarations
        num PERCENT_BASE = 100
        num originalPrice, discountPercent
        num discountAmount, finalPrice
    output "Nhap gia goc: "
    input originalPrice
    output "Nhap phan tram giam gia: "
    input discountPercent
    discountAmount = originalPrice * discountPercent / PERCENT_BASE
    finalPrice = originalPrice - discountAmount
    output "So tien duoc giam: ", discountAmount
    output "Gia sau khi giam: ", finalPrice
stop
```

- Tách **`discountAmount`** ra một biến riêng thay vì viết 1 công thức dài, vừa dễ đọc vừa in được số tiền giảm luôn.
- Lưu đồ thì vẽ đúng thứ tự trên: start, declarations, 2 cặp output/input (bình hành), 2 hình chữ nhật tính toán, 2 output, stop.

***test:*** giá 200 000, giảm 20 thì được giảm 40 000, còn 160 000.

---

## **I. Chương trình phi cấu trúc & "mã spaghetti"**

### **1/ Định nghĩa**

- **Mã spaghetti**: code có logic rối, mũi tên nhảy tứ tung đan chéo nhau như đĩa mì Ý. Vẫn chạy được nhưng **khó hiểu, dễ lỗi, khó sửa**.
- **Chương trình phi cấu trúc**: chương trình có chứa mã spaghetti.

### **2/ Cách hiểu**

- Tưởng tượng đọc một cuốn truyện mà cứ vài dòng lại ghi "nhảy tới trang 87", tới trang 87 lại ghi "quay về trang 12". Đọc được, nhưng muốn sửa một chi tiết thì phải lần lại hết đường nhảy.
- **Cấu trúc hóa** là viết lại để đọc từ trên xuống, mỗi đoạn có **1 chỗ vào và 1 chỗ ra** rõ ràng.

---

## **II. 3 cấu trúc điều khiển cơ bản**

### **1/ Định nghĩa**

- **Tuần tự (sequence)**: làm lần lượt từng bước, không rẽ.
- **Lựa chọn (selection)**: lựa chọn kép **`if Q? then A else B endif`**, lựa chọn đơn **`if Q? then A endif`**.
- **Vòng lặp (loop)**: **`while Q? do A endwhile`**.
- **Mọi logic**, phức tạp cỡ nào, cũng xây được chỉ bằng 3 cấu trúc này.

***flowchart:*** *(từ trái qua: tuần tự, lựa chọn kép, lựa chọn đơn, vòng lặp while)*

![alt text](img/03-ba-cau-truc.png)

***pseudocode:***
```c
// lựa chọn kép
if Q? then
    A
else
    B
endif

// vòng lặp while
while Q? do
    A
endwhile
```

***Có thể bạn không biết...***: câu "mọi logic đều xây được bằng 3 cấu trúc" là một định lý đã được chứng minh (**định lý Böhm–Jacopini, 1966**). Nghĩa là lưu đồ rối cỡ nào cũng **luôn cấu trúc hóa được**. Bí thì nhớ 2 chiêu: **nhân bản đoạn bị dùng chung** và **thêm biến cờ / gộp điều kiện**.

### **2/ Cách hiểu**

- **Lựa chọn** giống ngã ba đường: hỏi 1 câu Yes/No, đi 1 trong 2 ngả, rồi 2 ngả **nhập lại thành 1 đường**.
- **While** là "còn đúng thì còn làm": hỏi trước, Yes thì làm rồi quay lại hỏi, No thì thoát. Vì hỏi trước nên thân lặp có thể chạy **0 lần**.

***Lưu ý***:

- Trong thân while **phải có lệnh làm thay đổi điều kiện** (tăng biến đếm, nhập giá trị mới...), không thì lặp vô hạn.
- Mũi tên quay về của vòng lặp phải trỏ về **ngay trước hình thoi điều kiện**.
- 2 nhánh của lựa chọn phải **nhập lại tại một điểm** rồi mới đi tiếp.

---

## **III. Kết nối các cấu trúc**

### **1/ 2 kiểu kết nối**

- **Xếp chồng (stacking)**: nối đuôi nhau, cuối cấu trúc này nối vào đầu cấu trúc kia.
- **Lồng nhau (nesting)**: một cấu trúc nằm **bên trong** cấu trúc khác.
- Xếp bao nhiêu, lồng bao nhiêu tầng cũng được.

### **2/ Ví dụ xếp chồng** *(tuần tự, rồi lựa chọn, rồi vòng lặp)*

![alt text](img/03-stacking.png)

***pseudocode:***
```c
process A
process B
if Q1? then
    process C
else
    process D
endif
while Q2? do
    process E
endwhile
```

### **3/ Ví dụ lồng nhau** *(vòng lặp nằm trong nhánh Yes của lựa chọn)*

![alt text](img/03-nesting.png)

***pseudocode:***
```c
if Q1? then
    process I
    while Q3? do
        process L
    endwhile
    process K
else
    process D
endif
```

### **4/ Cách hiểu**

- Coi mỗi cấu trúc như **một viên Lego** có đúng **1 chốt vào** ở trên và **1 chốt ra** ở dưới.
- Nhờ vậy mình có thể chồng viên này lên viên kia, hoặc nhét nguyên một viên vào chỗ "process X" của viên khác. Đó là toàn bộ bí mật của lập trình có cấu trúc.

---

## **IV. Khi nào logic "có cấu trúc"?**

logic **có cấu trúc** khi:

1. Chỉ gồm **tuần tự, lựa chọn, while**, nối với nhau bằng **xếp chồng** hoặc **lồng nhau**.
2. Mỗi cấu trúc có **đúng 1 điểm vào và 1 điểm ra**.

***cách kiểm tra nhanh một lưu đồ:***

1. Mỗi hình thoi là **if** (2 nhánh đi xuống rồi nhập lại) hay **while** (1 nhánh quay ngược lên ngay trước nó)?
2. Nếu là **if**: 2 nhánh có nhập lại ở **cùng một điểm** không? Giữa đường có mũi tên nào chui vào/chui ra không?
3. Nếu là **while**: mũi tên quay về có trỏ **ngay trước hình thoi** không?
4. Có hình nào bị **2 luồng khác nhau cùng đổ vào** giữa chừng không? Có là phi cấu trúc.

---

## **V. Phân tích tính cấu trúc (slide 13)**

***Đề: nhận xét tính cấu trúc của F.1 và F.2***

![alt text](img/03-f1-f2.png)

### **1/ F.1 có cấu trúc**

- **D?** có nhánh Yes đi vào thân rồi quay ngược lên đúng trước D?, nên đây là **while D**.
- Thân lặp là **lựa chọn đơn E?**. Tức là **while lồng if**, hợp lệ:

```c
while D? do
    if E? then
        F
    endif
endwhile
```

### **2/ F.2 không có cấu trúc**

- Nhánh No của **H?** và nhánh No của **I?** cùng đổ vào **một hình J**, tức J bị **dùng chung**.
- Vậy là lựa chọn I? không có điểm ra riêng, vi phạm quy tắc "1 vào 1 ra".

***cách sửa:*** **nhân bản J**, cho nhánh No của I? có một J riêng. Logic vẫn y vậy.

***flowchart F.2 sau khi cấu trúc hóa:***

![alt text](img/03-f2-cau-truc.png)

***pseudocode:***
```c
G
if H? then
    if I? then
        K
    else
        J
    endif
else
    J
endif
```

***kiểm tra lại mọi đường đi:***

| H? | I? | Gốc làm | Bản sửa làm |
|---|---|---|---|
| No | - | G, J | G, J |
| Yes | No | G, J | G, J |
| Yes | Yes | G, K | G, K |

---

## **VI. Kỹ thuật "gỡ rối" (slide 15-16)**

- Đi **từ trên xuống**, mỗi lần chỉ vẽ thêm **1 hình**.
- Gặp **hình đã vẽ rồi** (bị dùng chung) thì **vẽ thêm một bản sao** chứ không kéo mũi tên về hình cũ.

***bước 1-4:*** vẽ G, hỏi H?, nhánh No tới J, nhánh Yes tới I?

![alt text](img/03-go-roi-1.png)

***bước 5-7:*** nhánh No của I? cũng tới J, nên **vẽ J mới** thay vì nối về J cũ (nét đứt); thêm K cho nhánh Yes; cuối cùng nhập các nhánh lại

![alt text](img/03-go-roi-2.png)

***Lưu ý***: nhân bản trong lưu đồ là **hợp lệ và được khuyến khích**, đừng sợ trùng. Khi code thật mà đoạn bị nhân bản dài quá thì gom nó thành **mô-đun** rồi gọi ở cả 2 chỗ.

---

## **VII. Cấu trúc hóa vòng lặp: đầu vào mồi (priming input)**

### **1/ Logic phi cấu trúc**

![alt text](img/03-eof-phi-cau-truc.png)

- Chương trình đọc từng số, nhân đôi, in ra, cho tới khi hết dữ liệu (**`eof`** = end of file).
- ***vì sao phi cấu trúc?*** mũi tên quay về **không trỏ về hình thoi `not eof?`** mà trỏ về **lệnh input nằm trước nó**. Hình thoi nằm giữa thân lặp nên đây **không phải while**.

### **2/ Cách sửa**

1. Đặt **1 lệnh input trước vòng lặp**, gọi là **đầu vào mồi (priming input)**.
2. Vòng **while** hỏi **`not eof?`**.
3. **Cuối thân lặp** input thêm lần nữa để có dữ liệu cho lần hỏi sau.

***slide 18:*** bản (3) có cấu trúc nhưng **sai** vì chỉ nhập 1 lần rồi lặp vô hạn trên cùng 1 số; bản (4) **đúng**

![alt text](img/03-eof-cac-buoc.png)

***flowchart bản có cấu trúc:***

![alt text](img/03-eof-cau-truc.png)

***pseudocode:***
```c
start
    declarations
        num originalNumber
        num calculatedAnswer
    input originalNumber            // input mồi
    while not eof do
        calculatedAnswer = originalNumber * 2
        output calculatedAnswer
        input originalNumber        // input cho lần sau
    endwhile
stop
```

***GHI NHỚ***: mẫu **input mồi** dùng cho **mọi** bài "nhập cho tới khi ..." (nhập 0 thì dừng, nhập giá 0 thì dừng...):

```c
input x
while x chưa phải giá trị dừng do
    xử lý x
    input x
endwhile
```

---

## **VIII. Dặn dò: cấu trúc hóa logic "tắm cho chó"**

***Đề: lưu đồ phi cấu trúc (sách Farrell, tr.110-113)***

![alt text](img/03-tam-cho-phi-cau-truc.png)

### **1/ Đọc hiểu logic gốc**

1. Catch dog (bắt chó).
2. **Q1** Does dog run away? Yes thì quay về bước 1, No thì sang 3.
3. Turn on water (mở nước).
4. **Q2** Does dog run away? Yes thì nhảy tới 7, No thì sang 5.
5. Get dog wet and apply shampoo.
6. **Q3** Does dog run away? Yes thì nhảy tới 7, No thì nhảy tới 10.
7. Turn off water (tắt nước).
8. Catch dog (bắt lại).
9. **Q4** Does dog have shampoo on? Yes thì nhảy tới 10, No thì quay về Q1.
10. Rinse dog (xả nước), stop.

***vì sao phi cấu trúc?***

- "Turn off water" bị **Q2 và Q3 dùng chung**.
- "Rinse dog" bị **Q3 và Q4 dùng chung**.
- Q4 nhảy ngược về giữa chương trình, tạo một vòng lặp lớn **không có hình thoi ở đầu**.

### **2/ Hướng giải**

1. Vòng Q1 "bắt, chạy thì bắt lại" chính là **mẫu input mồi**: Catch dog trước, rồi **`while dog runs away: Catch dog`**.
2. Vòng lớn (Q1 tới Q4) có **2 lối thoát** nên dùng **biến cờ `bathDone`**: chỗ nào bản gốc đi tới Rinse dog thì gán **`bathDone = "Yes"`**, còn vòng while lớn lặp khi **`bathDone = "No"`**.
3. Đoạn "Turn off water, Catch dog, hỏi Q4" bị dùng chung thì **nhân bản** vào cả 2 nhánh.

***flowchart đã cấu trúc hóa:***

![alt text](img/03-tam-cho-cau-truc.png)

***pseudocode:***
```c
start
    declarations
        string bathDone = "No"          // biến cờ, tới bước xả nước chưa?
    Catch dog
    while bathDone = "No" do
        while dog runs away do          // vòng Q1
            Catch dog
        endwhile
        Turn on water
        if dog runs away then           // Q2
            Turn off water
            Catch dog
            if dog has shampoo on then  // Q4 (bản sao 1)
                bathDone = "Yes"
            endif
        else
            Get dog wet and apply shampoo
            if dog runs away then       // Q3
                Turn off water
                Catch dog
                if dog has shampoo on then  // Q4 (bản sao 2)
                    bathDone = "Yes"
                endif
            else
                bathDone = "Yes"
            endif
        endif
    endwhile
    Rinse dog
stop
```

***kiểm tra lại:***

- **Chó ngoan suốt**: bắt, mở nước, xà phòng, Q3 No, cờ = Yes, thoát vòng, xả nước ✓
- **Chạy mà còn xà phòng**: bắt lại, cờ = Yes, xả nước ✓ (giống Q4 = Yes)
- **Chạy mà mất xà phòng**: cờ vẫn No, vòng lớn lặp lại từ Q1 ✓ (giống Q4 = No)

***Lưu ý***: biến cờ chỉ là một biến bình thường, **không phải cấu trúc mới**, nên lưu đồ vẫn chỉ gồm 3 cấu trúc cơ bản.

---

## **Bài tập về nhà**

***Đề: cấu trúc hóa logic sau, viết lại bằng mã giả có cấu trúc:***

```c
B-1. Nhập x
B-2. Nếu hết dữ liệu (eof) thì chuyển đến B-6
B-3. Nếu x < 0 thì xuất "So am", ngược lại xuất "So khong am"
B-4. Nhập x
B-5. Quay lại B-2
B-6. Kết thúc
```

- Gợi ý: B-1 chính là input mồi, B-2 là điều kiện của vòng lặp (nhớ đúng quy ước "Yes là tiếp tục lặp").
- Lời giải nằm ở đầu bài [Lab 02](./04-lab02.md).
