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

Cơ sở dữ liệu là tập dữ liệu có tổ chức; hệ quản trị (DBMS) đọc, ghi và áp dụng ràng buộc. Mô hình quan hệ dùng bảng/dòng/cột; tài liệu có thể lồng dòng trong đơn hoặc dùng tham chiếu.

PK (khóa chính) nhận diện dòng, duy nhất và không null; có thể gồm nhiều cột. FK (khóa ngoại) trỏ đến khóa hợp lệ của bảng đích. FK không ngầm bắt buộc hay duy nhất.

**Khách (PK):** K01, K02. **Đơn (PK mã đơn / FK mã khách):** D10/K01, D11/K01, D12/K02. **Sản phẩm (PK):** 0007 Bánh mè, 0008 Bánh gạo.

| Mã dòng PK | Mã đơn FK | Mã SP FK | Số lượng |
| ---------- | --------- | -------- | -------- |
| L01        | D10       | 0007     | 2        |
| L02        | D10       | 0008     | 1        |
| L03        | D11       | 0007     | 5        |
| L04        | D12       | 0008     | 1        |

Từ K01 tìm được D10 và D11. D10 có dòng L01/L02 cho sản phẩm 0007/0008. Mã 0007 cũng ở D11: 2 và 5 thuộc hai dòng khác nhau, không thuộc bản ghi sản phẩm. Dòng đơn nối Đơn và Sản phẩm ở quan hệ nhiều-nhiều qua hai liên kết một-nhiều. Ví dụ một-một: khách có 0 hoặc 1 hồ sơ cài đặt; mỗi hồ sơ thuộc một khách.

**Đọc sai lệch:** K99 không tồn tại là sai tham chiếu; thiếu mã bắt buộc là lỗi khác. Trùng tên không vi phạm PK khi khác mã. Ghi đúng mã đơn, mã khách và mốc giữa hai màn hình. Tải lại còn nháp không chứng minh máy chủ đã lưu.

## Tài liệu tham khảo

- [PostgreSQL: Ràng buộc và khóa](https://www.postgresql.org/docs/current/ddl-constraints.html)
- [MongoDB: Mô hình dữ liệu tài liệu](https://www.mongodb.com/docs/manual/data-modeling/)
