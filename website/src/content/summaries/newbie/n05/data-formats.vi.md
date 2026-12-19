---
lessonId: "newbie-n05-data-formats"
domainId: "newbie"
moduleId: "newbie-n05"
slug: "data-formats"
title: "Các định dạng dữ liệu phổ biến"
locale: "vi"
version: 1
---

## Ba cách đọc

JSON: đối tượng chứa cặp tên/giá trị, mảng chứa danh sách; `"0007"` là chuỗi, `0` là số, `false` là boolean. XML: thẻ tạo phần tử, `code="0007"` trong thẻ mở là thuộc tính; chữ trong phần tử có cách diễn giải do hợp đồng quy định. CSV: bản ghi theo dòng và trường theo cột; dòng tiêu đề có thể có hoặc không.

## Một mẫu để tự đối chiếu

Tiêu đề CSV là `code,name,stock,active`, dòng dữ liệu là `0007,"Bánh mè, nhỏ",0,false`. Dấu nháy giữ tên có dấu phẩy trong một ô. Cùng mẫu ở JSON hoặc XML phải đọc được mã 0007, tên có dấu, tồn kho 0 và cờ false theo ánh xạ đã định.

## Khi thấy sai

Kiểm tra tệp gốc rồi đối chiếu màn nhập; bảng tính có thể tự đổi 0007 thành 7. Phân biệt thiếu trường với giá trị false, lệch cột với sai giá trị, và lỗi hiển thị chữ có dấu với lỗi nội dung gốc. Ghi mã bản ghi và cách đọc, không chỉ chụp màn hình.

## Tài liệu tham khảo

- [RFC 8259: Cấu trúc JSON](https://www.rfc-editor.org/rfc/rfc8259.html)
- [XML 1.0: Phần tử và thuộc tính](https://www.w3.org/TR/xml/)
- [RFC 4180: Quy ước CSV phổ biến](https://www.rfc-editor.org/rfc/rfc4180.html)
