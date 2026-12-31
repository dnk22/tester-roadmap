---
lessonId: "foundation-f05-test-planning"
domainId: "foundation"
moduleId: "foundation-f05"
slug: "test-planning"
title: "Lập kế hoạch kiểm thử"
locale: "vi"
version: 1
---

## Đọc một Test Plan

**Test Planning** (việc xác định mục tiêu và tổ chức công việc kiểm thử) giúp nhóm chọn việc khả thi dựa trên yêu cầu, rủi ro và nguồn lực. **Test Plan** (kế hoạch ghi lại phạm vi, cách kiểm và điều kiện thực hiện) giữ các quyết định đó để nhóm phối hợp. Một **Test Case** (mô tả cách kiểm một tình huống với dữ liệu và kết quả mong đợi) không thay cho cả kế hoạch. **Test Strategy** (định hướng chung) giúp nhóm chọn **Test Approach** (cách kiểm phù hợp với mục tiêu và bối cảnh). Kế hoạch đặt cách kiểm vào lịch và nguồn lực cụ thể, không nhất thiết phải có ba tài liệu riêng.

Ở Project B, một cửa hàng giả lập, kế hoạch trả lời bốn câu:

- **Kiểm gì?** Số lượng nguyên, phí, trạng thái đơn và thời gian hiện phí; ưu tiên sai phí và sai trạng thái. Không nối nhà cung cấp thanh toán thật.
- **Kiểm bằng cách nào?** Chạy thủ công trên TEST, môi trường kiểm thử. Ghi bản chạy và so điều nhìn thấy với quy tắc đặt hàng.
- **Ai làm, cần gì?** Một tester không viết mã checkout chạy ca; người phụ trách bản chạy cấp đúng phiên bản; người chuẩn bị dữ liệu cấp giỏ và đơn. Tester báo ngay người có thể gỡ vướng khi bị chặn.
- **Khi nào bắt đầu và chốt?** Xếp lịch trong giới hạn người, thời gian và ngân sách, giữ thứ tự thanh toán trước nhận hàng nếu dùng chung đơn. Dự kiến có đơn riêng còn Chờ thanh toán cho ca hủy. Theo dõi số ca ưu tiên đã chạy trên tổng số ca ưu tiên đã chọn.

**Đo thời gian hiện phí riêng:** Dùng giỏ hợp lệ của khách không phải thành viên, tiền hàng 499.000 đồng, trước xác nhận đơn. Giữ đúng môi trường, phiên làm việc và cấu hình trình duyệt tham chiếu; không tạo thêm tải. Từ lúc mở màn hình xem lại đến khi thấy phí không quá 2 giây trong thiết lập này.

## Từ điều kiện bắt đầu đến báo kết quả

1. **Entry Criteria** (điều kiện cần có để bắt đầu): kiểm đúng bản, quy tắc đủ rõ, môi trường và dữ liệu phù hợp. Nếu thiếu, gỡ vướng hoặc đổi lịch. Chỉ chạy ca độc lập đã sẵn sàng nếu nhóm đồng ý. Thiếu đơn riêng chặn ca hủy nhưng ca phí vẫn có thể chạy khi đủ điều kiện.
2. **Chạy và ghi kết quả:** so **Actual Result** (kết quả quan sát được) với **Expected Result** (kết quả mong đợi). **Acceptance Criteria** (điều kiện tính năng cần đáp ứng để được chấp nhận) là căn cứ thuộc về sản phẩm, chẳng hạn phí phải hiện trước khi xác nhận đơn.
3. **Exit Criteria** (điều cần đạt để coi phần kiểm thử là hoàn tất): ví dụ đã chạy đủ ca ưu tiên bắt buộc, xử lý vướng mắc theo quy ước và báo phần chưa đánh giá. Nếu đạt, ghi hoàn tất và báo kết quả. Nếu chưa đạt, kiểm tiếp khi có thể; nếu phải dừng, ghi điều kiện chưa đạt và chuyển phần chưa kiểm cùng rủi ro cho người có thẩm quyền.

**Ví dụ giả lập:** Quy tắc miễn phí áp dụng cho thành viên hoặc giỏ có tiền hàng từ 500.000 đồng; ngoài hai điều kiện đó, phí là 30.000 đồng. TC04 (thành viên, 499.000 đồng) thấy phí 0 đồng nên đạt. TC05 (không phải thành viên, 499.000 đồng) cũng thấy 0 đồng nên không đạt. TC09 (hủy đơn còn Chờ thanh toán) thiếu đơn riêng nên bị chặn trước khi chạy. Đã chạy **2/3 ca bắt buộc**, một ca đạt. Khi phải dừng, tester báo lỗi phí và ca hủy chưa chạy, không ghi hoàn tất. Người có quyền cân nhắc lùi lịch hoặc chấp nhận rủi ro trong phạm vi quy định. Chấp nhận rủi ro không cho phép bỏ qua yêu cầu bắt buộc, không đổi kết quả ca và không thay cho phê duyệt phát hành.

## Tester góp gì khi lập kế hoạch?

- **Release Planning** (lập kế hoạch đợt phát hành): góp ý về phạm vi, cách kiểm, rủi ro, công kiểm dự kiến và điều kiện cần chuẩn bị, như đơn riêng cho ca hủy nếu đợt này kiểm cả trạng thái đơn.
- **Iteration Planning** (lập kế hoạch một vòng làm việc): với phần phí đã chọn, giúp chia và ước lượng việc chuẩn bị giỏ, viết ca, chạy và ghi kết quả.

Ở cả hai mức, tester giúp làm rõ **User Story** (mô tả điều người dùng cần và lý do) và Acceptance Criteria. Ví dụ, giỏ hợp lệ của khách không phải thành viên có đúng 500.000 đồng tiền hàng phải thấy phí 0 đồng ở màn hình xem lại trước xác nhận đơn. Biết cần chuẩn bị gì và nhìn ở đâu làm tăng **Testability** (mức độ có thể kiểm thử được).

## Đọc thêm

- [ISTQB CTFL v4.0.1, §§5.1.1–5.1.3: Lập kế hoạch kiểm thử](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=47)
- [ISTQB CTAL-TM v3.0, §0.11: phân biệt Test Strategy và Test Approach](https://istqb.org/wp-content/uploads/2026/08/ISTQB_CTAL-TM_Syllabus_v3.0.pdf#page=14)
