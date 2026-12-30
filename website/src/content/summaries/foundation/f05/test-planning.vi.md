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

**Test Planning** (việc xác định mục tiêu và tổ chức công việc kiểm thử) giúp nhóm chọn phần việc khả thi dựa trên yêu cầu, rủi ro và điều kiện thực tế. **Test Plan** (kế hoạch ghi lại phạm vi, cách kiểm và điều kiện thực hiện) giúp mọi người thống nhất các quyết định đó. Một **Test Case** (mô tả cách kiểm thử một tình huống, gồm dữ liệu và kết quả mong đợi) có thể cho biết cách kiểm phí, nhưng không thay cho cả kế hoạch.

**Test Strategy** (định hướng chung để đạt mục tiêu kiểm thử) giúp nhóm chọn **Test Approach** (cách kiểm phù hợp với mục tiêu và bối cảnh). Kế hoạch đưa cách kiểm vào một phạm vi, lịch và nguồn lực cụ thể. Không nhất thiết phải có ba tài liệu riêng.

### Bốn câu hỏi khi đọc kế hoạch

Ví dụ với bước đặt hàng ở Project B, một cửa hàng giả lập:

- **Kiểm gì?** Kiểm số lượng nguyên, phí, trạng thái đơn và thời gian hiện phí trong thiết lập tham chiếu. Ưu tiên nguy cơ sai phí hoặc sai trạng thái; không kiểm kết nối thanh toán thật.
- **Kiểm bằng cách nào?** Chạy thủ công trên TEST, môi trường kiểm thử, rồi so điều quan sát với quy tắc đặt hàng. Nếu dùng cùng một đơn, kiểm thanh toán giả lập trước nhận hàng. Ca hủy cần đơn riêng còn Chờ thanh toán. Kế hoạch giả định đơn đó sẽ có trước giờ bắt đầu; nếu không, nhóm cần xem lại lịch chạy ca hủy và phần việc có thể làm.
- **Ai làm, cần gì?** Tester không viết phần mã checkout thực hiện kiểm thử trong ví dụ này. Người phụ trách bản chạy cung cấp bản TEST; người chuẩn bị dữ liệu cấp giỏ và đơn. Tester ghi mã bản và kết quả; báo người phụ trách khi bị chặn, thay vì đợi đến cuối buổi.
- **Khi nào bắt đầu và chốt?** Ghi điều kiện bắt đầu, tiêu chí hoàn tất và lịch trong giới hạn về người, thời gian, ngân sách. Theo dõi số ca ưu tiên đã chạy trên tổng số ca ưu tiên đã chọn. Khi chốt, nêu cả phần chưa kiểm và rủi ro còn lại.

## Ba loại điều kiện không thay thế nhau

- **Entry Criteria** (điều kiện cần có để bắt đầu việc kiểm thử đang xét): đúng bản, yêu cầu đủ rõ, môi trường và dữ liệu phù hợp. Trong ví dụ, nhóm đã đồng ý chạy riêng những ca độc lập đã sẵn sàng. Thiếu đơn riêng sẽ chặn ca hủy, nhưng ca phí không cần đơn này nên vẫn có thể chạy khi đủ điều kiện.
- **Exit Criteria** (điều cần đạt để coi việc kiểm thử ấy là hoàn tất): chẳng hạn có bằng chứng đã chạy đủ ca ưu tiên bắt buộc, xử lý vướng mắc theo quy ước và báo phần chưa đánh giá. Điều kiện này tùy phần việc và thỏa thuận của nhóm.
- **Acceptance Criteria** (điều kiện tính năng cần đáp ứng để được chấp nhận): chẳng hạn phí phải hiện ở màn hình xem lại trước khi xác nhận đơn. Tester so điều quan sát với tiêu chí tính năng, rồi dùng kết quả cùng các bằng chứng khác để xét điều kiện hoàn tất.

### Ví dụ: đã chạy không có nghĩa đã đạt

Giả sử nhóm phải kiểm ba ca ưu tiên trước khi chốt. Theo quy tắc, thành viên hoặc khách có tiền hàng từ 500.000 đồng trở lên được miễn phí giao hàng; các trường hợp còn lại trả 30.000 đồng.

- **Thành viên, 499.000 đồng:** Màn hình xem lại hiện phí 0 đồng, đúng với quy tắc. Ca đã chạy và đạt.
- **Không phải thành viên, 499.000 đồng:** Cũng thấy phí 0 đồng, nhưng đáng ra phải thấy 30.000 đồng. Ca đã chạy và không đạt.
- **Hủy:** Không có đơn riêng còn Chờ thanh toán, nên ca bị chặn trước khi chạy.

Trong trích đoạn giả lập gồm ba ca này, 2/3 ca đã chạy và một ca đạt. Việc kiểm thử chưa hoàn tất vì chưa chạy ca hủy bắt buộc. Nếu phải dừng theo lịch, tester ghi điều kiện chưa đạt, báo lỗi phí và phần hành vi hủy chưa được đánh giá cho người có quyền quyết định. Người đó cân nhắc lùi thời điểm bàn giao để kiểm thêm hoặc chấp nhận rủi ro để đi tiếp, trong phạm vi quy định cho phép. Chấp nhận rủi ro không cho phép bỏ qua yêu cầu bắt buộc, không làm ca hủy thành đã chạy và không thay cho phê duyệt phát hành.

## Tester góp gì trước khi có kết quả?

Trong **Release Planning** (lập kế hoạch cho cả đợt phát hành), tester giúp chọn phạm vi, đề xuất cách kiểm, chỉ ra rủi ro, công kiểm dự kiến và những việc phải có trước. Chẳng hạn, nếu đợt này kiểm cả phí lẫn trạng thái đơn, nhóm cần chuẩn bị thêm đơn riêng cho ca hủy.

Trong **Iteration Planning** (lập kế hoạch cho một vòng làm việc), nếu nhóm chọn phần phí, tester giúp chia việc chuẩn bị giỏ, viết ca, chạy và ghi kết quả rồi ước lượng theo từng việc. Ở cả hai thời điểm, tester có thể cùng nhóm viết **User Story** (mô tả ngắn điều người dùng cần và lý do) và tiêu chí chấp nhận đủ rõ để kiểm, cũng như bàn rủi ro và ước lượng với mức chi tiết khác nhau. Ví dụ: với giỏ hợp lệ của khách không phải thành viên có tiền hàng đúng 500.000 đồng, khi mở màn hình xem lại trước xác nhận, phí phải hiện là 0 đồng. Làm rõ dữ liệu và điều cần quan sát giúp yêu cầu dễ kiểm hơn.

## Đọc thêm

- [ISTQB CTFL v4.0.1, §§5.1.1–5.1.3: Lập kế hoạch kiểm thử](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=47)
- [ISTQB CTAL-TM v3.0, §0.11: phân biệt Test Strategy và Test Approach](https://istqb.org/wp-content/uploads/2026/08/ISTQB_CTAL-TM_Syllabus_v3.0.pdf#page=14)
