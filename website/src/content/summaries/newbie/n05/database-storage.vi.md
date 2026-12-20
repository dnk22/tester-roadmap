---
lessonId: "newbie-n05-database-storage"
domainId: "newbie"
moduleId: "newbie-n05"
slug: "database-storage"
title: "Cơ sở dữ liệu và lưu trữ"
locale: "vi"
version: 1
---

## Từ khách đến hai đơn

Cơ sở dữ liệu là tập dữ liệu có tổ chức; hệ quản trị (DBMS) đọc, ghi và áp dụng ràng buộc. **Cơ sở dữ liệu quan hệ (relational database)** tổ chức dữ liệu theo bảng, dòng và cột. **Cơ sở dữ liệu hướng tài liệu (document database)** lưu bản ghi dạng tài liệu có cấu trúc; ví dụ có thể lồng các dòng hàng vào tài liệu đơn hoặc dùng mã tham chiếu.

**PK (khóa chính)** nhận diện dòng, duy nhất và không null; có thể gồm nhiều cột. **FK (khóa ngoại)** trỏ đến khóa hợp lệ ở bảng đích; bản thân FK không làm cột bắt buộc hay duy nhất.

| Khách · mã khách (PK) | Tên hiển thị |
| --------------------- | ------------ |
| K01                   | Khách thử A  |
| K02                   | Khách thử B  |

| Đơn · mã đơn (PK) | Mã khách (FK) |
| ----------------- | ------------- |
| D10               | K01           |
| D11               | K01           |
| D12               | K02           |

| Sản phẩm · mã sản phẩm (PK) | Tên      |
| --------------------------- | -------- |
| 0007                        | Bánh mè  |
| 0008                        | Bánh gạo |

| Dòng đơn · mã dòng (PK) | Mã đơn (FK) | Mã sản phẩm (FK) | Số lượng |
| ----------------------- | ----------- | ---------------- | -------- |
| L01                     | D10         | 0007             | 2        |
| L02                     | D10         | 0008             | 1        |
| L03                     | D11         | 0007             | 5        |
| L04                     | D12         | 0008             | 1        |

## Đọc hai đầu của mỗi quan hệ

- Trong mẫu này, một khách có thể có 0, 1 hoặc nhiều đơn; mỗi đơn thuộc đúng một khách.
- Mỗi đơn đã ghi có ít nhất một dòng; mỗi dòng thuộc đúng một đơn. Mỗi dòng trỏ đến đúng một sản phẩm; một sản phẩm có thể xuất hiện ở 0, 1 hoặc nhiều dòng.
- Dòng đơn là bảng nối: từ K01 tìm D10 và D11. D10 có L01/L02 cho 0007/0008; D11 có L03 cho 0007. Hai quan hệ một–nhiều qua bảng nối cho phép Đơn và Sản phẩm có quan hệ nhiều–nhiều. Số lượng 2 và 5 thuộc hai dòng cùng trỏ đến sản phẩm 0007, không thuộc bản ghi sản phẩm.
- Ví dụ một–một tùy chọn: khách có 0 hoặc 1 hồ sơ cài đặt; mỗi hồ sơ thuộc đúng một khách.

**Đọc sai lệch:** K99 không tồn tại là sai tham chiếu; thiếu mã khách khi được yêu cầu là lỗi khác. Trùng tên không vi phạm PK khi hai mã khách khác nhau. Ghi đúng mã đơn, mã khách và mốc đối chiếu. Tải lại còn nháp không chứng minh máy chủ đã lưu.

## Tài liệu tham khảo

- [PostgreSQL: Ràng buộc và khóa](https://www.postgresql.org/docs/current/ddl-constraints.html)
- [MongoDB: Mô hình dữ liệu tài liệu](https://www.mongodb.com/docs/manual/data-modeling/)
