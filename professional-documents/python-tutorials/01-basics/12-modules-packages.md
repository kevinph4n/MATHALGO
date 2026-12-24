---
id: modules-packages
slug: /python-tutorials/modules-packages
title: "(Lập Trình Python) Module, Package và pip"
sidebar_label: "(Lập Trình Python) Module, Package và pip"
sidebar_position: 12
description: "import, tự viết module, thư viện chuẩn, pip và môi trường ảo (virtual environment)."
draft: true
---

:::note nháp
chưa viết. `draft: true` = chỉ hiện khi chạy `npm start`, trên web thật sẽ bị ẩn. viết xong bài thì xóa dòng đó đi.
:::

### cần có gì
- `import x`, `from x import y`, `as`
- tách code ra nhiều file `.py` của mình, `if __name__ == "__main__":`
- dạo một vòng thư viện chuẩn: `math`, `random`, `datetime`, `pathlib`, `collections`, `itertools`
- `pip install`, `requirements.txt`, `venv` (link qua Hành Trang Developer: [Python Installation](/professional-documents/developer-toolkit/setup-windows/python))

### bài tập cuối bài
- một file `utils.py` có 2-3 hàm tiện ích, import vào `main.py` để dùng
- tung xúc xắc với `random`, đếm số ngày tới deadline với `datetime`
