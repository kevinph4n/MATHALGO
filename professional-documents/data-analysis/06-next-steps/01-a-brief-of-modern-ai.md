---
id: A-Brief-Of-Modern-AI
slug: /data-analysis/A-Brief-Of-Modern-AI
title: Sơ Lược về AI Hiện Đại
sidebar_label: Sơ Lược về AI Hiện Đại
sidebar_position: 1
description: "AI vs ML vs DL, feature và target, và hai loại machine learning chính."
---

# Trí Tuệ Nhân Tạo & Học Máy

### Sự khác biệt giữa AI - ML - DL là gì?

**Trí tuệ nhân tạo (AI) bao trùm Học máy (ML), và Học máy bao trùm Học sâu (DL).**

- **AI (Trí tuệ nhân tạo):** Liên quan đến các hệ thống có khả năng nhận thức, quan sát và mô phỏng trí thông minh của con người.
- **ML (Học máy):** Tập trung nhiều hơn vào các thuật toán. Máy tính tự học hỏi và tìm ra quy luật từ tập dữ liệu lớn (huge dataset) để đưa ra dự đoán, thay vì được lập trình cứng cho từng tình huống.
- **DL (Học sâu):** Là một nhánh chuyên sâu của ML, dựa trên mạng nơ-ron nhân tạo (neural networks) nhiều lớp, dùng để giải quyết các bài toán cực kỳ phức tạp và cần lượng dữ liệu khổng lồ.

### Feature và Target là gì?

**Features (Đặc trưng) giống như các thuộc tính của dữ liệu**

| sepal length | sepal width | petal length | petal width | species |
| :---: | :---: | :---: | :---: | :---: |
| 6.7 | 3.0 | 5.2 | 2.3 | virginica |
| 6.4 | 2.8 | 5.6 | 2.1 | virginica |
| 4.6 | 3.4 | 1.4 | 0.3 | setosa |
| 6.9 | 3.1 | 4.9 | 1.5 | versicolor |
| 4.4 | 2.9 | 1.4 | 0.2 | setosa |

- **Features (Các thuộc tính của dữ liệu):** Bao gồm `sepal length` (chiều dài đài hoa), `sepal width` (chiều rộng đài hoa), `petal length` (chiều dài cánh hoa), `petal width` (chiều rộng cánh hoa).

**Target (Mục tiêu) là cột mà chúng ta muốn dự đoán**

- **Target (Cột cần dự đoán):** Cột `species` (loài hoa).

> **Ý tưởng cốt lõi:** Chúng ta sẽ sử dụng 4 đặc trưng (chiều dài đài hoa, chiều rộng đài hoa, chiều dài cánh hoa, chiều rộng cánh hoa) để dự đoán xem đó là loài hoa (species) nào.

### Hai loại Machine Learning (Học máy)

| | Tập dữ liệu (Dataset) | Mục tiêu (Goal) | Ví dụ (Example) |
| :--- | :--- | :--- | :--- |
| **Học có giám sát**<br />*(Supervised Learning)* | Có cột Mục tiêu<br />*(Has a Target Column)* | Đưa ra dự đoán<br />*(Make Predictions)* | Phát hiện gian lận<br />*(Fraud Detection)* |
| **Học không giám sát**<br />*(Unsupervised Learning)* | **Không** có cột Mục tiêu<br />*(Does not have a Target Column)* | Tìm cấu trúc ẩn trong dữ liệu<br />*(Find Structure in the Data)* | Phân khúc khách hàng<br />*(Customer Segmentation)* |

**Ghi chú:**
- Trong học không giám sát, không có đáp án đúng hay sai tuyệt đối cho trước.
- **Ví dụ về Phân khúc khách hàng:** Giả sử ngân hàng có một tập dữ liệu gồm 10.000 khách hàng. Thuật toán học không giám sát sẽ tự học cách nhận diện những khách hàng có chung các thuộc tính tương đồng, sau đó phân nhóm họ lại thành từng danh mục cụ thể.
