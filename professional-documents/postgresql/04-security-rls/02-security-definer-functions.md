---
id: security-definer-functions
slug: /postgresql/security-definer-functions
title: Security Definer Function
sidebar_label: Security Definer Function
sidebar_position: 2
description: "RPC function chỉ trả về data an toàn, search_path và grant."
draft: true
---

:::note nháp
chưa viết. `draft: true` = chỉ hiện khi chạy `npm start`, trên web thật sẽ bị ẩn. viết xong bài thì xóa dòng đó đi.
:::

### cần có gì
- `security definer` vs `security invoker`
- vì sao cần `set search_path = ''` + ghi đầy đủ tên schema
- `revoke execute ... from public` rồi chỉ grant cho ai thật sự cần
- ví dụ thật từ web này: `get_public_profile` (data công khai mà không lộ user id), `record_article_view` (+1 view có giới hạn)
