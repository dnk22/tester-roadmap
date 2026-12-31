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

- **Test Progress Report** (báo cáo tiến độ để điều chỉnh việc kiểm thử) lập trong quá trình kiểm thử, theo kỳ hoặc khi tình hình đổi đáng kể. Nêu kỳ báo cáo, tiến độ và chênh lệch so với kế hoạch, vướng mắc và cách xử lý, chỉ số, rủi ro thay đổi và việc tiếp theo.
- **Test Completion Report** (báo cáo tổng kết khi kết thúc hoặc phải dừng) đánh giá kết quả so với mục tiêu và tiêu chí hoàn tất. Nêu chênh lệch, vướng mắc, lỗi chưa xử lý, rủi ro còn lại, bài học và bàn giao để người đọc quyết định bước sau.

Cả hai có thể gửi cho cùng người đọc: nhóm thực hiện, người có thẩm quyền hoặc bên liên quan. Chọn cách trao đổi, độ chi tiết và tần suất theo thông tin họ cần, không cố định theo chat hay tài liệu.

## Ví dụ: hai báo cáo từ cùng một ảnh chụp kết quả

**Ảnh chụp kết quả giả lập của buổi kiểm khác — 10 ca.** Ở cửa hàng giả lập Project B, bài lập lịch 80 phút chưa thực thi yêu cầu TC05–TC08 để tập chọn và sắp ca. Bộ kết quả dưới đây phục vụ bài báo cáo, trong đó TC04, TC05 và TC09 là các ca bắt buộc để xét điều kiện hoàn tất. Không dùng 80 phút làm thời gian đã chạy hoặc ngân sách của buổi kiểm này.

**Kết quả chung trên TEST:** Đã chạy **7/10** ca theo kế hoạch (6 Pass, 1 Fail). **1 Blocked** trước khi chạy, **2 Not Run**.

**Ba ca bắt buộc:**

- **TC04 · Pass:** Giỏ thành viên, 499.000 đồng, hiện phí 0 đồng, đúng quy tắc.
- **TC05 · Fail:** Giỏ không phải thành viên, 499.000 đồng, hiện phí 0 thay vì 30.000 đồng trên TEST 1.4.2.
- **TC09 · Blocked:** Thiếu đơn riêng còn Chờ thanh toán nên chưa chạy ca hủy.

B02 miễn phí cho thành viên hoặc giỏ có tiền hàng từ 500.000 đồng; còn lại trả 30.000 đồng. Phí trên là quan sát giả lập ở màn hình xem lại trước khi xác nhận. TC05 cho thấy nguy cơ thu thiếu nếu dùng số phí đó khi tính tiền; chưa có số tiền thực thu.

**Báo cáo tiến độ:** Báo nhóm mới chạy được 2/3 ca bắt buộc; nhờ người chuẩn bị dữ liệu xác nhận khi nào có đơn riêng còn Chờ thanh toán để nhóm sắp lại TC09. Chuyển bằng chứng TC05 cho nhóm xem xét.

**Báo cáo hoàn tất:** Nếu phải dừng theo lịch mà chưa có kết quả mới, ghi rõ chưa đạt điều kiện chạy đủ ba ca bắt buộc. Hủy đơn (TC09), nhận hàng (TC08) và tiêu chí hiện phí không quá 2 giây trong thiết lập tham chiếu (TC10) chưa được đánh giá. TC08 và TC10 là hai ca Not Run.

**Đề xuất:** Nếu lịch cho phép, đề nghị người có thẩm quyền lùi việc xem xét phát hành; tester chạy TC09 khi có đúng đơn. Trên đúng bản chứa phần sửa và đủ điều kiện, làm **Confirmation Testing** (kiểm thử để xác nhận lỗi TC05 đã được sửa) và chọn **Regression Testing** (kiểm thử để phát hiện tác động ngoài ý muốn của thay đổi) cho hành vi liên quan. Nếu không thể đổi lịch, vẫn báo điều kiện chưa đạt và rủi ro còn lại. Tổng kết không có nghĩa đạt tiêu chí hay được phát hành; người có thẩm quyền mới quyết định.

## Hoàn tất kiểm thử còn có việc bàn giao

**Test Completion** (hoạt động hoàn tất kiểm thử tại một mốc) gồm giữ những sản phẩm công việc hữu ích và chuyển phần việc còn mở tới người tiếp nhận.

- Lưu kế hoạch, tiêu chí, phiên bản quy tắc, bản phần mềm, cấu hình, ca, dữ liệu, kết quả và liên kết hồ sơ lỗi trong phạm vi được phép.
- Ghi phần chưa kiểm và người tiếp nhận; với TC09, nêu yêu cầu đơn riêng còn Chờ thanh toán để người phụ trách dữ liệu có thể chuẩn bị. Bàn giao cho nhóm liên quan và trả môi trường về trạng thái đã thống nhất nếu phù hợp và được phép.
- Ghi bài học cho buổi sau: xác nhận trước điều kiện sẵn sàng của đơn riêng, thống nhất người chuẩn bị và cách xử lý nếu thiếu dữ liệu.

## Đọc thêm

- [ISTQB CTFL v4.0.1, §§5.3.2–5.3.3: Báo cáo và trao đổi tình trạng kiểm thử](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=54)
- [ISTQB CTFL v4.0.1, §1.4.1: Các hoạt động hoàn tất kiểm thử](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=19)
