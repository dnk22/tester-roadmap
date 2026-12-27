---
lessonId: "foundation-f04-collaborative-test-design"
domainId: "foundation"
moduleId: "foundation-f04"
slug: "collaborative-test-design"
title: "Thiết kế kiểm thử qua cộng tác"
locale: "vi"
version: 1
---

User Story (mô tả ngắn điều người dùng cần và lý do) giúp nhóm tập trung vào giá trị người dùng nhận được. Trong cửa hàng giả lập, người mua muốn biết phí giao hàng trước khi quyết định có đặt đơn không. “Hiển thị phí rõ ràng” chỉ là bản nháp, chưa cho biết phải thấy phí ở bước nào.

## Dùng 3Cs và INVEST để làm rõ User Story

- **Card** (thẻ ghi nhu cầu): người mua cần biết phí để quyết định có đặt đơn. Mẫu “Là…, tôi muốn…, để…” hữu ích nhưng không bắt buộc.
- **Conversation** (cuộc trao đổi để làm rõ): người phụ trách nghiệp vụ giải thích giá trị và quy tắc phí; người phát triển nêu dữ liệu có thể dùng; người kiểm thử đưa giỏ mẫu và hỏi khách cần thấy phí ở đâu, lúc nào. Ba góc nhìn không nhất thiết là ba người.
- **Confirmation** (điều nhóm thống nhất cần đạt): nhóm chốt Acceptance Criteria (AC, những hành vi tính năng phải đáp ứng để được chấp nhận). Tiêu chí dùng để thiết kế test sau này. Confirmation ở đây không phải Confirmation Testing (chạy lại test để xác nhận lỗi đã được sửa), cũng không có nghĩa phần mềm đã chạy đúng.

INVEST giúp nhóm đặt câu hỏi, không phải chấm điểm:

- **Independent** (ít phụ thuộc nhất có thể): có thể làm phần xem phí mà không thiết kế lại thanh toán không?
- **Negotiable** (còn chỗ bàn cách làm): khi đã chốt hành vi, nhóm còn có thể chọn cách trình bày không?
- **Valuable** (có ích cho người dùng): biết phí có giúp người mua quyết định trước khi đặt đơn không?
- **Estimable** (đủ thông tin để ước lượng): nhóm đã hiểu các trường hợp được miễn phí chưa? Không cần ước lượng chính xác tuyệt đối.
- **Small** (đủ gọn): có thể để hoàn tiền và theo dõi vận chuyển ngoài User Story này không?
- **Testable** (kiểm được qua điều quan sát): đã biết dùng giỏ nào, đọc phí ở đâu và đối chiếu với số tiền nào chưa?

## Viết tiêu chí theo quy tắc hoặc tình huống

**Dạng quy tắc:** Khách là thành viên **hoặc** có tiền hàng từ 500.000 đồng trở lên được miễn phí. Trường hợp khác trả phí 30.000 đồng. Khách phải thấy đúng phí ở màn hình xem lại trước khi xác nhận. Khi được miễn, hệ thống không cộng phí vào tiền hàng.

**Một tình huống của quy tắc:**

- **Given** (bối cảnh): khách không phải thành viên, tiền hàng 499.000 đồng.
- **When** (hành động): khách mở màn hình xem lại trước khi xác nhận đơn.
- **Then** (kết quả quan sát được): màn hình đó hiển thị phí 30.000 đồng.

Vẫn khách ấy với giỏ đúng 500.000 đồng thì phí là 0 đồng và không cộng vào tiền hàng. Cả hai giỏ đều hợp lệ. Hai ví dụ không thay cho cả quy tắc: vẫn còn trường hợp thành viên dưới ngưỡng. Dùng bảng, quy tắc hay Given/When/Then đều được nếu giữ đúng điều kiện, hành động và kết quả.

## Điều cần đạt, cách kiểm và cách làm

- **Acceptance Criteria:** điều tính năng phải đáp ứng, ví dụ khách phải thấy phí đúng ở bước xem lại.
- **Test Case** (mô tả cách kiểm một tình huống): dùng khách không phải thành viên với giỏ 499.000 đồng, mở màn hình xem lại và đối chiếu phí với 30.000 đồng. Tình huống có thể xuất hiện trong cả tiêu chí và Test Case, nhưng hai vai trò khác nhau.
- **Việc kỹ thuật:** cách xây tính năng, ví dụ kết nối dữ liệu phí với màn hình.
- **Definition of Done** (chuẩn chất lượng chung để công việc được tính vào phần sản phẩm đã hoàn thành và dùng được): nhóm có thể yêu cầu xem lại mã. Việc đã xem lại mã không chứng minh phí đúng; một test về phí cũng không thay cho cả chuẩn.

Nếu đề xuất “phí hiện nhanh”, hãy hỏi nhóm đo từ hành động nào đến điều quan sát nào, giới hạn bao lâu và trong điều kiện nào. Đừng tự đặt mốc thời gian. Cách xử lý khi chưa lấy được phí cũng chưa được thống nhất.

**Đọc thêm:** [ISTQB CTFL v4.0.1, §4.5.1–2](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=45); [Bill Wake, INVEST (2003)](https://xp123.com/invest-in-good-stories-and-smart-tasks/); [Cucumber, Given/When/Then](https://cucumber.io/docs/gherkin/reference/); [The Scrum Guide (2020), Definition of Done](https://scrumguides.org/scrum-guide).
