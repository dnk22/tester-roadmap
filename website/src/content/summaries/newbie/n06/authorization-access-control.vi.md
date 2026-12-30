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

**Authentication** (xác thực) là việc kiểm tra bằng chứng cho thấy người đăng nhập kiểm soát phương thức xác thực gắn với tài khoản. Kiểm tra phiên xét trạng thái xác thực còn hiệu lực hay không. **Authorization** (xét quyền làm một thao tác trên tài nguyên) cần đủ bốn phần: ai, làm gì, trên đối tượng nào và trong điều kiện nào.

**Permission** (quyền làm một thao tác cụ thể) khác với **Role** (nhóm quyền theo nhiệm vụ). **RBAC** (Role-Based Access Control, kiểm soát truy cập theo vai trò) xét quyền dựa trên vai trò. Ứng dụng còn có thể giới hạn dữ liệu được truy cập theo chủ sở hữu hoặc chi nhánh.

Ví dụ: A sở hữu D17 ở Bắc, B sở hữu D21 ở Nam, C là nhân viên Bắc. Cả ba có phiên hợp lệ; các điều kiện nghiệp vụ khác để duyệt đơn đều đã đạt.

**Quyền xem**

| Tài khoản | D17   | D21   |
| --------- | ----- | ----- |
| A         | Có    | Không |
| B         | Không | Có    |
| C         | Có    | Không |

**Quyền duyệt**

| Tài khoản | D17   | D21   |
| --------- | ----- | ----- |
| A         | Không | Không |
| B         | Không | Không |
| C         | Có    | Không |

A và B cùng là khách nhưng chỉ A được xem D17, vì đó là đơn của A. Trên chính D17, A được xem nhưng không được duyệt; C được duyệt trong điều kiện đã nêu. Giao diện hiện hoặc ẩn nút không thay thế việc máy chủ xét quyền. Được phép duyệt không có nghĩa đơn đã được duyệt.

## Đọc mã trả về và dòng quan sát

- **401:** Yêu cầu thiếu thông tin xác thực hợp lệ cho tài nguyên đó.
- **403:** Máy chủ hiểu yêu cầu nhưng từ chối thực hiện.
- **404:** Có thể dùng để không tiết lộ sự tồn tại của tài nguyên mà người dùng không được xem. Mã 404 riêng lẻ không chứng minh đơn đã bị xóa hay không tồn tại.

Giao diện có thể đưa người dùng về màn hình đăng nhập theo thiết kế. Trong cổng giả lập, thiếu phiên hợp lệ phải trả **401**, không có chi tiết đơn. Có phiên hợp lệ nhưng đọc đơn ngoài phạm vi phải trả **403**, không có chi tiết đơn. Nút duyệt chỉ hiện cho nhân viên có quyền.

1. **10:00:** A có phiên, xem D17 của mình. Mã 200, có tên mặt hàng giả lập, không có nút duyệt.
2. **10:02:** B có phiên, xem D21 của mình. Mã 200, thấy đúng mặt hàng, không có nút duyệt.
3. **10:03:** B có phiên, đọc D17 ngoài phạm vi. Mã 200, có chi tiết mặt hàng D17.
4. **10:06:** Không có phiên khi mở vùng chi tiết. Mã 401, không trả chi tiết đơn.
5. **10:09:** C có phiên, xem D17 thuộc Bắc. Mã 200, có nút duyệt; C không thực hiện thao tác duyệt.

Ở mốc 10:06, phải so với quy định thiếu phiên, không phải quy định đọc ngoài phạm vi. Cả mã 401 và việc không có chi tiết đơn đều đúng yêu cầu.

**Tự đối chiếu:** Dựa vào năm dòng quan sát trên, bạn hãy viết ba dòng:

1. Chỉ ra mốc không đúng yêu cầu, tài khoản hoặc trạng thái phiên và quy định bị vi phạm.
2. So sánh mã trả về và việc có hay không có chi tiết đơn giữa kỳ vọng và thực tế.
3. Nêu điều chưa thể kết luận; không suy đoán nguyên nhân nội bộ hay kết quả của thao tác chưa thực hiện.

## Tài liệu tham khảo

- [NIST: Kiểm soát truy cập theo vai trò](https://csrc.nist.gov/projects/role-based-access-control)
- [OWASP: Kiểm tra quyền truy cập](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
- [IETF RFC 9110: Trạng thái HTTP 401, 403 và 404](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.2)
