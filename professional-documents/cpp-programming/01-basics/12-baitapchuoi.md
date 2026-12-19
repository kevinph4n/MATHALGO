---
id: bai-tap-chuoi
slug: /cpp-programming/bai-tap-chuoi
title: "(Lập Trình C) Bài tập Chuỗi kí tự"
sidebar_label: "(Lập Trình C) Bài tập Chuỗi kí tự"
sidebar_position: 12
description: "16 bài tập Chuỗi: độ dài, in ngược, đếm từ, đếm loại kí tự, sao chép, kí tự nhiều nhất, trích chuỗi con, tìm chuỗi con, từ ngắn/dài nhất, đảo hoa thường, đếm từ, lọc chữ cái, nối chuỗi, tách từ, đếm kí tự, sắp xếp chuỗi"
---
---
## **Lời giải bài tập về nhà (Bài tập Mảng)**

***Đề: nhập mảng n số nguyên và số x. Xóa hết các phần tử bằng x rồi in mảng còn lại.***

```c
#include <stdio.h>

int main() {
    int a[100], n, x, k = 0;

    printf("Nhap so phan tu n: ");
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        printf("a[%d] = ", i);
        scanf("%d", &a[i]);
    }
    printf("Nhap x can xoa: ");
    scanf("%d", &x);

    for (int i = 0; i < n; i++) {
        if (a[i] != x) {
            a[k] = a[i];
            k++;
        }
    }
    n = k;

    printf("Mang sau khi xoa: ");
    for (int i = 0; i < n; i++)
        printf("%d ", a[i]);
    printf("\n");
    return 0;
}
```

***test:*** 1 5 2 5 5 3, x = 5 ra 1 2 3.

- **`i`** đi đọc từng phần tử, **`k`** là chỗ để ghi phần tử được giữ lại. Duyệt hết thì **`k`** chính là số phần tử mới.
- Xài kiểu "gặp x thì dồn cả mảng sang trái" như mục I bài Mảng cũng được, nhưng phải lồng 2 vòng lặp và dễ sót khi có 2 số x đứng liền nhau.

---

- 16 bài tập cho phần Chuỗi kí tự. Bài nào có thuật toán hay thì có thêm **Cách 2**.
- Bài nào cũng nhập bằng **`fgets`** rồi xóa **`'\n'`**. Bài nào đề cấm **`string.h`** (1, 7, 13) thì xóa **`'\n'`** bằng vòng lặp tay.
- Code bên dưới ẩn dòng **`#define _CRT_SECURE_NO_WARNINGS`** cho gọn.

---

## **I. Bài 1. Độ dài chuỗi không dùng `string.h`**

***Đề: ví dụ "Hello" ra 5.***

***Ý tưởng:*** đếm từ đầu cho tới khi gặp **`'\0'`** (hoặc **`'\n'`** do fgets để lại). Hàm **`strlen`** bên trong cũng làm y vậy.

```c
#include <stdio.h>

int main() {
    char s[256];
    int length = 0;

    printf("Nhap chuoi: ");
    fgets(s, 256, stdin);

    while (s[length] != '\0' && s[length] != '\n')
        length++;

    printf("Do dai cua chuoi la: %d\n", length);
    return 0;
}
```

---

## **II. Bài 2. In các kí tự theo thứ tự ngược**

***Đề: ví dụ "Hello" ra o l l e H.***

***Ý tưởng:*** cho chỉ mục chạy từ **`strlen(s) - 1`** lùi về 0.

```c
#include <stdio.h>
#include <string.h>

int main() {
    char s[256];

    printf("Nhap chuoi: ");
    fgets(s, 256, stdin);
    s[strcspn(s, "\n")] = '\0';

    printf("Cac ky tu cua chuoi dao nguoc la: ");
    for (int i = strlen(s) - 1; i >= 0; i--)
        printf("%c ", s[i]);
    printf("\n");
    return 0;
}
```

---

## **III. Bài 3. Đếm số từ**

***Đề: ví dụ "Hello world" ra 2.***

***Ý tưởng:*** đếm **chỗ bắt đầu của từ**: kí tự không phải dấu cách mà **đứng đầu chuỗi** hoặc **ngay sau một dấu cách**. Cách này đúng cả khi có nhiều dấu cách liền nhau hay dấu cách ở đầu/cuối.

```c
#include <stdio.h>
#include <string.h>

int main() {
    char s[256];
    int count = 0;

    printf("Nhap chuoi: ");
    fgets(s, 256, stdin);
    s[strcspn(s, "\n")] = '\0';

    for (int i = 0; s[i] != '\0'; i++)
        if (s[i] != ' ' && (i == 0 || s[i - 1] == ' '))
            count++;

    printf("Tong so tu trong chuoi la: %d\n", count);
    return 0;
}
```

***test:*** "Hello world" ra 2; "  Hello   big world  " ra 3.

***Lưu ý***: kiểu "đếm số dấu cách rồi cộng 1" sẽ sai khi có 2 dấu cách liền nhau hoặc dấu cách ở đầu/cuối. Bẫy này hay bị bắt lắm.

---

## **IV. Bài 4. Đếm chữ cái, chữ số, kí tự đặc biệt**

***Đề: ví dụ "227 Nguyen Van Cu, Q. 5" ra 12 chữ cái, 4 chữ số, 7 kí tự đặc biệt.***

***Ý tưởng:*** bậc thang 3 nhánh: **`isalpha`** là chữ cái, **`isdigit`** là chữ số, còn lại là đặc biệt.

```c
#include <stdio.h>
#include <string.h>
#include <ctype.h>

int main() {
    char s[256];
    int letters = 0, digits = 0, specials = 0;

    printf("Nhap chuoi: ");
    fgets(s, 256, stdin);
    s[strcspn(s, "\n")] = '\0';

    for (int i = 0; s[i] != '\0'; i++) {
        if (isalpha(s[i]))
            letters++;
        else if (isdigit(s[i]))
            digits++;
        else
            specials++;
    }

    printf("So chu cai trong chuoi la: %d\n", letters);
    printf("So chu so trong chuoi la: %d\n", digits);
    printf("So ky tu dac biet trong chuoi la: %d\n", specials);
    return 0;
}
```

***cách hiểu***: theo ví dụ thì **dấu cách cũng tính là kí tự đặc biệt** (5 dấu cách + dấu phẩy + dấu chấm = 7). Muốn bỏ dấu cách ra thì thêm nhánh **`else if (s[i] != ' ')`**.

---

## **V. Bài 5. Sao chép chuỗi**

***Đề: chép chuỗi sang chuỗi khác, in cả hai và số kí tự đã chép.***

***Ý tưởng:*** chép từng kí tự tới khi gặp **`'\0'`**, rồi **tự đặt `'\0'`** cho chuỗi đích. Biến **`i`** sau vòng lặp chính là số kí tự đã chép.

```c
#include <stdio.h>
#include <string.h>

int main() {
    char s1[256], s2[256];
    int i = 0;

    printf("Nhap chuoi: ");
    fgets(s1, 256, stdin);
    s1[strcspn(s1, "\n")] = '\0';

    while (s1[i] != '\0') {
        s2[i] = s1[i];
        i++;
    }
    s2[i] = '\0';

    printf("Chuoi thu nhat la: %s\n", s1);
    printf("Chuoi thu hai la: %s\n", s2);
    printf("So ky tu duoc sao chep: %d\n", i);
    return 0;
}
```

***Lưu ý***: quên **`s2[i] = '\0';`** thì s2 không biết hết ở đâu, in ra kèm rác. Dùng thư viện thì chỉ cần **`strcpy(s2, s1);`**.

---

## **VI. Bài 6. Kí tự xuất hiện nhiều nhất**

***Đề: ví dụ "Hello world" thì 'l' xuất hiện nhiều nhất, 3 lần.***

***Ý tưởng:*** với mỗi kí tự (bỏ qua dấu cách bằng **`continue`**), đếm số lần nó xuất hiện trong cả chuỗi, giữ lại kí tự đếm được nhiều nhất.

```c
#include <stdio.h>
#include <string.h>

int main() {
    char s[256], best = 0;
    int bestCount = 0;

    printf("Nhap chuoi: ");
    fgets(s, 256, stdin);
    s[strcspn(s, "\n")] = '\0';

    for (int i = 0; s[i] != '\0'; i++) {
        if (s[i] == ' ')
            continue;
        int count = 0;
        for (int j = 0; s[j] != '\0'; j++)
            if (s[j] == s[i])
                count++;
        if (count > bestCount) {
            bestCount = count;
            best = s[i];
        }
    }

    printf("Tan suat xuat hien cao nhat cua ky tu '%c' la: %d\n", best, bestCount);
    return 0;
}
```

### **Cách 2. Mảng đếm**

- Cách 1 có **2 vòng lặp lồng**, chuỗi dài n thì phải so **n²** lần.
- Cách 2 duyệt chuỗi **1 lần** để đếm vào **`count[256]`**, rồi tìm ô lớn nhất. Đây cũng là nền của thuật toán **counting sort**.

```c
#include <stdio.h>
#include <string.h>

int main() {
    char s[256];
    int count[256] = {0};
    int best = 0;

    printf("Nhap chuoi: ");
    fgets(s, 256, stdin);
    s[strcspn(s, "\n")] = '\0';

    for (int i = 0; s[i] != '\0'; i++)
        if (s[i] != ' ')
            count[(unsigned char)s[i]]++;

    for (int c = 1; c < 256; c++)
        if (count[c] > count[best])
            best = c;

    printf("Tan suat xuat hien cao nhat cua ky tu '%c' la: %d\n", best, count[best]);
    return 0;
}
```

---

## **VII. Bài 7. Trích chuỗi con không dùng `string.h`**

***Đề: ví dụ "Dai hoc Khoa hoc tu nhien", vị trí 8, độ dài 4 ra "Khoa".***

***Ý tưởng:*** chép **`s[start + i]`** sang **`sub[i]`** với i từ 0 tới length − 1, đụng cuối chuỗi thì dừng sớm. Xong đặt **`'\0'`**.

```c
#include <stdio.h>

int main() {
    char s[256], sub[256];
    int start, length, n = 0, i;

    printf("Nhap chuoi: ");
    fgets(s, 256, stdin);
    while (s[n] != '\0' && s[n] != '\n')
        n++;
    s[n] = '\0';

    printf("Nhap vi tri bat dau: ");
    scanf("%d", &start);
    printf("Nhap do dai chuoi con: ");
    scanf("%d", &length);

    if (start < 0 || start >= n) {
        printf("Vi tri bat dau khong hop le\n");
        return 0;
    }

    for (i = 0; i < length && s[start + i] != '\0'; i++)
        sub[i] = s[start + i];
    sub[i] = '\0';

    printf("Chuoi con lay ra tu chuoi la: %s\n", sub);
    return 0;
}
```

***Lưu ý***: theo ví dụ, vị trí 8 là chữ **'K'**, tức vị trí **đếm từ 0**.

---

## **VIII. Bài 8. Kiểm tra chuỗi con có tồn tại**

***Đề: ví dụ "Co so lap trinh", tìm "Toan" thì không có.***

***Ý tưởng:*** **so khớp trực tiếp (brute force)**: đặt chuỗi con lên từng vị trí i của chuỗi lớn, so lần lượt từng kí tự. Khớp đủ m kí tự là tìm thấy.

```c
#include <stdio.h>
#include <string.h>

int main() {
    char s[256], sub[256];
    int n, m, found = 0;

    printf("Nhap chuoi: ");
    fgets(s, 256, stdin);
    s[strcspn(s, "\n")] = '\0';
    printf("Nhap chuoi con can tim: ");
    fgets(sub, 256, stdin);
    sub[strcspn(sub, "\n")] = '\0';

    n = strlen(s);
    m = strlen(sub);
    for (int i = 0; i + m <= n && !found; i++) {
        int j = 0;
        while (j < m && s[i + j] == sub[j])
            j++;
        if (j == m)
            found = 1;
    }

    if (found)
        printf("Chuoi con ton tai trong chuoi.\n");
    else
        printf("Chuoi con khong ton tai trong chuoi.\n");
    return 0;
}
```

***test:*** tìm "Toan" ra không tồn tại; tìm "lap" ra tồn tại.

- **`i + m <= n`**: chỉ thử ở những vị trí mà chuỗi con **còn đủ chỗ**.

***Có thể bạn không biết...***: chuỗi rất dài thì có thuật toán nhanh hơn tên **KMP (Knuth–Morris–Pratt)**, ngoài phạm vi môn, biết tên là được.

### **Cách 2. Dùng `strstr`**

- Đề không cấm **`string.h`** thì 1 dòng là xong: **`strstr(s, sub)`** ra **`NULL`** nếu không tìm thấy.

```c
#include <stdio.h>
#include <string.h>

int main() {
    char s[256], sub[256];

    printf("Nhap chuoi: ");
    fgets(s, 256, stdin);
    s[strcspn(s, "\n")] = '\0';
    printf("Nhap chuoi con can tim: ");
    fgets(sub, 256, stdin);
    sub[strcspn(sub, "\n")] = '\0';

    if (strstr(s, sub) != NULL)
        printf("Chuoi con ton tai trong chuoi.\n");
    else
        printf("Chuoi con khong ton tai trong chuoi.\n");
    return 0;
}
```

---

## **IX. Bài 9. Từ ngắn nhất và dài nhất**

***Đề: ví dụ "This is a string with smallest and largest word" thì ngắn nhất là "a", dài nhất là "smallest".***

***Ý tưởng:*** tách từ bằng **`strtok`**, so độ dài từng từ với từ ngắn nhất/dài nhất hiện có, cập nhật bằng **`strcpy`**.

```c
#include <stdio.h>
#include <string.h>

int main() {
    char s[256], shortest[256] = "", longest[256] = "";
    char *word;

    printf("Nhap chuoi: ");
    fgets(s, 256, stdin);
    s[strcspn(s, "\n")] = '\0';

    word = strtok(s, " ");
    while (word != NULL) {
        if (strlen(shortest) == 0 || strlen(word) < strlen(shortest))
            strcpy(shortest, word);
        if (strlen(word) > strlen(longest))
            strcpy(longest, word);
        word = strtok(NULL, " ");
    }

    printf("Tu ngan nhat: \"%s\"\n", shortest);
    printf("Tu dai nhat: \"%s\"\n", longest);
    return 0;
}
```

***cách hiểu***: **`strtok(s, " ")`** lần đầu trả về từ đầu tiên, mấy lần sau gọi **`strtok(NULL, " ")`** để lấy từ tiếp theo, hết từ thì ra **`NULL`**. Có nhiều từ dài bằng nhau thì giữ từ **xuất hiện trước**.

---

## **X. Bài 10. Đảo chữ hoa và chữ thường**

***Đề: ví dụ "This Is A Test String." thành "tHIS iS a tEST sTRING."***

***Ý tưởng:*** chữ thường thì **`toupper`**, chữ hoa thì **`tolower`**, còn lại để nguyên.

```c
#include <stdio.h>
#include <string.h>
#include <ctype.h>

int main() {
    char s[256];

    printf("Nhap chuoi: ");
    fgets(s, 256, stdin);
    s[strcspn(s, "\n")] = '\0';
    printf("Cau da cho la: %s\n", s);

    for (int i = 0; s[i] != '\0'; i++) {
        if (islower(s[i]))
            s[i] = toupper(s[i]);
        else if (isupper(s[i]))
            s[i] = tolower(s[i]);
    }
    printf("Sau khi thay doi chu hoa chu thuong, chuoi la: %s\n", s);
    return 0;
}
```

---

## **XI. Bài 11. Số lần một từ xuất hiện**

***Đề: ví dụ "The string where the word the present more than once.", từ "the" xuất hiện 3 lần.***

***Ý tưởng:*** đưa cả chuỗi và từ cần tìm về **chữ thường** (để "The" cũng được đếm), tách từ bằng **`strtok`** với các dấu **`" .,!?"`**, rồi so từng từ bằng **`strcmp`**.

```c
#include <stdio.h>
#include <string.h>
#include <ctype.h>

int main() {
    char s[256], w[64];
    char *word;
    int count = 0;

    printf("Nhap chuoi: ");
    fgets(s, 256, stdin);
    s[strcspn(s, "\n")] = '\0';
    printf("Nhap tu can dem: ");
    fgets(w, 64, stdin);
    w[strcspn(w, "\n")] = '\0';

    for (int i = 0; s[i] != '\0'; i++)
        s[i] = tolower(s[i]);
    for (int i = 0; w[i] != '\0'; i++)
        w[i] = tolower(w[i]);

    word = strtok(s, " .,!?");
    while (word != NULL) {
        if (strcmp(word, w) == 0)
            count++;
        word = strtok(NULL, " .,!?");
    }

    printf("Tan suat xuat hien cua tu \"%s\" la: %d\n", w, count);
    return 0;
}
```

***tại sao không dùng `strstr` để đếm?*** **`strstr`** tìm cả chuỗi con **nằm trong từ khác**: "the" có trong "there", "other"..., đếm dư liền. Tách ra từng từ rồi so **nguyên từ** mới đúng.

---

## **XII. Bài 12. Chỉ giữ lại chữ cái**

***Đề: ví dụ "227 Nguyen Van Cu, Q. 5" thành "Nguyen Van Cu Q".***

***Ý tưởng:***

- Ghép sang chuỗi mới **`t`**: gặp chữ cái thì chép.
- Gặp dấu cách thì chỉ chép khi **t đã có chữ** và **kí tự cuối của t chưa phải dấu cách** (khỏi bị cách ở đầu hay cách đôi).
- Cuối cùng bỏ dấu cách thừa ở cuối rồi đặt **`'\0'`**.

```c
#include <stdio.h>
#include <string.h>
#include <ctype.h>

int main() {
    char s[256], t[256];
    int k = 0;

    printf("Nhap chuoi: ");
    fgets(s, 256, stdin);
    s[strcspn(s, "\n")] = '\0';

    for (int i = 0; s[i] != '\0'; i++) {
        if (isalpha(s[i])) {
            t[k] = s[i];
            k++;
        } else if (s[i] == ' ' && k > 0 && t[k - 1] != ' ') {
            t[k] = ' ';
            k++;
        }
    }
    if (k > 0 && t[k - 1] == ' ')
        k--;
    t[k] = '\0';

    printf("Chuoi sau khi loai bo: %s\n", t);
    return 0;
}
```

***cách hiểu***: "xóa mọi kí tự trừ chữ cái" thì đúng ra phải là "NguyenVanCuQ", nhưng ví dụ của đề **giữ dấu cách** giữa các từ nên làm theo ví dụ. Muốn bỏ hết dấu cách thì xóa nhánh **`else if`**.

---

## **XIII. Bài 13. Nối 2 chuỗi không dùng `string.h`**

***Đề: ví dụ "This is string one." và "This is string two." thành "This is string one. This is string two."***

***Ý tưởng:*** tìm cuối chuỗi 1, thêm một dấu cách, chép tiếp từng kí tự của chuỗi 2 vào sau, xong đặt **`'\0'`**. Mảng **`s1`** khai báo **đủ lớn** (512) để chứa cả hai.

```c
#include <stdio.h>

int main() {
    char s1[512], s2[256];
    int i = 0, j = 0;

    printf("Nhap chuoi thu nhat: ");
    fgets(s1, 256, stdin);
    printf("Nhap chuoi thu hai: ");
    fgets(s2, 256, stdin);

    while (s1[i] != '\0' && s1[i] != '\n')
        i++;
    s1[i] = ' ';
    i++;
    while (s2[j] != '\0' && s2[j] != '\n') {
        s1[i] = s2[j];
        i++;
        j++;
    }
    s1[i] = '\0';

    printf("Sau khi ket hop chuoi la: %s\n", s1);
    return 0;
}
```

***Lưu ý***: ví dụ có dấu cách giữa 2 chuỗi nên code thêm 1 dấu cách. **`strcat`** của thư viện **không tự thêm dấu cách** đâu.

---

## **XIV. Bài 14. Tách chuỗi thành các từ**

***Đề: ví dụ "This is a test string" thì in mỗi từ một dòng.***

***Ý tưởng:*** bài mẫu của **`strtok`**: lấy từ đầu bằng **`strtok(s, " ")`**, rồi gọi **`strtok(NULL, " ")`** tới khi ra **`NULL`**.

```c
#include <stdio.h>
#include <string.h>

int main() {
    char s[256];
    char *word;

    printf("Nhap chuoi: ");
    fgets(s, 256, stdin);
    s[strcspn(s, "\n")] = '\0';

    printf("Tu sau khi tach boi khoang trang la:\n");
    word = strtok(s, " ");
    while (word != NULL) {
        printf("%s\n", word);
        word = strtok(NULL, " ");
    }
    return 0;
}
```

---

## **XV. Bài 15. Đếm từng kí tự**

***Đề: ví dụ "Hello" ra H 1, e 1, l 2, o 1.***

***Ý tưởng:*** y chang Mảng bài 5: với mỗi kí tự, nếu **chưa gặp ở phía trước** thì đếm số lần xuất hiện rồi in. Nhờ vậy giữ đúng thứ tự xuất hiện như ví dụ.

```c
#include <stdio.h>
#include <string.h>

int main() {
    char s[256];

    printf("Nhap chuoi: ");
    fgets(s, 256, stdin);
    s[strcspn(s, "\n")] = '\0';

    printf("So luong cua moi ky tu trong chuoi la:\n");
    for (int i = 0; s[i] != '\0'; i++) {
        int seen = 0;
        for (int j = 0; j < i; j++)
            if (s[j] == s[i])
                seen = 1;
        if (!seen) {
            int count = 0;
            for (int j = i; s[j] != '\0'; j++)
                if (s[j] == s[i])
                    count++;
            printf("%c %d\n", s[i], count);
        }
    }
    return 0;
}
```

---

## **XVI. Bài 16. Nhập nhiều chuỗi và sắp xếp tăng dần**

***Đề: ví dụ nhập "one", "three", "two" thì in ra "one two three".***

***Ý tưởng:*** lưu các chuỗi vào **mảng các chuỗi `list[20][100]`**, sắp xếp bằng **bubble sort**: so 2 chuỗi liền kề, sai thứ tự thì đổi chỗ bằng **`strcpy`** qua biến tạm.

```c
#include <stdio.h>
#include <string.h>

int main() {
    char list[20][100], temp[100];
    int n;

    printf("Nhap so chuoi n: ");
    scanf("%d", &n);
    getchar();
    for (int i = 0; i < n; i++) {
        printf("Chuoi thu %d: ", i + 1);
        fgets(list[i], 100, stdin);
        list[i][strcspn(list[i], "\n")] = '\0';
    }

    for (int i = 0; i < n - 1; i++)
        for (int j = 0; j < n - 1 - i; j++)
            if (strlen(list[j]) > strlen(list[j + 1])) {
                strcpy(temp, list[j]);
                strcpy(list[j], list[j + 1]);
                strcpy(list[j + 1], temp);
            }

    for (int i = 0; i < n; i++)
        printf("%s ", list[i]);
    printf("\n");
    return 0;
}
```

***Lưu ý***:

- **"Tăng dần" theo cái gì?** xếp theo từ điển thì phải ra "one three two" (vì 'h' đứng trước 'w'). Ví dụ ra "one two three" tức là đang xếp theo **độ dài**, nên code so **`strlen`**. Thầy muốn theo từ điển thì đổi điều kiện thành **`strcmp(list[j], list[j + 1]) > 0`**.
- Nhớ **`getchar()`** sau **`scanf("%d")`**, không thì **`fgets`** đầu tiên đọc ra chuỗi rỗng.

---

## **Bài tập về nhà**

***Đề: nhập một chuỗi, kiểm tra nó có phải chuỗi đối xứng (palindrome) không, bỏ qua dấu cách và không phân biệt hoa thường. Ví dụ "Never odd or even" là đối xứng.***

- Gợi ý: dùng 2 chỉ mục, một chạy từ đầu, một chạy từ cuối, gặp dấu cách thì bỏ qua.
- Lời giải nằm ở đầu bài [Con trỏ và Mảng](./13-contro.md).
