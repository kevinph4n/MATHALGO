Năm 1960, tại một seminar ở Đại học Tổng hợp Moscow, Andrey Kolmogorov phỏng đoán rằng mọi thuật toán nhân hai số $n$ chữ số đều cần cỡ $n^2$ phép tính cơ bản.[^kolmogorov] Chưa đầy một tuần sau, Anatoly Karatsuba, khi đó là sinh viên 23 tuổi, tìm ra cách nhân chỉ cần cỡ $n^{1.585}$ phép tính và bác bỏ luôn phỏng đoán đó. Bài này đi lại con đường của Karatsuba: bắt đầu từ cách nhân học ở tiểu học, tìm ra một đẳng thức đại số rất nhỏ, rồi phân tích vì sao đẳng thức đó đủ để thay đổi cả bậc độ phức tạp.

## 1. Bài toán

**Input:** hai số nguyên dương $x$ và $y$, mỗi số có $n$ chữ số.
**Output:** tích $x \cdot y$.

::: definition Phép tính cơ bản {#coban}
Một **phép tính cơ bản** là phép cộng hoặc phép nhân hai chữ số đơn.
:::

Ta đo thời gian chạy bằng số phép tính cơ bản theo @coban. Đây là thước đo hợp lý vì máy tính thật cũng chỉ nhân trực tiếp được các số có kích thước cố định (một word 64 bit), số lớn hơn phải chia nhỏ ra.

### Cách nhân ở tiểu học

Nhân $x$ với từng chữ số của $y$ được $n$ tích riêng, mỗi tích riêng tốn cỡ $2n$ phép tính (nhân từng chữ số rồi cộng nhớ). Cộng $n$ tích riêng lại tốn thêm cỡ $2n^2$ phép tính nữa. Tổng cộng là cỡ $4n^2$, tức $\Theta(n^2)$: tăng số chữ số lên gấp đôi thì thời gian tăng gấp bốn.

Thuật toán này đúng và quen thuộc đến mức hiếm ai hỏi: có cách nào nhanh hơn không? Kolmogorov đã hỏi, và tin rằng câu trả lời là không.

## 2. Chia để trị

### Tách đôi mỗi số

Giả sử $n$ chẵn. Tách mỗi số thành nửa đầu và nửa sau, mỗi nửa $n/2$ chữ số:

$$x = 10^{n/2} a + b, \qquad y = 10^{n/2} c + d$$

Khi đó

$$x \cdot y = 10^{n} \, ac + 10^{n/2} (ad + bc) + bd \tag{1}$$

Nhân với lũy thừa của 10 chỉ là thêm số 0 vào cuối, gần như miễn phí. Vậy bài toán $n$ chữ số quy về **4 phép nhân** cỡ $n/2$: $ac$, $ad$, $bc$, $bd$, cộng thêm vài phép cộng tốn $O(n)$.

Đáng tiếc là cách này chẳng nhanh hơn. Thời gian thỏa $T(n) = 4\,T(n/2) + O(n)$, giải ra vẫn là $\Theta(n^2)$.[^master] Chia nhỏ thì đúng, nhưng chia thành 4 bài con thì vẫn chưa đủ.

### Đẳng thức của Gauss

Để ý trong (1) ta không cần $ad$ và $bc$ riêng lẻ, chỉ cần **tổng** $ad + bc$.

::: lemma Mẹo của Gauss {#gauss}
Với mọi số $a, b, c, d$: $ad + bc = (a+b)(c+d) - ac - bd$.
:::

::: proof
Khai triển vế phải: $(a+b)(c+d) = ac + ad + bc + bd$, trừ đi $ac$ và $bd$ còn lại đúng $ad + bc$.
:::

Mà $ac$ và $bd$ đằng nào cũng phải tính cho (1). Vậy chỉ cần thêm **một** phép nhân $(a+b)(c+d)$ là có được $ad + bc$, thay vì hai.[^gauss]

### Thuật toán Karatsuba

Cho $x, y$ có $n$ chữ số:

- Nếu $n = 1$: nhân trực tiếp.
- Tách $x = 10^{n/2} a + b$, $y = 10^{n/2} c + d$.
- Tính **đệ quy** ba tích $p_1 = ac$, $p_2 = bd$, $p_3 = (a+b)(c+d)$.[^carry]
- Tính $ad + bc = p_3 - p_1 - p_2$ (theo @gauss).
- Trả về $10^{n} p_1 + 10^{n/2}(p_3 - p_1 - p_2) + p_2$.

### Ví dụ: $5678 \times 1234$

Tách $a = 56$, $b = 78$, $c = 12$, $d = 34$.

- $p_1 = 56 \cdot 12 = 672$
- $p_2 = 78 \cdot 34 = 2652$
- $p_3 = (56 + 78)(12 + 34) = 134 \cdot 46 = 6164$
- $ad + bc = 6164 - 672 - 2652 = 2840$

$$5678 \times 1234 = 672 \cdot 10^4 + 2840 \cdot 10^2 + 2652 = 7\,006\,652$$

Kiểm tra bằng cách nhân tay cũng ra đúng $7\,006\,652$. Ở đây ta dừng sau một tầng, còn thuật toán thật sẽ tiếp tục tách $56 \cdot 12$, $78 \cdot 34$, $134 \cdot 46$ theo đúng cách đó.

## 3. Độ phức tạp

::: theorem Karatsuba 1962 {#karatsuba}
Thuật toán Karatsuba nhân hai số $n$ chữ số bằng $O(n^{\log_2 3}) \approx O(n^{1.585})$ phép tính cơ bản.
:::

::: proof
Giả sử $n$ là lũy thừa của 2.[^power] Mỗi lần gọi trên bài cỡ $n$ sinh ra 3 bài con cỡ $n/2$ và tốn thêm tối đa $cn$ phép tính cho các phép cộng, trừ, dịch chữ số, với $c$ là một hằng số. Ta có

$$T(n) \le 3\,T(n/2) + cn, \qquad T(1) = 1.$$

Vẽ cây đệ quy. Ở tầng $j$ (gốc là tầng 0) có $3^j$ bài con, mỗi bài cỡ $n/2^j$, nên phần việc ngoài đệ quy ở tầng đó tối đa là

$$3^j \cdot c \, \frac{n}{2^j} = cn \left(\frac{3}{2}\right)^j.$$

Cây có $\log_2 n + 1$ tầng. Cộng tất cả các tầng, dùng tổng cấp số nhân với công bội $3/2$:

$$T(n) \le cn \sum_{j=0}^{\log_2 n} \left(\frac{3}{2}\right)^j \le 3cn \left(\frac{3}{2}\right)^{\log_2 n} = 3c \cdot 3^{\log_2 n} = 3c \, n^{\log_2 3}.$$

Đẳng thức cuối dùng $3^{\log_2 n} = n^{\log_2 3}$.
:::

### Vì sao bớt một phép nhân lại đổi được cả số mũ?

Với cách chia 4 bài con, việc ở tầng $j$ là $cn \cdot 2^j$; với Karatsuba là $cn \cdot (3/2)^j$. Trong cả hai trường hợp, việc **tăng dần** khi đi xuống, nên tầng lá quyết định tổng. Số lá là $4^{\log_2 n} = n^2$ trong trường hợp đầu, và chỉ $3^{\log_2 n} = n^{1.585}$ với Karatsuba. Tiết kiệm một phép nhân ở mỗi nút thì cái lợi được nhân lên qua $\log_2 n$ tầng, nên mới đổi được số mũ chứ không chỉ hằng số.

### Còn nhanh hơn được nữa không?

Có. Toom và Cook tổng quát hóa ý tưởng này bằng cách chia mỗi số thành $k$ phần thay vì 2. Năm 1971, Schönhage và Strassen dùng biến đổi Fourier nhanh để đạt $O(n \log n \log\log n)$. Năm 2019, Harvey và van der Hoeven đạt $O(n \log n)$ [Harvey & van der Hoeven 2021].[^optimal]

## 4. Thực nghiệm: từ bao nhiêu chữ số thì Karatsuba thắng?

Ký hiệu $O(\cdot)$ giấu đi hằng số. Karatsuba phải trả thêm chi phí cho các phép cộng, trừ và đệ quy, nên với số nhỏ, nhân tay vẫn nhanh hơn. Câu hỏi thực tế là: **điểm giao nhau** nằm ở đâu?

**Thiết lập.** (tác giả điền) Cài cả hai thuật toán bằng Python thuần trên mảng chữ số, không dùng phép nhân số lớn có sẵn của Python. Đo với $n = 8, 16, 32, \dots, 2048$, mỗi $n$ chạy 20 lần với số ngẫu nhiên, lấy trung vị. Máy: (CPU, RAM, phiên bản Python).

**Kết quả.** (tác giả điền số đo thật)

- $n = 16$: nhân tay … ms, Karatsuba … ms
- $n = 64$: nhân tay … ms, Karatsuba … ms
- $n = 256$: nhân tay … ms, Karatsuba … ms
- $n = 1024$: nhân tay … ms, Karatsuba … ms

**Nhận xét.** (tác giả điền) Điểm giao nhau ở khoảng $n \approx$ … chữ số. Vì vậy cài đặt thực tế thường dùng Karatsuba cho số lớn và quay về nhân tay khi bài con đủ nhỏ.[^cpython]

Bản rút gọn của thuật toán (để minh hoạ, bản dùng để đo làm trên mảng chữ số):

```python
def karatsuba(x: int, y: int) -> int:
    if x < 10 or y < 10:
        return x * y                  # có 1 số chỉ 1 chữ số: nhân trực tiếp
    m = max(len(str(x)), len(str(y))) // 2
    a, b = divmod(x, 10**m)           # x = a·10^m + b
    c, d = divmod(y, 10**m)           # y = c·10^m + d
    p1 = karatsuba(a, c)
    p2 = karatsuba(b, d)
    p3 = karatsuba(a + b, c + d)
    return p1 * 10**(2 * m) + (p3 - p1 - p2) * 10**m + p2
```

Code đầy đủ và dữ liệu đo: (link GitHub).

## 5. Kết luận

Karatsuba không phát minh ra chia để trị hay đẳng thức đại số nào mới. Cái mới là ông nhận ra chỉ cần tổng $ad + bc$, và trong đệ quy, tiết kiệm một phép nhân ở mỗi bước là đủ để hạ số mũ từ 2 xuống $\log_2 3$. Bài học rộng hơn: một thuật toán quen thuộc đến đâu cũng đáng để hỏi lại xem có làm tốt hơn được không.

## Tài liệu tham khảo

- [Karatsuba & Ofman 1962] A. Karatsuba, Yu. Ofman. Multiplication of multidigit numbers on automata. *Doklady Akademii Nauk SSSR* 145(2), 293–294.
- [Karatsuba 1995] A. A. Karatsuba. The complexity of computations. *Proceedings of the Steklov Institute of Mathematics* 211, 169–183.
- [Knuth 1997] D. E. Knuth. *The Art of Computer Programming, Vol. 2: Seminumerical Algorithms*, 3rd ed., §4.3.3. Addison-Wesley.
- [Roughgarden 2017] T. Roughgarden. *Algorithms Illuminated, Part 1: The Basics*. Soundlikeyourself Publishing.
- [Harvey & van der Hoeven 2021] D. Harvey, J. van der Hoeven. Integer multiplication in time $O(n \log n)$. *Annals of Mathematics* 193(2), 563–617.

[^kolmogorov]: Theo hồi ký của chính Karatsuba [Karatsuba 1995]. Bài báo năm 1962 thật ra do Kolmogorov viết rồi gửi đăng dưới tên Karatsuba và Ofman, Karatsuba chỉ biết khi bài đã in.
[^master]: Theo định lý thợ (master theorem) với $a = 4$, $b = 2$, $d = 1$: vì $a > b^d$ nên $T(n) = \Theta(n^{\log_2 4}) = \Theta(n^2)$.
[^gauss]: Mẹo này thường được gắn với Gauss: nhân hai số phức $(a + bi)(c + di)$ chỉ bằng 3 phép nhân số thực thay vì 4.
[^carry]: $a + b$ và $c + d$ có thể có $n/2 + 1$ chữ số do nhớ. Chênh một chữ số không làm đổi kết quả phân tích ở mục 3.
[^power]: Nếu $n$ không phải lũy thừa của 2, thêm số 0 vào đầu cho tới lũy thừa của 2 gần nhất. Cách này làm $n$ tăng tối đa gấp đôi, chỉ đổi hằng số.
[^optimal]: Người ta tin $O(n \log n)$ là tối ưu cho phép nhân số nguyên, nhưng tới nay vẫn chưa ai chứng minh được.
[^cpython]: Chính CPython cũng làm vậy: trong file Objects/longobject.c, phép nhân số nguyên lớn chuyển sang Karatsuba khi số đủ dài (hằng KARATSUBA_CUTOFF).
