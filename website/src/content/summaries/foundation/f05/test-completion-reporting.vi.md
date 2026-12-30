---
lessonId: "foundation-f05-test-completion-reporting"
domainId: "foundation"
moduleId: "foundation-f05"
slug: "test-completion-reporting"
title: "Hoàn tất và báo cáo kiểm thử"
locale: "vi"
version: 1
---

## Hai loại báo cáo phục vụ hai quyết định

**Test Progress Report** (báo cáo tiến độ để nhóm kịp điều chỉnh việc kiểm thử) được lập trong quá trình kiểm thử, theo kỳ hoặc khi tình hình thay đổi đáng kể. **Test Completion Report** (báo cáo tổng kết một phần việc kiểm thử khi kết thúc hoặc phải dừng) đánh giá phần việc so với mục tiêu và điều kiện hoàn tất đã thống nhất.

- **Báo cáo tiến độ:** Kỳ báo cáo, tiến độ và chênh lệch so với kế hoạch; vướng mắc và cách xử lý; chỉ số, rủi ro thay đổi, việc tiếp theo. Người đọc dùng để điều chỉnh công việc đang diễn ra.
- **Báo cáo hoàn tất:** Kết quả, mức đáp ứng mục tiêu và tiêu chí, chênh lệch, vướng mắc, lỗi chưa xử lý, rủi ro còn lại, bài học và bàn giao. Người đọc dùng để đánh giá phần việc đã làm và quyết định bước sau.

Người đọc có thể là cùng các thành viên trong nhóm, người có thẩm quyền hoặc bên liên quan. Cách trao đổi, mức độ chi tiết và tần suất tùy thông tin họ cần để quyết định, không cố định theo hình thức chat hay tài liệu.

## Ví dụ tổng kết buổi kiểm checkout

Project B là cửa hàng giả lập. Trong 10 ca dự kiến, 7 đã chạy (6 đạt, 1 không đạt), 1 bị chặn trước khi chạy và 2 chưa chạy. Nhóm đã thống nhất phải có bằng chứng chạy cả ba ca ưu tiên bắt buộc, xử lý vướng mắc theo quy ước và báo phần chưa đánh giá cùng rủi ro còn lại.

| Ca bắt buộc | Kết quả giả lập                                                                                      |
| ----------- | ---------------------------------------------------------------------------------------------------- |
| TC04        | Thành viên, 499.000 đồng: hiện phí 0 đồng, đạt.                                                      |
| TC05        | Không phải thành viên, 499.000 đồng: hiện phí 0 đồng thay vì 30.000 đồng trên TEST 1.4.2, không đạt. |
| TC09        | Thiếu đơn riêng còn Chờ thanh toán; ca hủy bị chặn trước khi chạy.                                   |

Quy tắc phí: thành viên hoặc khách có tiền hàng từ 500.000 đồng trở lên được miễn phí; còn lại trả 30.000 đồng. Hai mức phí đều là quan sát giả lập ở màn hình xem lại trước khi xác nhận đơn. TC05 chỉ cho thấy nguy cơ thu thiếu phí, chưa có quan sát số tiền thực thu.

Trong buổi kiểm, cập nhật vướng mắc TC09 cho người chuẩn bị dữ liệu để biết khi nào có đơn và nhóm có cần điều chỉnh lịch không.

Khi phải dừng theo lịch mà chưa có kết quả mới, ghi rõ chưa đạt điều kiện hoàn tất: chỉ 2/3 ca bắt buộc đã chạy (một đạt, một không đạt). Ngoài TC09, việc nhận hàng trên cùng đơn đã thanh toán để chuyển sang Hoàn tất (TC08) và tiêu chí hiện phí không quá 2 giây trong thiết lập tham chiếu (TC10) chưa được đánh giá.

Đề xuất lùi thời điểm xem xét phát hành nếu lịch cho phép, chạy TC09 khi có đơn riêng. Khi có bản sửa phù hợp, thực hiện **Confirmation Testing** (kiểm lại để xác nhận lỗi ghi nhận qua TC05 đã được sửa) và **Regression Testing** (kiểm thử để phát hiện tác động ngoài ý muốn của thay đổi). Nêu cách xử lý phần rủi ro còn lại.

Nếu không thể kéo dài lịch, vẫn báo đúng điều kiện chưa đạt và các lựa chọn trong phạm vi quy định cho phép. Tổng kết một buổi kiểm không đồng nghĩa đạt điều kiện hoàn tất hay phê duyệt phát hành; quyết định phát hành thuộc người có thẩm quyền.

## Hoàn tất kiểm thử còn có việc bàn giao

**Test Completion** (hoạt động hoàn tất kiểm thử tại một mốc) gồm giữ những sản phẩm công việc hữu ích và chuyển phần việc còn mở tới người tiếp nhận.

- Lưu kế hoạch, tiêu chí, phiên bản quy tắc, bản phần mềm, cấu hình, ca, dữ liệu, kết quả và liên kết hồ sơ lỗi trong phạm vi được phép.
- Ghi phần chưa kiểm và người tiếp nhận; với TC09, nêu yêu cầu đơn riêng còn Chờ thanh toán để người phụ trách dữ liệu có thể chuẩn bị. Bàn giao cho nhóm liên quan và trả môi trường về trạng thái đã thống nhất nếu phù hợp và được phép.
- Ghi bài học cho buổi sau: xác nhận trước điều kiện sẵn sàng của đơn riêng, thống nhất người chuẩn bị và cách xử lý nếu thiếu dữ liệu.

## Đọc thêm

- [ISTQB CTFL v4.0.1, §§5.3.2–5.3.3: Báo cáo và trao đổi tình trạng kiểm thử](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=54)
- [ISTQB CTFL v4.0.1, §1.4.1: Các hoạt động hoàn tất kiểm thử](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=19)
