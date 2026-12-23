---
id: bai-tap-chuoi
slug: /cpp-programming/bai-tap-chuoi
title: "(Lập Trình C) Bài tập Chuỗi kí tự"
sidebar_label: "(Lập Trình C) Bài tập Chuỗi kí tự"
sidebar_position: 12
description: "10 bài tập Chuỗi: độ dài và nguyên âm, chuẩn hóa họ tên, từ dài nhất, phân loại kí tự, chữ cái nhiều nhất, chèn chuỗi, tìm mọi vị trí chuỗi con, đảo chữ, mã Caesar, nén chuỗi"
---
---
Các bài dưới đều đọc cả dòng bằng `fgets` rồi xóa kí tự xuống dòng ở cuối, như đã nói ở bài Mảng và Chuỗi:

```c
fgets(s, MAX, stdin);
s[strcspn(s, "\n")] = '\0';
```

Bài nào ghi "không dùng `string.h`" thì tự đếm độ dài bằng vòng lặp tới `'\0'`.

---

## **I. Bài 1. Độ dài và số nguyên âm (không dùng `string.h`)**

***Đề: nhập một dòng chữ không dấu. In độ dài của dòng và số nguyên âm trong đó (a, e, i, o, u, y, tính cả chữ hoa). Không dùng `string.h`.***

***Ý tưởng:***
- Độ dài là số kí tự đứng trước `'\0'`, nên chỉ cần chạy `i` tới khi gặp `'\0'`.
- `fgets` giữ lại `'\n'` ở cuối. Không có `string.h` thì dừng đếm ở `'\n'` luôn rồi ghi `'\0'` đè lên.
- Đổi kí tự về chữ thường trước khi so, khỏi phải so cả `'A'` lẫn `'a'`. Chữ hoa từ `'A'` tới `'Z'` cộng 32 là ra chữ thường.

```c
#include <stdio.h>

#define MAX 256

int main() {
    char s[MAX];
    printf("Nhap chuoi: ");
    fgets(s, MAX, stdin);

    int len = 0, nguyenAm = 0;
    while (s[len] != '\0' && s[len] != '\n') {
        char c = s[len];
        if (c >= 'A' && c <= 'Z')
            c += 32;
        if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u' || c == 'y')
            nguyenAm++;
        len++;
    }
    s[len] = '\0';

    printf("Do dai: %d\nSo nguyen am: %d\n", len, nguyenAm);
    return 0;
}
```

***Test:***
- `Toan Ung Dung` ra độ dài `13`, nguyên âm `4` (o, a, U, u)
- Dòng trống ra độ dài `0`, nguyên âm `0`

---

## **II. Bài 2. Chuẩn hóa họ tên**

***Đề: nhập họ tên có thể gõ lộn xộn: thừa dấu cách ở đầu, ở cuối, giữa các từ, chữ hoa chữ thường lẫn lộn. In lại họ tên đã chuẩn hóa: các từ cách nhau đúng 1 dấu cách, chữ đầu mỗi từ viết hoa, còn lại viết thường. Ví dụ `"   nGUYEN   vAN    an  "` thành `"Nguyen Van An"`.***

***Ý tưởng:***
- Chép từng kí tự sang chuỗi kết quả `kq`. Gặp dấu cách thì **bỏ qua**, trừ khi đó là dấu cách đầu tiên nằm giữa 2 từ.
- Cách nhận ra "chữ đầu của một từ": kí tự khác dấu cách mà **kí tự đứng trước nó trong chuỗi gốc là dấu cách**, hoặc nó đứng ở vị trí 0.
- Trước mỗi từ mới, nếu `kq` đã có chữ thì chèn 1 dấu cách. Nhờ vậy không bao giờ có dấu cách ở đầu hay ở cuối.

```c
#include <stdio.h>
#include <string.h>
#include <ctype.h>

#define MAX 256

int main() {
    char s[MAX], kq[MAX];
    printf("Nhap ho ten: ");
    fgets(s, MAX, stdin);
    s[strcspn(s, "\n")] = '\0';

    int k = 0;
    for (int i = 0; s[i] != '\0'; i++) {
        if (s[i] == ' ')
            continue;
        int dauTu = (i == 0 || s[i - 1] == ' ');
        if (dauTu) {
            if (k > 0)
                kq[k++] = ' ';
            kq[k++] = toupper(s[i]);
        } else {
            kq[k++] = tolower(s[i]);
        }
    }
    kq[k] = '\0';

    printf("[%s]\n", kq);
    return 0;
}
```

***Test:***
- `   nGUYEN   vAN    an  ` ra `[Nguyen Van An]`
- `le` ra `[Le]`

***Lưu ý***: in chuỗi kẹp giữa `[` và `]` là mẹo để **nhìn thấy dấu cách thừa** ở đầu hay cuối, rất tiện khi kiểm tra bài chuỗi.

---

## **III. Bài 3. Đếm từ và từ dài nhất**

***Đề: nhập một câu, các từ cách nhau bởi một hay nhiều dấu cách. In số từ, từ dài nhất và độ dài của nó. Nhiều từ dài bằng nhau thì lấy từ đầu tiên.***

***Ý tưởng:***
- Một từ **bắt đầu** tại `i` khi `s[i]` khác dấu cách và (`i == 0` hoặc `s[i − 1]` là dấu cách). Đếm số chỗ bắt đầu là ra số từ, không bị nhiều dấu cách liền nhau làm đếm sai.
- Tại mỗi chỗ bắt đầu, chạy tiếp tới hết từ để đo độ dài, giữ lại vị trí bắt đầu của từ dài nhất.
- In từ dài nhất bằng `%.*s`: in đúng `dai` kí tự bắt đầu từ địa chỉ `s + viTri`, khỏi phải chép ra chuỗi mới.

```c
#include <stdio.h>
#include <string.h>

#define MAX 256

int main() {
    char s[MAX];
    printf("Nhap cau: ");
    fgets(s, MAX, stdin);
    s[strcspn(s, "\n")] = '\0';

    int soTu = 0, dai = 0, viTri = 0;
    for (int i = 0; s[i] != '\0'; i++) {
        if (s[i] != ' ' && (i == 0 || s[i - 1] == ' ')) {
            soTu++;
            int j = i;
            while (s[j] != ' ' && s[j] != '\0')
                j++;
            if (j - i > dai) {
                dai = j - i;
                viTri = i;
            }
        }
    }

    printf("So tu: %d\n", soTu);
    if (soTu > 0)
        printf("Tu dai nhat: %.*s (%d ki tu)\n", dai, s + viTri, dai);
    return 0;
}
```

***Test:***
- `hoc  lap trinh   de hieu ban chat` ra `7` từ, dài nhất `trinh` (`5` kí tự)
- `   ` (toàn dấu cách) ra `0` từ

---

## **IV. Bài 4. Phân loại kí tự**

***Đề: nhập một dòng. Đếm số chữ hoa, chữ thường, chữ số, dấu cách, và kí tự khác (dấu câu, kí hiệu).***

***Ý tưởng:*** mỗi kí tự rơi vào **đúng một** nhóm, nên dùng chuỗi `if else if`. Các hàm `isupper`, `islower`, `isdigit` trong `ctype.h` làm sẵn phần kiểm tra.

```c
#include <stdio.h>
#include <string.h>
#include <ctype.h>

#define MAX 256

int main() {
    char s[MAX];
    printf("Nhap chuoi: ");
    fgets(s, MAX, stdin);
    s[strcspn(s, "\n")] = '\0';

    int hoa = 0, thuong = 0, so = 0, cach = 0, khac = 0;
    for (int i = 0; s[i] != '\0'; i++) {
        unsigned char c = s[i];
        if (isupper(c))
            hoa++;
        else if (islower(c))
            thuong++;
        else if (isdigit(c))
            so++;
        else if (c == ' ')
            cach++;
        else
            khac++;
    }
    printf("Hoa: %d, thuong: %d, so: %d, cach: %d, khac: %d\n", hoa, thuong, so, cach, khac);
    return 0;
}
```

***Test***: `Phong B3.204, mo cua 7h30!` ra hoa `2`, thường `10`, số `7`, cách `4`, khác `3` (dấu `.`, `,` và `!`).

***Vì sao ép sang `unsigned char`?*** Các hàm trong `ctype.h` chỉ nhận giá trị từ 0 tới 255 hoặc `EOF`. Trên nhiều máy `char` là kiểu có dấu, gặp kí tự có mã trên 127 (ví dụ chữ có dấu tiếng Việt) thì thành số âm, truyền vào là lỗi.

---

## **V. Bài 5. Chữ cái xuất hiện nhiều nhất**

***Đề: nhập một dòng. Không phân biệt hoa thường, tìm chữ cái xuất hiện nhiều nhất và số lần. Hòa thì lấy chữ đứng trước trong bảng chữ cái. Dòng không có chữ cái nào thì in `Khong co chu cai`.***

***Ý tưởng:***
- Chỉ có 26 chữ cái nên dùng **mảng đếm** `dem[26]`. Chữ `c` (đã đổi về thường) ứng với ô `c − 'a'`: `'a'` vào ô 0, `'z'` vào ô 25.
- Duyệt mảng đếm từ ô 0 lên và so bằng `>`, nên khi hòa thì chữ đứng trước được giữ.

```c
#include <stdio.h>
#include <string.h>
#include <ctype.h>

#define MAX 256

int main() {
    char s[MAX];
    int dem[26] = {0};
    printf("Nhap chuoi: ");
    fgets(s, MAX, stdin);
    s[strcspn(s, "\n")] = '\0';

    for (int i = 0; s[i] != '\0'; i++) {
        unsigned char c = s[i];
        if (isalpha(c))
            dem[tolower(c) - 'a']++;
    }

    int tot = 0;
    for (int k = 1; k < 26; k++)
        if (dem[k] > dem[tot])
            tot = k;

    if (dem[tot] == 0)
        printf("Khong co chu cai\n");
    else
        printf("'%c' xuat hien %d lan\n", 'a' + tot, dem[tot]);
    return 0;
}
```

***Test:***
- `Mississippi River` ra `'i'` xuất hiện `5` lần (chữ `s` chỉ 4 lần)
- `2027 !!!` ra `Khong co chu cai`

***Ứng dụng***: đếm tần suất chữ cái là cách phá mã thay thế cổ điển. Trong văn bản tiếng Anh, chữ `e` xuất hiện nhiều nhất, nên chữ xuất hiện nhiều nhất trong bản mã nhiều khả năng là `e` đã bị thay.

---

## **VI. Bài 6. Chèn chuỗi (không dùng `string.h`)**

***Đề: nhập chuỗi `s`, chuỗi `t` và vị trí `k` (0 ≤ k ≤ độ dài của s). Chèn `t` vào `s` ngay trước kí tự thứ `k` (đếm từ 0), rồi in `s`. Không dùng `string.h`. Giả sử chuỗi kết quả không quá 255 kí tự.***

***Ý tưởng:***
- Gọi `ls`, `lt` là độ dài 2 chuỗi. Phần `s` từ vị trí `k` trở đi phải **dời sang phải** `lt` ô để chừa chỗ cho `t`.
- Dời thì phải **dời từ cuối về**, giống chèn phần tử vào mảng: dời từ `k` đi lên sẽ đè mất các kí tự chưa kịp dời. Dời cả `'\0'` ở vị trí `ls` để chuỗi mới vẫn có kí tự kết thúc.
- Dời xong thì chép `t` vào các ô từ `k` tới `k + lt − 1`.

```c
#include <stdio.h>

#define MAX 256

int doDai(char s[]) {
    int n = 0;
    while (s[n] != '\0' && s[n] != '\n')
        n++;
    s[n] = '\0';
    return n;
}

int main() {
    char s[MAX], t[MAX];
    int k;
    printf("Nhap s: ");
    fgets(s, MAX, stdin);
    printf("Nhap t: ");
    fgets(t, MAX, stdin);
    printf("Nhap k: ");
    scanf("%d", &k);

    int ls = doDai(s), lt = doDai(t);
    for (int i = ls; i >= k; i--)
        s[i + lt] = s[i];
    for (int i = 0; i < lt; i++)
        s[k + i] = t[i];

    printf("[%s]\n", s);
    return 0;
}
```

***Test:***
- `s = Toan Tin`, `t = Ung Dung `, `k = 5` ra `[Toan Ung Dung Tin]`
- `s = abc`, `t = XY`, `k = 3` ra `[abcXY]` (chèn vào cuối)

---

## **VII. Bài 7. Mọi vị trí của chuỗi con**

***Đề: nhập chuỗi `s` và chuỗi mẫu `p`. In mọi vị trí trong `s` mà `p` bắt đầu xuất hiện (tính cả những lần chồng lên nhau), và tổng số lần. Không có thì in `Khong tim thay`.***

***Ý tưởng:***
- Thử từng vị trí `i`: so lần lượt `s[i + j]` với `p[j]`. Khớp hết độ dài `p` thì ghi nhận `i`, lệch một kí tự thì bỏ vị trí này.
- Chỉ cần thử `i` tới `ls − lp`, vì xa hơn thì `p` không còn đủ chỗ.
- Ghi nhận xong vẫn thử tiếp từ `i + 1` chứ không nhảy qua cả `p`, nhờ vậy đếm được các lần chồng nhau như `"aa"` trong `"aaa"`.

```c
#include <stdio.h>
#include <string.h>

#define MAX 256

int main() {
    char s[MAX], p[MAX];
    printf("Nhap s: ");
    fgets(s, MAX, stdin);
    s[strcspn(s, "\n")] = '\0';
    printf("Nhap p: ");
    fgets(p, MAX, stdin);
    p[strcspn(p, "\n")] = '\0';

    int ls = strlen(s), lp = strlen(p), dem = 0;
    for (int i = 0; i + lp <= ls; i++) {
        int j = 0;
        while (j < lp && s[i + j] == p[j])
            j++;
        if (j == lp) {
            printf("Vi tri %d\n", i);
            dem++;
        }
    }
    if (dem == 0)
        printf("Khong tim thay\n");
    else
        printf("Tong cong %d lan\n", dem);
    return 0;
}
```

***Test:***
- `s = abababa`, `p = aba` ra vị trí `0`, `2`, `4`, tổng `3` lần
- `s = lap trinh`, `p = toan` ra `Khong tim thay`

***Lưu ý***: cách thử từng vị trí cần khoảng `ls × lp` phép so trong trường hợp xấu. Các trình soạn thảo tìm chữ trong file hàng triệu kí tự dùng thuật toán nhanh hơn như **KMP**, chỉ cần khoảng `ls + lp` phép so.

---

## **VIII. Bài 8. Đảo chữ (anagram)**

***Đề: nhập 2 chuỗi. Bỏ qua dấu cách và không phân biệt hoa thường, cho biết chuỗi này có phải là chuỗi kia đã đảo thứ tự các chữ cái không. Ví dụ `Listen` và `Silent` là đảo chữ của nhau.***

***Ý tưởng:***
- 2 chuỗi là đảo chữ khi **mỗi chữ cái xuất hiện cùng số lần** ở cả 2 bên.
- Dùng **1** mảng đếm 26 ô: chuỗi thứ nhất gặp chữ nào thì **cộng 1** vào ô đó, chuỗi thứ hai thì **trừ 1**. Cuối cùng mọi ô đều bằng 0 thì là đảo chữ.

```c
#include <stdio.h>
#include <string.h>
#include <ctype.h>

#define MAX 256

int main() {
    char a[MAX], b[MAX];
    int dem[26] = {0};
    printf("Nhap chuoi 1: ");
    fgets(a, MAX, stdin);
    printf("Nhap chuoi 2: ");
    fgets(b, MAX, stdin);

    for (int i = 0; a[i] != '\0'; i++)
        if (isalpha((unsigned char)a[i]))
            dem[tolower((unsigned char)a[i]) - 'a']++;
    for (int i = 0; b[i] != '\0'; i++)
        if (isalpha((unsigned char)b[i]))
            dem[tolower((unsigned char)b[i]) - 'a']--;

    int laDaoChu = 1;
    for (int k = 0; k < 26; k++)
        if (dem[k] != 0)
            laDaoChu = 0;

    printf(laDaoChu ? "La dao chu\n" : "Khong phai dao chu\n");
    return 0;
}
```

***Test:***
- `Listen` và `Silent` ra là đảo chữ
- `Dormitory` và `Dirty room` ra là đảo chữ
- `Toan` và `Tin` ra không phải

Ở đây không cần xóa `'\n'` vì vòng lặp chỉ đếm chữ cái, `'\n'` tự bị bỏ qua.

---

## **IX. Bài 9. Mã Caesar**

***Đề: nhập một dòng và số nguyên `k` (có thể âm). Dịch mỗi chữ cái đi `k` vị trí trong bảng chữ cái, vòng lại khi qua `z` (ví dụ `k = 3` thì `x` thành `a`). Chữ hoa vẫn là chữ hoa, chữ thường vẫn là chữ thường, kí tự khác giữ nguyên. In dòng đã mã hóa.***

***Ý tưởng:***
- Đổi chữ cái về số từ 0 tới 25: `c − 'a'` với chữ thường, `c − 'A'` với chữ hoa.
- Dịch `k` vị trí và vòng lại chính là **phép cộng theo mod 26**: `(x + k) mod 26`.
- Cẩn thận: trong C, `%` với số âm cho kết quả âm, ví dụ `-3 % 26` bằng `-3`. Nên đưa `k` về khoảng 0 tới 25 trước bằng `((k % 26) + 26) % 26`.

```c
#include <stdio.h>
#include <string.h>

#define MAX 256

int main() {
    char s[MAX];
    int k;
    printf("Nhap chuoi: ");
    fgets(s, MAX, stdin);
    s[strcspn(s, "\n")] = '\0';
    printf("Nhap k: ");
    scanf("%d", &k);

    k = ((k % 26) + 26) % 26;
    for (int i = 0; s[i] != '\0'; i++) {
        char c = s[i];
        if (c >= 'a' && c <= 'z')
            s[i] = 'a' + (c - 'a' + k) % 26;
        else if (c >= 'A' && c <= 'Z')
            s[i] = 'A' + (c - 'A' + k) % 26;
    }
    printf("%s\n", s);
    return 0;
}
```

***Test:***
- `Hello, MathAlgo!` với `k = 3` ra `Khoor, PdwkDojr!`
- `Khoor, PdwkDojr!` với `k = -3` ra lại `Hello, MathAlgo!` (giải mã là dịch ngược lại)

***Ứng dụng***: mã Caesar chỉ có 25 khóa nên thử hết trong một nốt nhạc, giờ không ai dùng để giữ bí mật nữa. Nhưng ý tưởng "biến chữ thành số rồi làm phép toán theo mod" chính là nền của các hệ mã hiện đại như RSA, học ở môn Số học và Mật mã.

---

## **X. Bài 10. Nén chuỗi**

***Đề: nhập một chuỗi chỉ gồm chữ cái. Nén bằng cách thay mỗi nhóm kí tự giống nhau liền nhau bằng kí tự đó kèm số lần lặp. Ví dụ `aaabccdddd` thành `a3b1c2d4`. Nếu chuỗi nén không ngắn hơn chuỗi gốc thì in chuỗi gốc.***

***Ý tưởng:***
- Duyệt và đếm độ dài của nhóm hiện tại. Gặp kí tự khác kí tự trước, hoặc hết chuỗi, thì ghi nhóm vừa xong vào chuỗi kết quả.
- Số lần lặp có thể nhiều chữ số (ví dụ 12), nên ghi bằng `sprintf` vào cuối chuỗi kết quả thay vì tự đổi số ra kí tự.

```c
#include <stdio.h>
#include <string.h>

#define MAX 256

int main() {
    char s[MAX], kq[2 * MAX + 1] = "";
    printf("Nhap chuoi: ");
    fgets(s, MAX, stdin);
    s[strcspn(s, "\n")] = '\0';

    int n = strlen(s), k = 0;
    for (int i = 0; i < n; ) {
        int j = i;
        while (j < n && s[j] == s[i])
            j++;
        k += sprintf(kq + k, "%c%d", s[i], j - i);
        i = j;
    }

    if (k < n)
        printf("%s\n", kq);
    else
        printf("%s\n", s);
    return 0;
}
```

***Test:***
- `aaabccdddd` ra `a3b1c2d4`
- `wwwwwwwwwwwwb` ra `w12b1`
- `abc` ra `abc` (nén thành `a1b1c1` dài hơn nên giữ nguyên)

***Ứng dụng***: cách nén này gọi là **run length encoding**, dùng trong ảnh bitmap đơn giản và bản fax, nơi có những vệt dài cùng một màu.

---

## **Bài tự luyện**

***Đề: nhập `n` (n ≤ 20) rồi `n` họ tên, mỗi tên một dòng. In danh sách theo thứ tự từ điển tăng dần, mỗi tên một dòng, đánh số thứ tự từ 1.***

<details>
<summary>Xem lời giải</summary>

```c
#include <stdio.h>
#include <string.h>

#define MAX_TEN 20
#define DAI 51

int main() {
    char ds[MAX_TEN][DAI], tam[DAI];
    int n;
    printf("Nhap n: ");
    scanf("%d", &n);
    getchar();                          // nuốt '\n' còn lại sau scanf
    for (int i = 0; i < n; i++) {
        fgets(ds[i], DAI, stdin);
        ds[i][strcspn(ds[i], "\n")] = '\0';
    }

    for (int i = 0; i < n - 1; i++)
        for (int j = 0; j < n - 1 - i; j++)
            if (strcmp(ds[j], ds[j + 1]) > 0) {
                strcpy(tam, ds[j]);
                strcpy(ds[j], ds[j + 1]);
                strcpy(ds[j + 1], tam);
            }

    for (int i = 0; i < n; i++)
        printf("%d. %s\n", i + 1, ds[i]);
    return 0;
}
```

- Sắp xếp nổi bọt y như với mảng số, chỉ khác 2 chỗ: so bằng `strcmp` thay vì `>`, và đổi chỗ bằng 3 lần `strcpy` thay vì 3 phép gán.
- Thiếu `getchar()` thì `fgets` đầu tiên đọc ngay `'\n'` mà `scanf` để lại, ra một tên rỗng.

***Test***: `4` rồi `Tran Binh`, `Le An`, `Tran An`, `Nguyen Chi` ra `1. Le An`, `2. Nguyen Chi`, `3. Tran An`, `4. Tran Binh`.

</details>
