---
lessonId: newbie-n03-system-integration
domainId: newbie
moduleId: newbie-n03
slug: system-integration
title: "Tích hợp và phụ thuộc giữa các hệ thống"
locale: vi
version: 1
---

## Cùng một mã đơn, nhiều trạng thái

**Integration** (sự phối hợp giữa các thành phần hoặc hệ thống) thể hiện qua việc gửi yêu cầu và trả kết quả. **Dependency** (sự phụ thuộc vào dữ liệu hoặc kết quả của phần khác) là điều kiện để một bước có thể đi tiếp. Các bên có thể dùng chung mã đơn nhưng cập nhật trạng thái vào những lúc khác nhau.

Ví dụ ở cửa hàng thử, hệ thống đặt hàng và kho là hai phần nội bộ. Thanh toán và vận chuyển do đối tác xử lý; hệ thống thông báo có thể thuộc cửa hàng hoặc một bên khác. Trình tự dưới đây chỉ áp dụng cho ví dụ này:

1. Hệ thống đặt hàng nhận yêu cầu và gửi mã đơn, số lượng cho kho. Kho có thể trả kết quả ngay. Có mã đơn không có nghĩa đơn đã xác nhận; nếu kho không giữ được hàng, hệ thống đặt hàng chưa yêu cầu thanh toán.
2. Khi kho giữ được hàng, hệ thống đặt hàng mới yêu cầu đối tác thanh toán xử lý. “Đang xử lý” là chờ; nếu thất bại, đơn không được xác nhận. Thanh toán thành công mới cho phép hệ thống đặt hàng xác nhận đơn.
3. Sau khi xác nhận, hệ thống đặt hàng gửi hai yêu cầu riêng cho bên vận chuyển và hệ thống thông báo. Hai bên có thể trả kết quả vào những lúc khác nhau, không phải đợi nhau hoàn tất.

“Đã nhận yêu cầu” chưa phải “Đã hoàn thành”, và “Đã gửi” chưa chứng minh người nhận đã nhận hoặc đọc thư. Đã thanh toán mà thiếu mã giao thì cần xem quy định giao hàng; riêng việc thiếu mã không chứng minh đơn đã hủy hay tiền đã hoàn. Tương tự, chưa thấy email không đủ để kết luận đơn hoặc thanh toán thất bại.

## Đọc thời gian chờ của DH-047

Trong ví dụ giả lập, yêu cầu là đơn phải được xác nhận **trong hai phút sau khi thanh toán thành công**. Cùng đơn DH-047 vẫn hiện **Chờ xác nhận** ở cả năm mốc; 10:02 và 10:03 là hai điểm minh họa để đọc khoảng chờ.

| Mốc   | Thanh toán và cách đọc yêu cầu                                                                                                               |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| 10:00 | Đang xử lý; chưa bắt đầu tính hai phút.                                                                                                      |
| 10:01 | Thành công; bắt đầu tính từ 10:01, hạn xác nhận là 10:03.                                                                                    |
| 10:02 | Đã thành công lúc 10:01; đã qua một phút, còn một phút trong ví dụ.                                                                          |
| 10:03 | Đã thành công lúc 10:01; chạm mốc hạn. Giờ chỉ hiển thị đến phút nên trùng mốc chưa chứng minh đơn đã quá hạn hay đã được xác nhận đúng hạn. |
| 10:04 | Đã thành công lúc 10:01; khi quan sát, đơn vẫn chờ dù đã qua hạn 10:03.                                                                      |

Nếu có yêu cầu như trên, ghi lại mã đơn, thời điểm, hai trạng thái và quy tắc dùng để báo sai lệch. Muốn phân định sát 10:03, cần biết quy tắc áp dụng tại đúng hạn và có thời gian chi tiết hơn. Nếu không có quy tắc thời gian, việc đơn vẫn chờ không đủ để gọi là quá hạn. Chỉ đối chiếu qua trang chi tiết đơn và màn hình trạng thái mà bạn được phép xem; không tạo giao dịch thật hay thử thanh toán lại.

## Tài liệu tham khảo

Hai tài liệu minh họa cách các trạng thái của thanh toán và xử lý đơn được ghi nhận riêng. Quy tắc hai phút ở trên là của cửa hàng thử.

- [Stripe: các trạng thái trong vòng đời thanh toán](https://docs.stripe.com/payments/paymentintents/lifecycle)
- [Stripe: xử lý hoàn tất đơn hàng và các phương thức thanh toán chậm](https://docs.stripe.com/checkout/fulfillment)
