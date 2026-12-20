---
lessonId: "newbie-n06-authorization-access-control"
domainId: "newbie"
moduleId: "newbie-n06"
slug: "authorization-access-control"
title: "Phân quyền và kiểm soát truy cập"
locale: "vi"
version: 1
---

## Đọc một quyết định truy cập

**Xác thực** kiểm tra bằng chứng gắn với tài khoản. **Kiểm tra phiên** xét trạng thái xác thực còn hiệu lực không. **Phân quyền** xét chủ thể, thao tác, tài nguyên và điều kiện. Từng đăng nhập không chứng minh phiên còn hiệu lực hay có quyền trên một đơn. Vai trò gom quyền; phạm vi còn tùy chủ sở hữu hoặc chi nhánh.

| Có phiên hợp lệ  | Xem D17 Bắc | Xem D21 Nam | Duyệt D17 | Duyệt D21 |
| ---------------- | ----------- | ----------- | --------- | --------- |
| A, sở hữu D17    | Có          | Không       | Không     | Không     |
| B, sở hữu D21    | Không       | Có          | Không     | Không     |
| C, nhân viên Bắc | Có          | Không       | Có        | Không     |

Mẫu giả định các điều kiện khác để duyệt đã đạt. So A và B khi cùng xem D17 để thấy giới hạn theo dữ liệu. So A và C trên D17 khi duyệt để thấy quyền theo chức năng. Ẩn nút chỉ cho biết UI làm gì; dịch vụ phải kiểm tra quyền và chưa thể kết luận từ một nút.

## Đối chiếu dấu vết đã cấp

401: thiếu xác thực hợp lệ. 403: dịch vụ hiểu nhưng từ chối. Có thể dùng 404 để không lộ tài nguyên ngoài quyền; riêng mã 404 không cho biết đơn đã xóa. Cổng giả lập quy định đọc ngoài phạm vi phải trả 403 và không có chi tiết.

B đọc D21 của mình được 200; dấu vết đã cấp lúc 10:03 cho B đọc D17 lại là **200 có chi tiết**, khác kỳ vọng 403 không dữ liệu. Ghi tài khoản thử, thao tác, đơn, thời điểm và hai kết quả; chưa biết nguyên nhân nội bộ. Không gửi lại yêu cầu.

## Tài liệu tham khảo

- [NIST: Kiểm soát truy cập theo vai trò](https://csrc.nist.gov/projects/role-based-access-control)
- [OWASP: Kiểm tra quyền truy cập](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
- [IETF RFC 9110: Trạng thái HTTP 401, 403 và 404](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.2)
