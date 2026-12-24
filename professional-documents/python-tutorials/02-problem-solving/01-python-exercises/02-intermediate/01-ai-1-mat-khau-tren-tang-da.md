---
id: ai-1-mat-khau-tren-tang-da
slug: /python-tutorials/python-exercises-intermediate/ai-1
title: "Ải 1: Mật khẩu trên tảng đá (10 điểm)"
sidebar_label: "Ải 1: Mật khẩu trên tảng đá"
sidebar_position: 1
description: "10 điểm · Xử lý chuỗi, đếm tần suất bằng dict và sắp xếp Top K (có tie-breaking)."
---

## Bối cảnh
Hiệp sĩ tỉnh giấc với hai bàn tay trắng, nhưng chàng có một trái tim không biết bỏ cuộc. Chàng nhìn quanh và thấy một thanh gươm đang kẹt cứng trong tảng đá. Lại gần hơn, chàng thấy trên tảng đá khắc một lời nguyền cũ:

> *"Rise, brave knight! Guard the SWORD; trust your heart. Rise! Never fall,brave spirit—rise,rise! Only heart,sword keep hope alive."*

Chỉ khi đọc đúng mật khẩu bị giấu trong những dòng chữ ấy, thanh gươm mới chịu bật ra.

## Đề bài
Cho một đoạn văn bản `text` và một số nguyên `k`. Hãy viết chương trình tìm **`k` từ xuất hiện nhiều nhất** trong đoạn văn:

- Không phân biệt chữ hoa / thường (ví dụ `SWORD` và `sword` tính là một).
- Bỏ qua mọi dấu câu (như `, . ! ? ; : —`).
- Nếu hai từ có số lần xuất hiện bằng nhau, xếp theo **thứ tự bảng chữ cái tăng dần**.
- Nếu `k <= 0` hoặc `text` không chứa từ nào, trả về list rỗng `[]`.
- Nếu số từ khác nhau ít hơn `k`, trả về tất cả các từ có được.

:::info Đọc đề cho kỹ
`k` là **số lượng từ** muốn lấy ra (xếp từ xuất hiện nhiều nhất xuống ít nhất), **không phải** *"các từ lặp lại đúng `k` lần"*.

Ví dụ `k = 3` nghĩa là lấy **Top 3 từ đứng đầu bảng xếp hạng**, dù từ hạng 2 hay hạng 3 chỉ xuất hiện 2 lần vẫn được lấy.
:::

## Ví dụ
**Input:**
```python
text = "Rise, brave knight! Guard the SWORD; trust your heart. Rise! Never fall,brave spirit—rise,rise! Only heart,sword keep hope alive."
k = 3
```

**Output:**
```text
[('rise', 4), ('brave', 2), ('heart', 2)]
```

*(Tần suất đầy đủ: `rise: 4`, còn `brave`, `heart`, `sword` đều bằng `2` → vì chỉ lấy `k = 3` từ đầu và xếp theo bảng chữ cái nên giữ `brave`, `heart`, bỏ `sword`. Mật khẩu rút gươm: **rise · brave · heart**!)*

## Cần ôn nhanh trước khi làm
- **Đã có trong Python Cơ Bản:** [`.lower()`](/professional-documents/python-tutorials/string), [`if / else`](/professional-documents/python-tutorials/conditions-branching), [`for`](/professional-documents/python-tutorials/loops), [`split()`, slicing `[:k]`, `sorted()`](/professional-documents/python-tutorials/lists-tuples), [`dict` (`key in dict`, `.items()`)](/professional-documents/python-tutorials/dictionaries), [`def` + `return`](/professional-documents/python-tutorials/functions).
- **2 món mới sẽ gặp trong bài này:**
  - `ch.isalnum()` (trả về `True` nếu `ch` là chữ hoặc số) và `ch.isspace()` (khoảng trắng, tab, xuống dòng).
  - `sorted(danh_sách, key=hàm)`: Python gọi `hàm` lên từng phần tử để lấy **tiêu chí so sánh**. Khi tiêu chí là tuple `(-số_lần, từ)`, Python so `số_lần` trước (dấu `-` để xếp giảm dần); hòa mới so tới `từ` tăng dần.

## Nghĩ trước khi code (bóc tách 3 bước)
Đừng lao vào viết ngay một hàm dài ngoằng. Hãy tách thử thách này thành 3 việc nhỏ độc lập:
1. **Làm sạch & tách từ:** biến chuỗi lộn xộn (chữ hoa, dấu câu dính sát nhau) thành list từ sạch.
2. **Đếm tần suất:** chọn cấu trúc nào giúp đếm nhanh? (`list` phải duyệt đi duyệt lại tìm từ, `dict` tra cứu gần như tức thời với `key = từ`, `value = số lần`).
3. **Xếp hạng & cắt lấy `[:k]`:** sắp xếp các cặp `(từ, số_lần)` theo `(-số_lần, từ)` rồi lấy tối đa `k` phần tử đầu.

## Thử sức trước khi mở lời giải
- Vì sao khi gặp dấu câu (như dấu `,` trong `fall,brave` hoặc `—` trong `spirit—rise`) ta nên thay bằng `" "` thay vì xóa hẳn thành `""`?
- Nếu nhập `text = "   !!!   "` và `k = 2` thì chuyện gì xảy ra với hàm của bạn?
- Trong câu ví dụ trên, nếu đổi `k = 100` thì có bị lỗi `IndexError` không?

<details>
<summary><strong>Xem lời giải tham khảo (2 hướng)</strong></summary>

### Hướng 1: Dễ đọc, bám sát kiến thức nền
Dùng `if / else` để đếm và viết hẳn hàm `def sort_key(item)` thay vì cú pháp tắt.

```python
def tokenize(text):
    clean = ""
    for ch in text.lower():
        if ch.isalnum() or ch.isspace():
            clean = clean + ch
        else:
            clean = clean + " "  # thay dấu câu bằng dấu cách để không dính 2 từ
    return clean.split()


def count_words(words):
    counts = {}
    for word in words:
        if word in counts:
            counts[word] = counts[word] + 1
        else:
            counts[word] = 1
    return counts


def sort_key(item):
    # item có dạng (từ, số_lần)
    return (-item[1], item[0])


def top_k_words(text, k):
    if k <= 0 or text.strip() == "":
        return []
    words = tokenize(text)
    counts = count_words(words)
    ranked = sorted(counts.items(), key=sort_key)
    return ranked[:k]


text = "Rise, brave knight! Guard the SWORD; trust your heart. Rise! Never fall,brave spirit—rise,rise! Only heart,sword keep hope alive."
print(top_k_words(text, 3))
```

```text title="Output"
[('rise', 4), ('brave', 2), ('heart', 2)]
```

:::tip Tự ngẫm một chút
Trong `tokenize`, dòng `clean = clean + ch` nằm trong vòng lặp. Vì `string` trong Python không sửa tại chỗ được, mỗi lần `+` Python phải tạo lại một chuỗi mới. Với văn bản ngắn thì không sao, nhưng với cả cuốn sách thì sẽ chậm thấy rõ.
:::

### Hướng 2: Viết gọn kiểu Pythonic (thực tế & LeetCode)
Cùng tư duy 3 bước đó, nhưng thay 3 chỗ hay dùng ngoài thực tế:
- Gom ký tự rồi `"".join(...)` (nhanh hơn `+` chuỗi liên tục).
- `counts.get(word, 0) + 1` thay cho 4 dòng `if / else`.
- `lambda item: (-item[1], item[0])` thay cho hàm phụ `sort_key` chỉ dùng đúng 1 lần.

```python
def top_k_words(text, k):
    if k <= 0 or not text.strip():
        return []

    cleaned = "".join(
        ch if ch.isalnum() or ch.isspace() else " "
        for ch in text.lower()
    )

    counts = {}
    for word in cleaned.split():
        counts[word] = counts.get(word, 0) + 1

    return sorted(counts.items(), key=lambda item: (-item[1], item[0]))[:k]


text = "Rise, brave knight! Guard the SWORD; trust your heart. Rise! Never fall,brave spirit—rise,rise! Only heart,sword keep hope alive."
print(top_k_words(text, 3))
```

```text title="Output"
[('rise', 4), ('brave', 2), ('heart', 2)]
```

### So sánh nhanh 2 hướng
| Tiêu chí | Hướng 1 (nền tảng) | Hướng 2 (Pythonic) |
|---|---|---|
| Dễ đọc cho người mới | Rất cao, nhìn là hiểu luồng | Cần quen `.get()`, `join()`, `lambda` |
| Tốc độ với văn bản rất dài | Chậm ở bước `clean + ch` | Nhanh hơn (`join` gom 1 lần) |
| Khi nào nên dùng | Khi mới tập tách bài & debug tư duy | Khi đã quen nền, viết gọn thực tế |

</details>

## Ghi chú tư duy & cầu nối lên DSA
- **Chuyện dấu câu:** Thay bằng `" "` giúp `"fall,brave"` tách đúng thành `["fall", "brave"]` thay vì dính thành `"fallbrave"`.
- **Chuyện cắt biên:** `ranked[:k]` trong Python tự dừng khi hết phần tử nên `k = 100` không bao giờ báo lỗi.
- **Nếu áp dụng cho tiếng Việt:** `split()` cắt theo khoảng trắng nên thực chất đang đếm **tiếng (âm tiết)**, không phải từ ghép (vd `"dũng khí"` thành `"dũng"`, `"khí"`), và Python so sánh chuỗi theo mã Unicode (`'đ'` đứng sau `'z'`).
- **Cầu nối lên DSA:** Với văn bản có `n` ký tự và `m` từ khác nhau, Hướng 2 chạy trong `O(n + m log m)`. Khi `m` rất lớn mà `k` nhỏ, bước sắp xếp có thể tối ưu bằng **heap** (`heapq`) hoặc bucket sort — chính là ý tưởng của bài LeetCode *Top K Frequent Elements*.

## Học tiếp cùng AI (Prompt copy-paste)
- **Khi chưa biết bắt đầu (ép mình nghĩ, không xin code):**
  > *"Tôi đang giải bài tìm top K từ xuất hiện nhiều nhất từ một đoạn văn có dấu câu (k là số lượng từ lấy ra, hòa thì xếp theo bảng chữ cái). Đừng đưa code giải sẵn; hãy đặt câu hỏi từng bước để tôi tự nghĩ ra cách làm sạch chuỗi, chọn cấu trúc dữ liệu đếm và xử lý hòa."*
- **Khi muốn hiểu sâu khác biệt giữa 2 hướng:**
  > *"Giải thích giúp tôi vì sao nối chuỗi bằng `clean = clean + ch` trong vòng lặp lại chậm hơn `''.join(...)` trong Python. Cho 1 ví dụ trực quan dễ hiểu."*
- **Khi code xong muốn soi lỗi biên:**
  > *"Đây là hàm `top_k_words` của tôi: [dán code]. Đừng viết lại toàn bộ giùm tôi; hãy đưa 4 test case dễ sai nhất (rỗng, chỉ toàn dấu câu, dấu câu dính sát chữ, trùng tần suất) và chỉ rõ code tôi vướng ở test nào."*
