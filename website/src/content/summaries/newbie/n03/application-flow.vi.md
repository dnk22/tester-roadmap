---
lessonId: newbie-n03-application-flow
domainId: newbie
moduleId: newbie-n03
slug: application-flow
title: "Luồng xử lý trong ứng dụng"
locale: vi
version: 1
---

## Theo dấu dữ liệu từ lúc bấm đến lúc xem lại

Một luồng có thể gồm **nhận đầu vào, áp dụng quy tắc, ghi thay đổi trạng thái, rồi hiển thị kết quả**. Cùng một thao tác có thể phát sinh nhiều bước; đây là cách đọc một ví dụ, không phải thứ tự bắt buộc của mọi ứng dụng.

Trước khi bấm Đặt, chưa có DH-031 và kho thử còn 3 M07. Số lượng 2 vừa đúng dạng vừa đủ hàng, nên đơn được ghi và trả mã. Nếu lượt thử riêng chỉ còn 1 M07, số 2 vẫn hợp lệ về dạng nhưng không qua điều kiện đủ hàng; theo yêu cầu của ví dụ, không có đơn mới. Một giao dịch nghiệp vụ có thể có bước chờ: thực hiện nhiều bước không có nghĩa tất cả đã xong ngay khi trang hiện phản hồi.

| Điểm cần đối chiếu | Đơn thử DH-031                                                    |
| ------------------ | ----------------------------------------------------------------- |
| Đầu vào            | Mã M07, số lượng 2; đơn giá đối chiếu 40.000 đồng.                |
| Quy tắc giả định   | Thành tiền bằng số lượng nhân đơn giá; không phí, không giảm giá. |
| Phản hồi thấy ngay | Đã tạo DH-031, số lượng 2, tổng 80.000 đồng.                      |
| Dữ liệu xem lại    | Sau làm mới, lịch sử hiện DH-031, số lượng 1, tổng 40.000 đồng.   |

**Màn hình báo tạo đơn chỉ xác nhận thông báo được hiển thị.** Hai màn hình ở ví dụ không khớp quy tắc với cùng mã đơn. Ghi số lượng, tổng tiền, thời điểm và màn hình. Mở chi tiết DH-031 để đối chiếu xem sai lệch còn xuất hiện ở đâu; không tạo lại đơn chỉ để xem thông báo lần nữa.

**Mẫu ghi:** “10:15, xác nhận DH-031 hiển thị 2 × 40.000; sau làm mới lịch sử, DH-031 hiển thị 1 × 40.000. Tôi sẽ mở chi tiết cùng mã đơn để đối chiếu số lượng và tổng.” Ghi khác biệt, chưa quy nguyên nhân cho giao diện hay nơi lưu dữ liệu.

## Tài liệu tham khảo

- [PostgreSQL 17: phân biệt thay đổi trong giao dịch và thay đổi đã ghi nhận](https://www.postgresql.org/docs/17/tutorial-transactions.html)
