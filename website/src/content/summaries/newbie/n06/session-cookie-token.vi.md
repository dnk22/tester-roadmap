---
lessonId: "newbie-n06-session-cookie-token"
domainId: "newbie"
moduleId: "newbie-n06"
slug: "session-cookie-token"
title: "Session, Cookie và Token"
locale: "vi"
version: 1
---

## Phiên và vật mang thông tin

Phiên là trạng thái gắn các thao tác với lần xác thực. Một mô hình: máy chủ tạo phiên và gửi mã phiên bằng cookie; trình duyệt gửi lại cookie khi đúng điều kiện, máy chủ kiểm tra phiên và quyền. Cookie có thể chỉ phục vụ giao diện, không phải bằng chứng đang đăng nhập. Trong cơ chế dùng token, access token cho truy cập tài nguyên trong phạm vi đã cấp; refresh token (nếu có) dùng để xin access token mới. Không giả định token là JWT.

## Hết hạn và đăng xuất

Mốc không hoạt động đếm từ lần hoạt động hợp lệ cuối; mốc tổng thể tính theo chính sách xác thực hoặc xác thực lại. Remember Me không có nghĩa phiên vô hạn hay lưu mật khẩu. Nếu đăng xuất chỉ áp dụng A thì B có thể còn phiên. Trang cũ sau Back không chứng minh yêu cầu mới được phép.

## Ca thử có thể lặp lại bằng dữ liệu giả lập

A đăng xuất 09:05, B hoạt động 09:06. Yêu cầu là đăng xuất cục bộ và hết hạn sau 15 phút không thao tác. A phải đăng nhập lại khi mở lịch mới, B còn dùng được lúc 09:06 nhưng cần xác thực lại lúc 09:22 nếu không thao tác thêm. Ghi thiết bị, mốc và kết quả; không ghi mã phiên, cookie hay token.

## Tài liệu tham khảo

- [MDN: Cách trình duyệt dùng cookie HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies)
- [NIST SP 800-63B-4: Quản lý phiên xác thực](https://pages.nist.gov/800-63-4/sp800-63b.html#sessmgmt)
- [IETF RFC 6749: Access token và refresh token](https://www.rfc-editor.org/rfc/rfc6749.html#section-1.4)
