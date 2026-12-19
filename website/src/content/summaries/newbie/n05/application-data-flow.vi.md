---
lessonId: "newbie-n05-application-data-flow"
domainId: "newbie"
moduleId: "newbie-n05"
slug: "application-data-flow"
title: "Luồng dữ liệu trong ứng dụng"
locale: "vi"
version: 1
---

## Mô hình luồng dữ liệu

Người dùng nhập; ứng dụng kiểm tra, áp dụng quy tắc, xử lý/lưu, rồi đọc và hiển thị. Thứ tự/điểm tính có thể khác theo thiết kế. CRUD là tạo, đọc, cập nhật, xóa. Giá và số lượng là dữ liệu nguồn trong ví dụ; tổng = số lượng × đơn giá là dữ liệu tính. `50.000 ₫` chỉ là cách hiển thị 50000 nếu cùng đơn vị và giá trị.

## Đối chiếu một phiếu

D10, đơn giá 25.000 ₫, không phí/giảm giá; lưu 2 món lúc 10:00:05. Yêu cầu: danh sách phải khớp chi tiết trong 30 giây. Lúc 10:00:15 danh sách còn 1 món chưa đủ chứng minh vi phạm. Mở lại lúc 10:00:45: chi tiết đúng 2 món/50.000 ₫, danh sách còn 1 món/25.000 ₫. Ghi mốc vượt hạn, cùng mã và hai màn hình; không kết luận lỗi cache hoặc DB. Đọc lại đúng bộ lọc mà không ghi thêm dữ liệu; che thông tin riêng khi chia sẻ.

## Bốn mặt cần xem

Đúng quy tắc, đủ trường cần thấy, nhất quán tại thời điểm quy định, còn qua mốc tải/mở lại. Điểm quan sát khác nhau có thể hợp lệ nếu khác thời gian, cách định dạng hoặc quy tắc.

## Tài liệu tham khảo

- [MDN: CRUD](https://developer.mozilla.org/en-US/docs/Glossary/CRUD)
- [MDN: Bộ nhớ đệm HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching)
