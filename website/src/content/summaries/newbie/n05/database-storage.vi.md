---
lessonId: "newbie-n05-database-storage"
domainId: "newbie"
moduleId: "newbie-n05"
slug: "database-storage"
title: "Cơ sở dữ liệu và lưu trữ"
locale: "vi"
version: 1
---

## Mô hình và khóa

Database chứa dữ liệu có tổ chức; DBMS quản lý đọc, ghi và ràng buộc. Mô hình quan hệ có bảng, hàng và cột; mô hình tài liệu có thể gom cấu trúc lồng nhau. Khóa chính nhận diện duy nhất một hàng và không nhận null. Khóa ngoại liên kết khóa hợp lệ ở bảng đích; muốn bắt buộc có giá trị cần quy định tương ứng.

## Quan hệ

Một khách K01 có hai đơn D10/D11: một-nhiều. Một khách có tối đa một hồ sơ cài đặt và mỗi hồ sơ chỉ thuộc một khách: một-một. Đơn có nhiều sản phẩm, sản phẩm xuất hiện ở nhiều đơn: nhiều-nhiều; Dòng đơn nối mã hai bảng, có thể kèm số lượng. Nếu mã khách bắt buộc và tham chiếu khách có thật, đơn trỏ K99 không tồn tại vi phạm tham chiếu.

## Đối chiếu

Ô chưa lưu có thể chỉ tồn tại ở trang. Bản nháp còn sau khi tải lại không chứng minh lưu ở máy chủ. Với D10, xem cùng mã ở hai màn hình trong môi trường thử, ghi mã khách thực tế và kỳ vọng; không truy cập DB khi không được cấp quyền.

## Tài liệu tham khảo

- [PostgreSQL: Ràng buộc và khóa](https://www.postgresql.org/docs/current/ddl-constraints.html)
- [MongoDB: Mô hình dữ liệu tài liệu](https://www.mongodb.com/docs/manual/data-modeling/)
