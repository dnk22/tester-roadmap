---
lessonId: "newbie-n05-data-formats"
domainId: "newbie"
moduleId: "newbie-n05"
slug: "data-formats"
title: "Các định dạng dữ liệu phổ biến"
locale: "vi"
version: 1
---

## Một bản ghi ở ba định dạng

**JSON** thường gặp ở API. Đối tượng chứa các cặp tên–giá trị; chuỗi, số và boolean có kiểu riêng.

```json
{ "code": "0007", "name": "Bánh mè, nhỏ", "stock": 0, "active": false }
```

**XML** thường gặp ở tài liệu có cấu trúc. `code` là thuộc tính; `name`, `stock`, `active` là phần tử con; ứng dụng đọc phần chữ theo hợp đồng.

```xml
<product code="0007">
  <name>Bánh mè, nhỏ</name>
  <stock>0</stock>
  <active>false</active>
</product>
```

**CSV** thường dùng để nhập/xuất bảng. Đây là một dòng tiêu đề và một dòng dữ liệu. Dấu nháy kép giữ dấu phẩy của tên trong cùng một ô.

```csv
code,name,stock,active
0007,"Bánh mè, nhỏ",0,false
```

## Đối chiếu cách đọc

Hợp đồng của mẫu: mã chuỗi 0007, tên giữ nguyên dấu, tồn kho số 0, cờ boolean false. CSV/XML không tự có kiểu như JSON; đặt mã CSV trong dấu nháy không đảm bảo bảng tính giữ số 0 đầu. So văn bản gốc với giá trị đã đọc: tên bung thành hai ô là lỗi cấu trúc; thiếu `active` không phải `false`; chữ lệch dấu cần kiểm tra cách giải mã ký tự.

## Tài liệu tham khảo

- [RFC 8259: Cấu trúc JSON](https://www.rfc-editor.org/rfc/rfc8259.html)
- [XML 1.0: Phần tử và thuộc tính](https://www.w3.org/TR/xml/)
- [RFC 4180: Quy ước CSV phổ biến](https://www.rfc-editor.org/rfc/rfc4180.html)
