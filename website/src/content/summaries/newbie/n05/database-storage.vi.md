---
lessonId: "newbie-n05-database-storage"
domainId: "newbie"
moduleId: "newbie-n05"
slug: "database-storage"
title: "Cơ sở dữ liệu và lưu trữ"
locale: "vi"
version: 1
---

## Cùng một đơn, hai cách tổ chức dữ liệu

**Database** (cơ sở dữ liệu) tổ chức và lưu các bản ghi để tra cứu. **DBMS** (Database Management System, phần mềm quản lý cơ sở dữ liệu) giúp ứng dụng đọc, ghi và áp dụng các quy tắc đã khai báo.

Cơ sở dữ liệu quan hệ chia thông tin thành bảng: mỗi dòng là một bản ghi, mỗi cột mô tả một thông tin. Mô hình hướng tài liệu có thể giữ mã khách **K01** trong tài liệu **D10** và lồng danh sách dòng đơn gồm **L01 (0007, số lượng 2)** và **L02 (0008, số lượng 1)**. Cũng có thể dùng mã để tham chiếu tài liệu dòng đơn riêng. Cách tổ chức khác nhau không làm đổi khách, đơn hay món hàng.

## Đọc khóa và các bảng mẫu

**Primary Key** (PK, khóa chính nhận diện duy nhất một dòng) giúp bạn tìm đúng Khách thử A bằng mã K01. **Foreign Key** (FK, khóa ngoại tham chiếu một khóa hợp lệ) giúp bạn tìm dữ liệu liên quan: mã K01 trên cả D10 và D11 trỏ tới cùng một khách.

**Lưu ý về khóa:**

- Khóa chính không trùng và không nhận `null` (không có giá trị). Nếu khóa gồm nhiều cột, tổ hợp giá trị phải duy nhất và không cột nào trong khóa được nhận `null`.
- Khóa ngoại có thể lặp. Khóa được tham chiếu thường là khóa chính, nhưng cũng có thể là khóa duy nhất khác. Khóa ngoại đơn cột có thể nhận `null` nếu được phép. Mã khách bắt buộc cần thêm điều kiện không nhận `null`.

### Khách

| Mã khách | Tên hiển thị |
| -------- | ------------ |
| K01      | Khách thử A  |
| K02      | Khách thử B  |

### Đơn

| Mã đơn | Mã khách |
| ------ | -------- |
| D10    | K01      |
| D11    | K01      |
| D12    | K02      |

### Sản phẩm

| Mã sản phẩm | Tên      |
| ----------- | -------- |
| 0007        | Bánh mè  |
| 0008        | Bánh gạo |

### Dòng đơn

| Mã dòng | Mã đơn | Mã sản phẩm | Số lượng |
| ------- | ------ | ----------- | -------- |
| L01     | D10    | 0007        | 2        |
| L02     | D10    | 0008        | 1        |
| L03     | D11    | 0007        | 5        |
| L04     | D12    | 0008        | 1        |

Khóa chính của từng bảng là **Mã khách**, **Mã đơn**, **Mã sản phẩm** và **Mã dòng**. Các dòng dưới đây cho biết khóa ngoại tham chiếu đến cột nào, không cho biết số bản ghi.

- Đơn.Mã khách (FK) tham chiếu Khách.Mã khách (PK).
- Dòng đơn.Mã đơn (FK) tham chiếu Đơn.Mã đơn (PK).
- Dòng đơn.Mã sản phẩm (FK) tham chiếu Sản phẩm.Mã sản phẩm (PK).

**Đọc thử:** Tìm K01 ở cột Mã khách của bảng Đơn được D10 và D11. Dùng mã D10 tìm dòng L01, rồi dùng mã 0007 của L01 tra tên **Bánh mè**. L01 ghi số lượng **2**; L03 của D11 cũng ghi mã 0007 nhưng số lượng là **5**. Số lượng thuộc từng dòng, không thuộc bản ghi sản phẩm. Nếu cần giữ tên khách hay tên sản phẩm lúc bán, hãy theo quy tắc lưu dữ liệu lịch sử của dự án.

## Đếm bản ghi từ hai đầu

| Cặp bản ghi           | Từ trái sang phải    | Từ phải sang trái |
| --------------------- | -------------------- | ----------------- |
| Khách / Hồ sơ cài đặt | 0 hoặc 1 hồ sơ       | Đúng 1 khách      |
| Khách / Đơn           | 0, 1 hoặc nhiều đơn  | Đúng 1 khách      |
| Đơn đã ghi / Dòng đơn | Ít nhất 1 dòng       | Đúng 1 đơn        |
| Sản phẩm / Dòng đơn   | 0, 1 hoặc nhiều dòng | Đúng 1 sản phẩm   |

Hồ sơ cài đặt minh họa quan hệ một–một và không nằm trong bốn bảng mẫu. Khách và Đơn là quan hệ một–nhiều.

Đơn và Sản phẩm có quan hệ nhiều–nhiều qua Dòng đơn: D10 qua L01 đến 0007 và qua L02 đến 0008; D11 qua L03 đến 0007. Không có khóa ngoại đi thẳng từ Đơn sang Sản phẩm.

Nếu Mã khách là bắt buộc, **K99** không khớp khách nào, còn **bỏ mã khách** là thiếu giá trị bắt buộc. Hai tên hiển thị trùng nhau không làm trùng khóa chính khi hai mã khách khác nhau.

## Kiểm tra bằng những gì bạn đọc được

Ô đang gõ có thể chỉ nằm ở trang đang mở. Nháp còn sau một lần tải lại chỉ cho biết bạn vẫn thấy nó ở mốc đó; dữ liệu có thể được giữ ở trình duyệt hoặc máy chủ. Chỉ so sánh trên thiết bị khác khi được phép dùng cùng tài khoản thử, cùng môi trường và có quy định đồng bộ.

Khi được giao kiểm thử danh sách K01, bạn có thể so chi tiết D10 với đúng D10 trong danh sách. Ghi mã khách ở từng nơi và giờ đọc nếu có chênh lệch; không cần sửa bản ghi hay truy cập cơ sở dữ liệu thật.

## Tài liệu tham khảo

- [PostgreSQL: Ràng buộc và khóa](https://www.postgresql.org/docs/current/ddl-constraints.html)
- [MongoDB: Mô hình dữ liệu tài liệu](https://www.mongodb.com/docs/manual/data-modeling/)
