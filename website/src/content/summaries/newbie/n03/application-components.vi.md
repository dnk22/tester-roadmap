---
lessonId: newbie-n03-application-components
domainId: newbie
moduleId: newbie-n03
slug: application-components
title: "Các thành phần của ứng dụng"
locale: vi
version: 2
---

## Vai trò, quy tắc và nơi xử lý

**Frontend** (phần giao diện) nhận thao tác, hiện kết quả và có thể nhắc bạn điền ô bắt buộc. **Backend** (phần xử lý yêu cầu phía sau giao diện) có thể kiểm tra quyền và áp dụng quy tắc dùng chung. **Database** (cơ sở dữ liệu) lưu và cung cấp lại dữ liệu. **Business Logic** (quy tắc nghiệp vụ) nói khi nào được thực hiện một việc hoặc tính kết quả thế nào, không phải thành phần thứ tư.

**Client-side** (phía thiết bị người dùng) là xử lý ngay tại thiết bị. **Server-side** (phía dịch vụ) là xử lý ở máy chủ, chẳng hạn đối chiếu các lượt đặt phòng dùng chung. Hai thuật ngữ này nói mã chạy ở đâu. Frontend, Backend và Database nói mỗi phần làm gì, không đòi hỏi ba máy riêng. Công cụ đổi đơn vị dùng riêng có thể tính và hiện kết quả tại máy, không cần Backend từ xa hay Database.

Để biết “Thiếu giờ bắt đầu” xuất phát từ đâu, xem tài liệu kiểm thử đã xác nhận hoặc xem dữ liệu trao đổi trong chính lần thử đó, nếu được phép. Cảnh báo xuất hiện khi rời ô, trước lúc bấm **Đặt**, có thể do giao diện tự kiểm tra hoặc do dịch vụ trả kết quả.

## Cửa hàng thử: đọc kho khác với ghi đơn

Frontend gửi yêu cầu mua **2 M07**. Backend đọc giá và tồn kho từ Database. Giá mỗi sản phẩm là **40.000 đồng**.

- **Kho còn 3:** Đủ hàng, nên Backend tính **2 × 40.000 đồng = 80.000 đồng**, ghi một đơn vào Database rồi trả mã đơn và tổng tiền để Frontend hiển thị.
- **Lượt độc lập, kho còn 1:** Vẫn đặt 2 M07, nhưng Backend đọc kho và thấy không đủ. Backend trả lý do từ chối để Frontend hiển thị, không ghi đơn. Cả hai tình huống đều có phản hồi; chỉ khi kho đủ thì ứng dụng mới tạo đơn.

Khi đơn đã được tạo ở tình huống kho đủ, mở lại theo cùng mã rồi so sánh số lượng và tổng tiền với màn hình xác nhận. Hai màn hình khớp nhau chưa chứng minh dữ liệu đã được lưu đúng.

## P02: kiểm tra thông báo và lịch phòng

Nếu giờ còn trống và tài khoản đáp ứng điều kiện đặt phòng, hệ thống có thể lưu lượt mới rồi trả kết quả về giao diện. Giả sử tài khoản thử thứ nhất đã có một lượt đặt **P02 lúc 9:00** và yêu cầu là không cho đặt trùng. Khi tài khoản thử thứ hai gửi yêu cầu đặt cùng phòng, cùng giờ qua một chức năng được phép sử dụng và với dữ liệu hợp lệ, hệ thống phải từ chối và không tạo thêm lượt.

Ghi thông báo, rồi dùng chính tài khoản thử có quyền xem lịch để làm mới lịch P02 lúc 9:00 trong cùng môi trường và so với ban đầu. Đối chiếu người đặt nếu lịch hiển thị thông tin đó; nếu chỉ thấy số lượt, ghi số trước và sau, không suy ra ai tạo lượt. Nếu bị từ chối nhưng lịch hiện hai lượt, ghi cả hai quan sát, mã phòng, giờ và tài khoản thử. Hai quan sát chưa chỉ ra lỗi ở cơ sở dữ liệu. Nút không bấm được chỉ chứng minh đường thao tác trên giao diện ấy bị chặn.

## Tài liệu tham khảo

- [MDN: Introduction to the server side](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side/First_steps/Introduction)
- [Android Developers: Guide to app architecture](https://developer.android.com/topic/architecture)
