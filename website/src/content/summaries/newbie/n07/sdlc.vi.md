---
lessonId: "newbie-n07-sdlc"
domainId: "newbie"
moduleId: "newbie-n07"
slug: "sdlc"
title: "Vòng đời phát triển phần mềm (SDLC)"
locale: "vi"
version: 1
---

## Từ nhu cầu đến phần mềm được duy trì

**SDLC** (vòng đời phát triển phần mềm) bao quát công việc từ khi có nhu cầu đến khi phần mềm được xây dựng, sử dụng và duy trì. Mô hình SDLC mô tả các việc ấy liên hệ thế nào, không phải lịch bắt buộc. Thiết kế và chuẩn bị kiểm thử có thể gối nhau. Kết quả kiểm thử có thể khiến nhóm xem lại thiết kế; phản hồi khi sử dụng có thể khiến nhóm xem lại yêu cầu.

| Hoạt động           | Kết quả có thể dùng tiếp                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------- |
| Làm rõ yêu cầu      | Thống nhất điều phần mềm cần làm trong từng điều kiện.                                      |
| Thiết kế            | Chọn vị trí trên màn hình và cách các phần của hệ thống phối hợp.                           |
| Phát triển          | Tạo bản chạy có phần thay đổi.                                                              |
| Kiểm thử            | Ghi điều đã quan sát và đối chiếu với yêu cầu.                                              |
| Triển khai          | Đưa bản được chọn lên môi trường đích. Việc này chưa cho biết khách đã dùng được tính năng. |
| Vận hành và bảo trì | Thu nhận phản hồi và xem xét điều cần sửa hoặc bổ sung.                                     |

## Ví dụ: phí giao hàng trên G07

Khách muốn biết phí trước khi đặt. Nhóm thống nhất: chọn khu A thì hiện **25.000 ₫** trước nút **Đặt đơn**; nếu chưa chọn khu vực, hiện **“Chọn khu vực để xem phí”**, không hiện 0 ₫. Thiết kế đặt dòng phí trước nút và để giỏ hàng lấy phí từ dịch vụ tính phí.

Trước khi có bản chạy, người kiểm thử có thể hỏi khách sẽ hiểu 0 ₫ thế nào, xem mẫu màn hình và chuẩn bị hai trạng thái giỏ. Trên bản giả lập G07, người kiểm thử mới thu được ghi nhận sau:

- **Điều kiện:** giỏ chưa chọn khu vực trên G07.
- **Mong đợi:** màn hình hiện “Chọn khu vực để xem phí”.
- **Quan sát:** màn hình hiện 0 ₫. Điều này lệch yêu cầu, chưa cho biết nguyên nhân.

Giữ ghi nhận G07 cùng điều kiện thử và yêu cầu có hiệu lực lúc thử, kể cả khi nhóm thống nhất một quy tắc khác cho bản sau. Một đề nghị mặc định chọn A cho bản sau chưa làm thay đổi yêu cầu của G07. Thông tin từ vận hành rằng khu C chưa được phục vụ cũng không chứng minh bản cũ có lỗi: C nằm ngoài phạm vi đã thống nhất. Đó là thông tin để nhóm cân nhắc, chưa phải quyết định mở rộng phạm vi.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1: Vòng đời phát triển và kiểm thử](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=25)
- [Winston W. Royce: Managing the Development of Large Software Systems](https://holub.com/goodies/royce.waterfall.pdf)
