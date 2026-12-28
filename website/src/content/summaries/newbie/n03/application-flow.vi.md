---
lessonId: newbie-n03-application-flow
domainId: newbie
moduleId: newbie-n03
slug: application-flow
title: "Luồng xử lý trong ứng dụng"
locale: vi
version: 1
---

## Từ đầu vào đến kết quả

Khi bạn đặt 2 M07 ở cửa hàng thử, ứng dụng nhận mã M07 và số lượng 2. Đơn giá 40.000 đồng là dữ liệu tham chiếu. Tổng tiền bằng số lượng nhân đơn giá, không phí hay giảm giá.

1. **Input Validation** (kiểm tra dữ liệu đầu vào có hợp lệ không): số lượng phải là số nguyên dương. Với 0 hoặc 1,5, ứng dụng báo lỗi số lượng, không kiểm tra kho hay ghi đơn.
2. **Business Logic** (quy tắc quyết định cách hệ thống xử lý nghiệp vụ): nếu số lượng hợp lệ, ứng dụng mới kiểm tra kho. Thiếu hàng thì báo không đủ hàng và không ghi đơn; lượng tồn bằng số lượng đặt vẫn đủ.
3. **Ghi đơn và trả kết quả:** khi đủ hàng, ứng dụng ghi một đơn rồi hiển thị mã đơn, số lượng và tổng tiền.

**Hai lượt độc lập:** mỗi lượt đều đặt 2 M07 và chưa có DH-031. Kho có 3 thì ứng dụng ghi đúng một DH-031, tổng 80.000 đồng; kỳ vọng lịch sử sau làm mới vẫn hiện 2 M07 và tổng đó. Kho chỉ có 1 thì số lượng vẫn hợp lệ, nhưng ứng dụng từ chối và lịch sử không có đơn mới. Kho có 0 cũng dừng ở bước kiểm tra kho.

Xem lại là bước của người kiểm thử, không thuộc luồng ứng dụng. Sản phẩm khác có thể tách giữ hàng và tạo đơn hoặc ghi trạng thái chờ. Yêu cầu xác định trình tự và trạng thái.

## Xác nhận và lịch sử là hai quan sát

Trong một ca giả lập riêng, cùng môi trường thử và cùng mã DH-031, kỳ vọng xem lại thấy 2 M07, tổng 80.000 đồng. Các giá trị quan sát được:

- **10:15, Xác nhận:** 2 M07, 80.000 đồng.
- **10:16, Lịch sử sau làm mới:** 1 M07, 40.000 đồng.

Xác nhận đúng chưa chứng minh dữ liệu xem lại đúng. Ghi mã đơn, giờ và giá trị từng màn hình để đối chiếu, không suy nguyên nhân. Khi chưa rõ thao tác đã ghi dữ liệu chưa, xem lại theo cùng mã; lặp thao tác tạo có thể sinh thêm đơn.

**Tài liệu tham khảo:** [PostgreSQL 17: thay đổi trong giao dịch và thay đổi đã ghi nhận](https://www.postgresql.org/docs/17/tutorial-transactions.html)
