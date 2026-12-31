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

**Failure** là biểu hiện hệ thống không hoạt động như mong đợi khi thực thi. Nó có thể do một **Defect** (khiếm khuyết trong sản phẩm công việc), nhưng chưa chỉ ra lỗi ở đâu hay **Error** (sai sót của con người) nào dẫn đến lỗi. **Defect Report** (báo lỗi) giúp nhóm xem xét, thử lại và theo dõi vấn đề dù chưa rõ nguyên nhân.

Tách **Expected Result** (kết quả mong đợi theo quy tắc) và **Actual Result** (kết quả quan sát được). Ghi tiêu đề ngắn, bản chạy, môi trường, dữ liệu, thao tác và bằng chứng; thêm mã báo cáo, ngày quan sát, người ghi, vai trò, trạng thái nếu đã có. Chỉ chia sẻ ảnh hay log liên quan khi được phép và không lộ thông tin nhạy cảm.

### Ví dụ: phí của giỏ không phải thành viên

Khác với câu “Phí giao hàng bị lỗi”, báo cáo TC05 của cửa hàng giả lập Project B chỉ rõ giỏ và bước kiểm. Cần hỏi thêm nếu nhãn 1.4.2 chưa xác định đúng bản chạy hoặc thiếu thiết lập liên quan.

- **Tiêu đề:** Xem lại đơn: giỏ không phải thành viên, tiền hàng 499.000 đồng hiện phí 0 đồng.
- **Điều kiện:** Bản 1.4.2 trên TEST (môi trường kiểm thử), giỏ giả lập hợp lệ của khách không phải thành viên, tiền hàng 499.000 đồng.
- **Cách thử:** Mở giỏ đã chuẩn bị, vào màn hình xem lại đơn, chưa xác nhận đơn. Đọc phí giao hàng.
- **Mong đợi:** 30.000 đồng. Quy tắc B02 miễn phí cho thành viên hoặc khách có tiền hàng từ 500.000 đồng; các trường hợp khác trả 30.000 đồng.
- **Quan sát và nguồn:** Màn hình hiện 0 đồng theo dòng kết quả giả lập TC05. Bài không cung cấp ảnh, log, thời điểm quan sát cụ thể hoặc số lần lặp.
- **Ảnh hưởng và đề xuất:** Phí người mua thấy thấp hơn quy tắc, có nguy cơ thu thiếu nếu dùng số đó khi tính tiền. Đề nghị xem xét sớm vì rủi ro sai phí quan trọng; chưa đủ cơ sở gán mức chính thức hay kết luận nguyên nhân.

## Ảnh hưởng khác với độ ưu tiên

**Severity** là mức độ ảnh hưởng đối với người dùng hoặc hệ thống. **Priority** là mức ưu tiên xử lý ở thời điểm và bối cảnh hiện tại. Cùng một mức chênh lệch trên mỗi giỏ, lỗi có thể cần sửa gấp hơn nếu luồng sắp đến tay người dùng và chưa có cách làm tạm. Nếu phạm vi người bị ảnh hưởng thay đổi, nhóm cũng có thể phải đánh giá lại Severity. Không dùng điểm rủi ro thay cho hai đánh giá này.

## Từ lúc ghi nhận đến khi đóng báo lỗi

**Triage** là bước xem xét và phân loại báo lỗi. Nhóm có thể chọn một trong các hướng sau; tên trạng thái và quyền chuyển trạng thái tùy quy trình của nhóm.

- **Thiếu dữ kiện:** Hỏi thêm rồi xem xét lại.
- **Báo trùng:** Liên kết báo cáo gốc, giữ bằng chứng bổ sung.
- **Đúng quy tắc:** Ghi lý do; cân nhắc yêu cầu thay đổi nếu cần hành vi mới.
- **Hoãn sửa:** Ghi lý do, người theo dõi và mốc xem lại.
- **Chọn sửa:** Chờ đúng bản chứa phần sửa và điều kiện kiểm có thể so với lần phát hiện.

**Confirmation Testing** (kiểm thử để xác nhận lỗi đã được sửa) chạy lại tình huống ban đầu. Với TC05, dùng giỏ không phải thành viên có tiền hàng 499.000 đồng trên đúng bản chứa phần sửa, rồi so phí hiển thị trước khi xác nhận đơn với 30.000 đồng. Nếu hành vi đúng và đủ bằng chứng, cập nhật kết quả và đóng theo quy ước; nếu lỗi vẫn xuất hiện, ghi kết quả và mở lại. Thiếu bản sửa, dữ liệu hoặc điều kiện thì vẫn chưa xác nhận được.

**Regression Testing** (kiểm thử để phát hiện tác động ngoài ý muốn của thay đổi) kiểm lại các hành vi có thể bị ảnh hưởng. Hai ca miễn phí TC04 và TC06 đạt không thay cho xác nhận TC05. Phạm vi hồi quy tùy phần sửa; không phải điều kiện đóng chung cho mọi báo lỗi.

## Đọc thêm

- [ISTQB CTFL v4.0.1, §5.5: Quản lý lỗi](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=56)
- [ISTQB CTFL v4.0.1, §2.2.3: Kiểm thử xác nhận và hồi quy](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=30)
