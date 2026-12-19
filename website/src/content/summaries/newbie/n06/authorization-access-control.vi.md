---
lessonId: "newbie-n06-authorization-access-control"
domainId: "newbie"
moduleId: "newbie-n06"
slug: "authorization-access-control"
title: "Phân quyền và kiểm soát truy cập"
locale: "vi"
version: 1
---

## Cách đọc quyền

Xác thực kiểm tra tài khoản đang dùng phiên; phân quyền quyết định tài khoản đó được làm gì trên tài nguyên nào. Vai trò gom quyền theo nhiệm vụ; việc được xem dữ liệu nào còn có thể phụ thuộc chủ sở hữu hoặc chi nhánh. Ẩn nút chỉ là hành vi UI, máy chủ phải thực thi quyền trên yêu cầu.

## 401, 403 và 404

401: thiếu thông tin xác thực hợp lệ. 403: máy chủ hiểu nhưng từ chối; có thể do thiếu quyền theo hợp đồng. Có thể trả 404 để không tiết lộ tài nguyên; không suy ra tài nguyên đã xóa. Luôn dựa vào hợp đồng của ca thử.

## Mẫu bàn giao

Tại cổng giả lập A sở hữu D17, B sở hữu D21; khách chỉ được đọc đơn của mình và không được duyệt. Quy tắc trả 403, không trả dữ liệu nếu đọc ngoài phạm vi. B có phiên: D21 trả 200 như mong đợi; D17 cũng trả 200 kèm chi tiết, trái kỳ vọng. Ghi alias, mốc, cùng thao tác, tài nguyên, kết quả và phạm vi kết luận. Chưa biết nguyên nhân; không cần thử trên hệ thống thật.

## Tài liệu tham khảo

- [NIST: Kiểm soát truy cập theo vai trò](https://csrc.nist.gov/projects/role-based-access-control)
- [OWASP: Kiểm tra quyền truy cập](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
- [IETF RFC 9110: Trạng thái HTTP 401, 403 và 404](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.2)
