---
lessonId: "foundation-f04-collaborative-test-design"
domainId: "foundation"
moduleId: "foundation-f04"
slug: "collaborative-test-design"
title: "Thiết kế kiểm thử qua cộng tác"
locale: "vi"
version: 1
---

User Story (mô tả ngắn điều người dùng cần và lý do) giúp nhóm bàn về kết quả có giá trị, không chỉ việc phải lập trình. Trong cửa hàng giả lập, người mua muốn biết phí giao hàng trước khi quyết định có xác nhận đơn không. “Hiển thị phí rõ ràng” là bản **nháp đưa ra để thảo luận**, chưa cho biết phải thấy phí ở bước nào.

## Cùng làm rõ trước khi thiết kế test

| 3Cs                                       | Điều diễn ra trong ví dụ                                                                                                                                                                 |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Card** (ghi ngắn nhu cầu)               | Ghi nhu cầu biết phí để quyết định có đặt đơn. Mẫu “Là…, tôi muốn…, để…” hữu ích nhưng không bắt buộc.                                                                                   |
| **Conversation** (trao đổi để làm rõ)     | Nghiệp vụ giải thích giá trị và quy tắc phí; phát triển cho biết dữ liệu nào có thể dùng; kiểm thử đưa giỏ mẫu và hỏi thấy phí ở đâu, khi nào. Ba góc nhìn không nhất thiết là ba người. |
| **Confirmation** (tiêu chí đã thống nhất) | Nhóm thống nhất Acceptance Criteria (AC: các điều story phải đáp ứng để được chấp nhận). Đây là căn cứ để kiểm sau này, không phải xác nhận đã chạy test hoặc chạy lại test sau sửa lỗi. |

Dùng **INVEST** như các câu hỏi xem lại story, không phải bảng điểm:

- **Independent** (ít phụ thuộc nhất có thể): phần xem phí có thể tách khỏi thiết kế lại thanh toán không?
- **Negotiable** (còn chỗ bàn cách làm): khi hành vi đã rõ, nhóm còn có thể chọn cách trình bày không?
- **Valuable** (có ích cho người dùng): biết phí có giúp khách quyết định trước khi đặt đơn không?
- **Estimable** (đủ thông tin để ước lượng): nhóm đã hiểu các nhánh miễn phí chưa? Không cần ước lượng chính xác tuyệt đối.
- **Small** (đủ gọn): có thể để hoàn tiền, theo dõi vận chuyển ngoài story này không?
- **Testable** (có thể kiểm bằng điều quan sát được): đã biết dùng loại khách và giỏ nào, và ở đâu thấy kết quả để đối chiếu chưa?

## Quy tắc đã chốt và một tình huống của quy tắc

Sau khi làm rõ, nhóm thống nhất: **thành viên hoặc khách có tiền hàng từ 500.000 đồng trở lên** được miễn phí. Trường hợp khác có phí 30.000 đồng. Khách phải thấy đúng phí trên màn hình xem lại trước khi xác nhận. Miễn phí nghĩa là khoản phí không được cộng vào tiền hàng.

| Điều cần giữ khi đổi dạng viết | Một ví dụ cụ thể                                                           |
| ------------------------------ | -------------------------------------------------------------------------- |
| Điều kiện của nhánh có phí     | **Given** (bối cảnh): khách không phải thành viên, tiền hàng 499.000 đồng. |
| Hành động tại đúng bước        | **When** (sự kiện): khách mở màn hình xem lại trước khi xác nhận.          |
| Hành vi đúng của nhánh         | **Then** (điều quan sát được): màn hình xem lại cho thấy phí 30.000 đồng.  |

Nếu vẫn khách ấy nhưng tiền hàng đúng 500.000 đồng, phí là 0 đồng và không cộng vào tiền hàng. Cả hai giỏ hợp lệ, hai kết quả đều đúng theo quy tắc. Hai ví dụ không thay cho cả quy tắc: chẳng hạn, còn trường hợp thành viên dưới ngưỡng. Có thể viết tiêu chí bằng quy tắc, bảng hay tình huống rõ nghĩa; điều quan trọng là không đổi điều kiện, hành động hay kết quả khi đổi cách viết.

## Tách điều cần đạt khỏi cách kiểm và cách làm

- **Acceptance Criteria:** điều đã thống nhất về hành vi, ví dụ phải thấy phí đúng ở bước xem lại.
- **Test Case** (mô tả cách kiểm một tình huống): ví dụ mở xem lại với khách không phải thành viên và giỏ 499.000 đồng rồi đối chiếu phí 30.000 đồng. Một tình huống có thể dùng làm ví dụ cho tiêu chí hoặc làm phần của một phép kiểm; hai vai trò vẫn khác nhau.
- **Việc kỹ thuật:** ví dụ kết nối dữ liệu phí với màn hình; đây là cách nhóm triển khai.
- **Definition of Done** (chuẩn chất lượng chung để công việc được tính vào phần sản phẩm bổ sung có thể sử dụng được): nhóm có thể yêu cầu xem lại mã, nhưng đạt chuẩn đó không tự chứng minh phí đúng và một phép kiểm phí không thay toàn bộ chuẩn.

Nếu chỉ có câu “phí hiện nhanh”, hãy hỏi cần tính từ hành động nào đến điều quan sát nào, giới hạn bao lâu và trong điều kiện nào. Một câu hỏi tốt chỉ ra chỗ cần thống nhất; nó không tự đặt mốc thời gian. Cách xử lý khi chưa lấy được phí cũng còn là câu hỏi trong ví dụ.

**Đọc thêm**

- [ISTQB CTFL Syllabus v4.0.1, §4.5.1–2, tr. 45–46](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=45).
- [Bill Wake, INVEST in Good Stories, and SMART Tasks (2003)](https://xp123.com/invest-in-good-stories-and-smart-tasks/).
- [Cucumber, Gherkin Reference: Given, When và Then](https://cucumber.io/docs/gherkin/reference/).
- [Ken Schwaber và Jeff Sutherland, The Scrum Guide (2020): Definition of Done](https://scrumguides.org/scrum-guide).
