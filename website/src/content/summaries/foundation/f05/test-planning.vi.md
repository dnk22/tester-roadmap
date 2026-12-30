---
lessonId: "foundation-f05-test-planning"
domainId: "foundation"
moduleId: "foundation-f05"
slug: "test-planning"
title: "Lập kế hoạch kiểm thử"
locale: "vi"
version: 1
---

## Kế hoạch giúp nhóm quyết định việc gì?

Một **Test Case** (mô tả cách kiểm thử một tình huống, gồm dữ liệu và kết quả mong đợi) cho biết cách kiểm một việc. Danh sách ca kiểm phí, số lượng và thanh toán chưa cho biết nhóm có kiểm kết nối thanh toán thật hay cần chuẩn bị dữ liệu nào trước.

**Test Planning** (việc xác định mục tiêu và tổ chức công việc kiểm thử) dùng yêu cầu đã rõ, rủi ro, người, thời gian và dữ liệu hiện có để chọn phần việc khả thi. **Test Plan** (kế hoạch ghi lại phạm vi, cách kiểm và điều kiện thực hiện) cho nhóm biết việc nào được chọn hoặc loại ra, ai cần phối hợp, việc gì phải có trước và sẽ dùng bằng chứng nào để nói đã làm xong. Nếu điều kiện đổi, chẳng hạn dữ liệu không đến kịp, nhóm có thể phải sửa lịch hoặc xem lại phạm vi.

**Test Strategy** (định hướng chung để đạt mục tiêu kiểm thử) giúp chọn **Test Approach** (cách kiểm phù hợp, chẳng hạn chọn loại kiểm thử và kỹ thuật). Kế hoạch đưa cách kiểm vào một phạm vi, lịch và nguồn lực cụ thể. Ba khái niệm không buộc phải nằm trong ba tài liệu riêng.

## Điều kiện bắt đầu khác với điều kiện hoàn tất

- **Entry Criteria** (điều kiện cần có để bắt đầu việc kiểm thử đang xét) có thể là đã nhận đúng bản phần mềm, có yêu cầu đủ rõ và môi trường, dữ liệu phù hợp. Trong ví dụ checkout giả lập, ca hủy cần một đơn riêng còn Chờ thanh toán. Yêu cầu về dữ liệu của một ca không tự động chặn cả buổi; phải xem phạm vi điều kiện nhóm đã thống nhất.
- **Exit Criteria** (điều cần đạt để coi việc kiểm thử ấy là hoàn tất) có thể yêu cầu có bằng chứng đã chạy đủ các ca ưu tiên, xử lý vướng mắc cản trở và báo rủi ro còn lại. “Đã chạy” không đồng nghĩa “đã đạt”, và điều kiện của buổi kiểm thử không phải quy tắc chung cho mọi dự án.
- **Acceptance Criteria** (điều kiện tính năng cần đáp ứng để được chấp nhận) nói về sản phẩm, chẳng hạn phí phải hiện trước khi người mua xác nhận. Có tiêu chí đủ rõ để kiểm là một chuyện; có kết quả cho thấy sản phẩm đáp ứng tiêu chí ấy là chuyện khác.

### Ví dụ: đọc dòng kiểm phí trong bảng kết quả

Bạn dự định dùng một bản TEST cụ thể của cửa hàng giả lập. Trên bản phần mềm ở môi trường kiểm thử đó, hãy mở màn hình xem lại trước khi xác nhận đơn. Giỏ của khách không phải thành viên có tiền hàng 499.000 đồng. Quy tắc miễn phí cho thành viên hoặc giỏ từ 500.000 đồng trở lên, nên với giỏ này bạn mong đợi thấy phí **30.000 đồng** trước khi xác nhận.

| Bảng ghi gì?                                                                                                                            | Có thể kết luận gì?                                                           |
| --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Chỉ ghi ca dự kiến và phí mong đợi.                                                                                                     | Biết cần kiểm gì, chưa có bằng chứng đã chạy.                                 |
| Có mã bản đã chạy, tiền hàng, tư cách thành viên, phí quan sát ở bước xem lại trước khi xác nhận và trạng thái sau khi so với mong đợi. | Có thông tin để xét ca đã chạy đúng tình huống chưa và kết quả có khớp không. |

Hai cách điền trên minh họa cách đọc, không đưa ra mức phí quan sát. Ngay cả khi một dòng đã đủ thông tin, điều kiện “chạy đủ các ca ưu tiên” chưa đạt nếu còn ca bắt buộc chưa chạy. Ghi lý do vì sao chưa chạy không thay thế được bằng chứng thực hiện và cũng không chứng minh sản phẩm đã làm sai.

Nếu phải dừng vì hết thời gian hoặc ngân sách, tester nêu phần chưa kiểm và rủi ro nếu đi tiếp. Người chịu trách nhiệm cân nhắc chấp nhận rủi ro theo quy định; không thể bỏ qua một yêu cầu bắt buộc hay tính phần chưa chạy thành đã kiểm.

## Tester góp gì ở hai thời điểm?

Khi bàn **cả đợt phát hành**, tester giúp nhóm làm rõ người mua phải thấy phí ở bước nào, nêu rủi ro tính sai, nhu cầu về môi trường kiểm thử và công kiểm dự kiến cho các phần đang cân nhắc. Trong **vòng làm việc**, nếu việc hiển thị phí được chọn, tester chia nhỏ việc chuẩn bị, viết ca, chạy và ghi kết quả; xác định cần giỏ của nhóm khách nào và ai giúp chuẩn bị. Cả hai thời điểm đều có thể bàn rủi ro và ước lượng, nhưng một bên chọn phạm vi rộng hơn, bên kia chuẩn bị để làm một phần đã được chọn.

## Đọc thêm

- [ISTQB CTFL v4.0.1, §§5.1.1–5.1.3: Lập kế hoạch kiểm thử](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=47)
- [ISTQB CTAL-TM v3.0, §0.11: phân biệt Test Strategy và Test Approach](https://istqb.org/wp-content/uploads/2026/08/ISTQB_CTAL-TM_Syllabus_v3.0.pdf#page=14)
