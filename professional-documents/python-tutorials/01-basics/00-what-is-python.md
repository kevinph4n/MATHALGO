---
id: what-is-python
slug: /python-tutorials/what-is-python
title: "(Lập Trình Python) Python Là Gì và Làm Được Gì?"
sidebar_label: "(Lập Trình Python) Python Là Gì và Làm Được Gì?"
sidebar_position: 1
description: "Python ra đời ra sao; Người thật dùng Python làm app, AI, chụp hố đen; Khi nào không nên dùng Python"
draft: true
---
---
Bài này không có gì để học thuộc. Đọc cho biết người ta đã làm gì với Python, rồi tự quyết định có muốn học tiếp không.

## **I. Chuyện quên USB**

Năm 2006, Drew Houston lên xe khách từ Boston đi New York, tính tranh thủ làm việc trên xe. Mở laptop ra mới nhớ là để quên USB ở nhà, trong đó có hết mọi thứ. [[1]](https://www.npr.org/2020/11/06/932199300/dropbox-drew-houston)

Bực quá, anh ngồi trên xe viết luôn một chương trình để từ nay khỏi cần USB. Bản thử đầu tiên được lưu với tên `dropbox.py`. [[2]](https://dropbox.tech/application/welcome-guido)

Đuôi `.py` là Python. Chương trình đó thành **Dropbox**, và tới năm 2012 đã có hơn 100 triệu người dùng.

> "What I love about Python is it just works."
>
> Điều tôi thích ở Python là nó cứ thế mà chạy.
>
> **Drew Houston**, người sáng lập Dropbox [[3]](https://blog.dropbox.com/topics/company/thank-you--guido)

---

## **II. Vậy Python là gì?**

- Python là một **ngôn ngữ lập trình**, tức là cách để ra lệnh cho máy tính bằng chữ mà người đọc vẫn hiểu được
- Người tạo ra nó là **Guido van Rossum**, một lập trình viên người Hà Lan. Ông kể là lúc đó đang tìm một dự án làm cho vui trong tuần Giáng Sinh [[4]](https://www.python.org/doc/essays/foreword/)
- Tên Python **không phải con trăn**. Nó lấy từ *Monty Python's Flying Circus*, một chương trình hài của đài BBC [[5]](https://docs.python.org/3/faq/general.html)

Thử tính tổng từ 1 tới 100. Bằng C

```c
#include <stdio.h>

int main() {
    int tong = 0;
    for (int i = 1; i <= 100; i++)
        tong += i;
    printf("%d\n", tong);
    return 0;
}
```

Bằng Python

```python
print(sum(range(1, 101)))
```

```text title="Output"
5050
```

Dòng này đọc gần như tiếng Anh: in ra tổng của dãy số từ 1 tới trước 101.

---

## **III. Người thật, đồ thật**

### **1/ Web và app: Instagram, YouTube**

- Bấm vào Instagram thì cái app trên điện thoại không viết bằng Python. Nhưng phần máy chủ trả ảnh, trả bình luận về cho bạn thì có
- Kỹ sư Min Ni của Instagram kể là ban đầu họ chọn Python vì nó nổi tiếng *"simplicity and practicality"*, tức là đơn giản và thực dụng. Lúc viết bài đó Instagram vừa qua mốc 500 triệu người dùng [[6]](https://instagram-engineering.com/web-service-efficiency-at-instagram-with-python-4976d078e366)

Python hay bị chê là chậm. Còn đây là lời của Cuong Do, người trong nhóm kỹ sư đưa YouTube từ lúc mới lập tới lúc khổng lồ

> "Python is fast enough for our site..."
>
> Python đủ nhanh cho trang của chúng tôi...
>
> **Cuong Do**, kiến trúc sư phần mềm của YouTube [[7]](https://www.python.org/about/quotes/)

### **2/ AI: một con GPT trong 200 dòng**

- Tháng 2/2026, **Andrej Karpathy**, một trong những người sáng lập OpenAI, đăng **microgpt**: một file Python khoảng 200 dòng, không cài thêm thư viện nào, tự huấn luyện ra một con GPT tí hon
- Cho nó đọc khoảng 32.000 cái tên, chạy chừng 1 phút trên MacBook, nó bắt đầu tự bịa ra tên mới như *kamon*, *karai*, *vialan*
- Theo Karpathy, ChatGPT cũng chạy đúng cái vòng lặp đó: đoán chữ kế tiếp, viết ra, rồi đoán tiếp. Khác ở chỗ nó to hơn rất nhiều và được dạy thêm để biết trò chuyện [[8]](https://karpathy.github.io/2026/02/12/microgpt/)

Học hết khóa này là bạn đủ sức mở file đó ra và đọc được phần lớn cú pháp. Phần toán bên trong thì để dành cho khóa khác.

- Còn **Netflix** thì dùng Python để huấn luyện mô hình gợi ý, tức là cái hàng "Phim dành cho bạn" [[9]](https://www.ciodive.com/news/netflix-relies-on-python-as-programming-language-gains-industry-prominence/553800/)

### **3/ Khoa học: tấm ảnh hố đen đầu tiên**

- Tháng 4/2019, con người lần đầu nhìn thấy ảnh một hố đen. Các kính thiên văn thu về hơn 350 terabyte dữ liệu mỗi ngày
- Dữ liệu đó được ráp thành ảnh với sự góp sức của `eht-imaging`, một thư viện Python, chạy trên NumPy, SciPy, Pandas. Tấm ảnh cuối cùng được vẽ bằng Matplotlib, cũng là Python [[10]](https://numpy.org/case-studies/blackhole-image/)

:::note cần viết
- Chèn ảnh hố đen M87 vào đây, nhớ kiểm tra giấy phép và ghi nguồn Event Horizon Telescope
- Thêm 1 dự án của chính MathAlgo có dùng Python
:::

---

## **IV. Tự tay thử**

Chưa cần cài gì. Mở [python.org/shell](https://www.python.org/shell/), dán đoạn dưới vào rồi bấm Enter, chưa thấy gì thì bấm thêm lần nữa

```python
for dong in range(-12, 13):
    chu = ""
    for cot in range(-40, 20):
        z = 0
        c = complex(cot / 20, dong / 10)
        for _ in range(30):
            if abs(z) < 2:
                z = z * z + c
        chu = chu + ("#" if abs(z) < 2 else ".")
    print(chu)
```

```text title="Output"
............................................................
............................................................
........................................#...................
.....................................#......................
....................................####....................
....................................####....................
.............................##..##########.................
.............................##################.............
............................###################.............
....................#......#####################............
.................#######..#######################...........
................################################............
.#############################################..............
................################################............
.................#######..#######################...........
....................#......#####################............
............................###################.............
.............................##################.............
.............................##..##########.................
....................................####....................
....................................####....................
.....................................#......................
........................................#...................
............................................................
............................................................
```

- Đây là **tập Mandelbrot**, một hình nổi tiếng trong Toán, vẽ ra chỉ từ phép tính `z = z * z + c` lặp đi lặp lại
- Chưa hiểu code cũng không sao, tới bài Vòng Lặp quay lại đọc sẽ thấy khác
- Thử đổi `30` thành `3`, hoặc đổi `"#"` thành ký tự bạn thích

---

## **V. Vì sao nhiều người chọn Python?**

- **Viết ít mà được nhiều.** Bạn dồn sức nghĩ về bài toán, không phải lo chuyện bộ nhớ hay dấu chấm phẩy
- **Người khác đã viết sẵn rất nhiều.** Cần vẽ biểu đồ, đọc Excel, làm web hay AI thì đều có thư viện, cài bằng 1 dòng lệnh
- **Đông người dùng.** Khảo sát năm 2026 của JetBrains hỏi gần 29.000 lập trình viên, 65% có dùng Python, cao hơn JavaScript với 59% [[11]](https://www.techrepublic.com/article/news-jetbrains-2026-python-javascript-rust-survey/). Bạn kẹt chỗ nào thì gần như chắc chắn có người từng kẹt chỗ đó

---

## **VI. Khi nào không nên dùng Python?**

Python không phải cái gì cũng giỏi

| Muốn làm | Nên dùng | Vì sao |
| --- | --- | --- |
| App điện thoại | Kotlin, Swift, Dart | Python không phải lựa chọn chính trên điện thoại |
| Game nặng | C++, C# | Cần chạy thật nhanh từng khung hình |
| Vi điều khiển, robot nhỏ | C, C++ | Bộ nhớ ít, cần điều khiển sát phần cứng |
| Giao diện web | JavaScript | Trình duyệt chạy JavaScript |

- Python **chậm hơn C** khi tính toán nặng. Mấy thư viện như NumPy nhanh được là nhờ phần lõi bên trong viết bằng C
- Vì vậy học cả hai rất đáng: Python để làm nhanh, C để hiểu máy chạy ra sao. Xem khóa [Lập Trình C/C++](/professional-documents/cpp-programming)

---

## **Trước khi qua bài sau**

1. Chọn một app bạn dùng mỗi ngày, tìm xem nó có dùng Python không. Gõ tên app kèm `engineering blog python`
2. Viết ra giấy **một thứ bạn muốn tự làm** bằng Python. Học xong khóa thì lôi ra làm

---

## **Nguồn**

1. NPR, How I Built This, [Dropbox: Drew Houston](https://www.npr.org/2020/11/06/932199300/dropbox-drew-houston)
2. Drew Houston, 2012, [Welcome Guido!](https://dropbox.tech/application/welcome-guido)
3. Dropbox Blog, 2019, [Thank you, Guido](https://blog.dropbox.com/topics/company/thank-you--guido)
4. Guido van Rossum, 1996, [Foreword for Programming Python](https://www.python.org/doc/essays/foreword/)
5. Python Docs, [General Python FAQ](https://docs.python.org/3/faq/general.html)
6. Min Ni, Instagram Engineering, [Web Service Efficiency at Instagram with Python](https://instagram-engineering.com/web-service-efficiency-at-instagram-with-python-4976d078e366)
7. python.org, [Quotes about Python](https://www.python.org/about/quotes/)
8. Andrej Karpathy, 2026, [microgpt](https://karpathy.github.io/2026/02/12/microgpt/)
9. CIO Dive, 2019, [Netflix relies on Python](https://www.ciodive.com/news/netflix-relies-on-python-as-programming-language-gains-industry-prominence/553800/)
10. NumPy, [Case Study: First Image of a Black Hole](https://numpy.org/case-studies/blackhole-image/)
11. TechRepublic, 2026, [JetBrains 2026: Python Tops JavaScript](https://www.techrepublic.com/article/news-jetbrains-2026-python-javascript-rust-survey/)
