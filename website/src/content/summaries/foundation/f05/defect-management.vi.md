---
lessonId: "foundation-f05-defect-management"
domainId: "foundation"
moduleId: "foundation-f05"
slug: "defect-management"
title: "Quản lý lỗi"
locale: "vi"
version: 1
---

## Báo lỗi để người khác có thể thử lại

**Failure** là biểu hiện hệ thống không hoạt động như mong đợi khi thực thi. Biểu hiện đó có thể do một **Defect** (khiếm khuyết trong sản phẩm công việc), nhưng không chỉ ra lỗi nằm ở đâu hay **Error** nào (sai sót của con người) đã dẫn đến nó. **Defect Report** là báo cáo giúp nhóm xem xét, thử lại và theo dõi một vấn đề, kể cả khi chưa rõ nguyên nhân.

Một báo lỗi cần tách **Expected Result** (kết quả mong đợi theo quy tắc) và **Actual Result** (kết quả quan sát được). Ghi tiêu đề ngắn, bản chạy, môi trường, dữ liệu, thao tác và bằng chứng liên quan. Thêm mã báo cáo, người ghi và vai trò, ngày quan sát và trạng thái khi thông tin ấy đã có. Ảnh hay log chỉ có ích khi liên quan, được phép chia sẻ và không lộ thông tin nhạy cảm.

### Ví dụ: phí của giỏ không phải thành viên

“Phí giao hàng bị lỗi” không cho người nhận biết cần dùng giỏ nào hay nhìn ở bước nào. So với câu đó, báo cáo TC05 của cửa hàng giả lập Project B có đủ điều kiện để thử lại.

- **Tiêu đề:** Xem lại đơn: giỏ không phải thành viên, tiền hàng 499.000 đồng hiện phí 0 đồng.
- **Điều kiện:** Bản 1.4.2 trên TEST (môi trường kiểm thử), giỏ giả lập hợp lệ của khách không phải thành viên, tiền hàng 499.000 đồng.
- **Cách thử:** Mở giỏ đã chuẩn bị, vào màn hình xem lại đơn, chưa xác nhận đơn. Đọc phí giao hàng.
- **Mong đợi:** 30.000 đồng. Quy tắc B02 miễn phí cho thành viên hoặc khách có tiền hàng từ 500.000 đồng; các trường hợp khác trả 30.000 đồng.
- **Quan sát và nguồn:** Màn hình hiện 0 đồng theo dòng kết quả giả lập TC05. Bài không cung cấp ảnh, log, thời điểm quan sát cụ thể hoặc số lần lặp.
- **Ảnh hưởng và đề xuất:** Người mua có thể thấy phí thấp hơn quy tắc. Chỉ có nguy cơ thu thiếu nếu mức phí này còn được dùng khi tính tiền. Ưu tiên đưa vấn đề ra xem xét sớm vì sai phí là rủi ro quan trọng trong ví dụ; chưa đủ cơ sở gán mức chính thức hay kết luận nguyên nhân.

## Ảnh hưởng khác với độ ưu tiên

**Severity** là mức độ ảnh hưởng đối với người dùng hoặc hệ thống. **Priority** là mức ưu tiên xử lý ở thời điểm và bối cảnh hiện tại. Cùng một mức chênh lệch trên mỗi giỏ, lỗi có thể cần sửa gấp hơn nếu luồng sắp đến tay người dùng và chưa có cách làm tạm. Nếu phạm vi người bị ảnh hưởng thay đổi, nhóm cũng có thể phải đánh giá lại Severity. Không dùng điểm rủi ro thay cho hai đánh giá này.

## Từ lúc ghi nhận đến khi đóng báo lỗi

1. **Ghi nhận rồi triage** (xem xét thông tin, phân loại và chọn cách xử lý).
   - Thiếu dữ kiện: hỏi bổ sung rồi xem xét lại.
   - Trùng: liên kết báo cáo gốc và xử lý bản trùng theo quy ước.
   - Không phải lỗi: ghi rõ lý do từ chối, hoặc chuyển yêu cầu thay đổi nếu phù hợp.
   - Có lỗi nhưng chưa sửa: ghi lý do hoãn, người theo dõi và mốc xem lại nếu có.
   - Chọn sửa: chờ đúng bản có thay đổi.
2. **Có bản sửa thì làm Confirmation Testing** (kiểm thử để xác nhận lỗi đã được sửa). Chạy lại tình huống phát hiện lỗi trong điều kiện có thể so sánh, trên bản chứa phần sửa.
   - Đúng kết quả mong đợi và đủ bằng chứng: cập nhật và đóng theo quy ước.
   - Lỗi vẫn xuất hiện: ghi kết quả mới và mở lại báo lỗi theo quy ước.
   - Chưa xác nhận được bản, dữ liệu hay điều kiện: chưa có kết quả xác nhận.

TC05 yêu cầu kiểm lại đúng tình huống không phải thành viên, tiền hàng 499.000 đồng, trước khi xác nhận đơn. **Regression Testing** (kiểm thử để phát hiện tác động ngoài ý muốn của thay đổi) xem các hành vi liên quan còn đúng không. Hai việc trả lời hai câu hỏi khác nhau. Trạng thái “đã sửa” do người phát triển báo chưa phải kết quả của lần kiểm mới.

## Đọc thêm

- [ISTQB CTFL v4.0.1, §5.5: Quản lý lỗi](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=56)
- [ISTQB CTFL v4.0.1, §2.2.3: Kiểm thử xác nhận và hồi quy](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=30)
