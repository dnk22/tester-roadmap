---
lessonId: "newbie-n06-session-cookie-token"
domainId: "newbie"
moduleId: "newbie-n06"
slug: "session-cookie-token"
title: "Session, Cookie và Token"
locale: "vi"
version: 1
---

## Hai cách nhận ra phiên hoặc quyền

Phiên là trạng thái gắn các thao tác với lần xác thực.

**A. Cookie mang mã phiên:** sau xác thực, máy chủ tạo phiên và gửi cookie có mã phiên (không phải mã tài khoản). Trình duyệt gửi lại cookie khi phù hợp. Máy chủ tra phiên, rồi xét quyền. Cookie cũng có thể chỉ giữ giao diện tối, không liên quan đăng nhập.

**B. Bên cấp token và dịch vụ tài nguyên:** sau luồng được chấp thuận, bên cấp gửi **access token**; ứng dụng dùng nó với dịch vụ tài nguyên, nơi kiểm tra hiệu lực/phạm vi và quyền. Nếu có **refresh token**, ứng dụng dùng nó với bên cấp để lấy access token mới, không dùng nó để mở tài nguyên. Access token hết hạn chưa nhất thiết làm phiên đăng nhập kết thúc: nếu hệ thống hỗ trợ làm mới và refresh token còn hợp lệ, ứng dụng có thể lấy access token mới. Nếu refresh token hết hạn hoặc không còn hợp lệ, có thể phải xác thực lại. Token không nhất thiết là JWT; hai cách có thể kết hợp.

## Khi nào mất quyền dùng tiếp?

- **Không hoạt động:** đếm từ hoạt động hợp lệ cuối. **Hạn tổng thể:** tính từ xác thực hoặc xác thực lại; thao tác thường có thể không kéo dài.
- **Remember Me** không hứa vô hạn hay lưu mật khẩu. **Logout** có thể chỉ đóng phiên thiết bị này, không phải mọi máy hay cả nhà cung cấp.

Hai máy A/B dùng cùng tài khoản, phiên riêng, hết hạn sau 15 phút không hoạt động. A logout 09:05; 09:06 A phải đăng nhập lại còn B mở lịch được. B không hoạt động thêm; 09:22 đã qua 16 phút, B phải xác thực lại. Trang cũ sau Back không chứng minh lần đọc mới được phép. Ghi thiết bị, mốc và kết quả, không ghi token.

## Tài liệu tham khảo

- [MDN: Cách trình duyệt dùng cookie HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies)
- [NIST SP 800-63B-4: Quản lý phiên xác thực](https://pages.nist.gov/800-63-4/sp800-63b.html#sessmgmt)
- [IETF RFC 6749: Access token và refresh token](https://www.rfc-editor.org/rfc/rfc6749.html#section-1.4)
