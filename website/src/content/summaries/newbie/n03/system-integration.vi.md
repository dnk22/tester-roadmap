---
lessonId: newbie-n03-system-integration
domainId: newbie
moduleId: newbie-n03
slug: system-integration
title: "Tích hợp và phụ thuộc giữa các hệ thống"
locale: vi
version: 1
---

## Theo dõi từng trạng thái, không gộp tất cả thành “đã xong”

**Tích hợp** là cách các phần của ứng dụng hoặc hệ thống khác nhau phối hợp để hoàn thành công việc. Dịch vụ đặt hàng, kho và vận chuyển có thể dùng chung mã đơn nhưng mỗi nơi ghi nhận một kết quả khác nhau. Dịch vụ thanh toán hoặc gửi thông báo có thể nằm ngoài sản phẩm. **Phụ thuộc** nghĩa là một bước cần kết quả hoặc dữ liệu của bước khác; thời điểm hoàn thành không nhất thiết giống nhau.

Theo quy tắc cửa hàng thử: đơn gửi số lượng cho kho. Đủ hàng mới yêu cầu thanh toán. Khi thanh toán thành công, cửa hàng xác nhận, chuyển việc giao hàng và gửi thông báo. Kho có thể trả ngay, thanh toán hoặc vận chuyển có thể hoàn tất sau. Thanh toán thành công mà chưa có mã giao chỉ cho biết hai mốc không đồng thời; không tự suy ra đơn đã hủy hoặc tiền đã hoàn.

**Ví dụ giả lập DH-047:** Quy tắc thử nói rằng đơn được xác nhận trong 2 phút kể từ khi thanh toán thành công. Hệ thống ghi thanh toán đang xử lý lúc 10:00, thành công lúc 10:01. Lúc 10:04, đơn vẫn chờ xác nhận. Đến 10:04 đã qua thời hạn 10:03; ghi lại cả hai trạng thái, mã đơn và mốc thời gian. Lúc 10:00 thì chưa thể kết luận đơn bị chậm theo quy tắc này vì thanh toán chưa hoàn tất.

Không nhận email không đủ để kết luận đơn hoặc thanh toán thất bại. Kiểm tra các trạng thái qua màn hình được phép, xác nhận mốc bắt đầu và thời gian chờ theo yêu cầu trước khi báo sai lệch. Không tạo giao dịch thật hoặc thử thanh toán lại để thay thế bước đối chiếu.

## Tài liệu tham khảo

- [Stripe: các trạng thái trong vòng đời thanh toán](https://docs.stripe.com/payments/paymentintents/lifecycle)
- [Stripe: xử lý hoàn tất đơn hàng và các phương thức thanh toán chậm](https://docs.stripe.com/checkout/fulfillment)
