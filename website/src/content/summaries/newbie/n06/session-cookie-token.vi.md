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

**Session** (phiên sử dụng gắn với lần xác thực) giúp ứng dụng nối yêu cầu mới với lần đăng nhập đã thành công. Hai mô hình sau phân biệt nơi giữ hoặc kiểm tra trạng thái với giá trị ứng dụng mang theo.

### A. Máy chủ giữ phiên, trình duyệt mang mã

Sau khi xác thực thành công, máy chủ tạo phiên và đặt **Cookie** (dữ liệu trình duyệt lưu và gửi theo quy tắc HTTP) mang **Session ID** (mã để tìm lại phiên, không phải mã tài khoản). Khi mở lịch, trình duyệt gửi cookie nếu đáp ứng quy tắc về nơi nhận, đường dẫn và thời hạn.

Máy chủ tìm phiên theo mã và kiểm tra phiên còn hiệu lực rồi mới xét quyền xem lịch. Nếu phiên không hợp lệ, ứng dụng có thể yêu cầu đăng nhập lại. Cookie lưu giao diện tối là một ví dụ không liên quan đến đăng nhập; có cookie không chứng minh phiên hợp lệ.

### B. Hai token đi tới hai nơi

**Token** (giá trị đại diện cho thông tin hoặc quyền theo quy định của hệ thống) có thể được cấp cho ứng dụng sau khi luồng xác thực hoặc cấp quyền được chấp thuận.

- **Access Token** (giá trị dùng để truy cập tài nguyên trong phạm vi và thời hạn đã cấp): bên cấp gửi cho ứng dụng. Khi mở lịch, ứng dụng gửi nó cho dịch vụ lịch để dịch vụ kiểm tra token và quyền xem lịch.
- **Refresh Token** (giá trị xin access token mới nếu hệ thống hỗ trợ): bên cấp có thể cấp thêm cho ứng dụng. Khi cần làm mới và refresh token còn hợp lệ, ứng dụng chỉ gửi nó cho bên cấp. Bên cấp trả access token mới cho ứng dụng. Ứng dụng không dùng refresh token để mở lịch.

Hai vai trò có thể nằm trên cùng máy chủ. Cookie và token có thể được dùng cùng nhau; không có cách lưu hoặc định dạng chung bắt buộc như JWT (một định dạng token).

## Thời hạn và phạm vi đăng xuất

- **Không hoạt động:** đếm từ lần hoạt động hợp lệ gần nhất. **Hạn tổng thể:** tính từ lần xác thực hoặc xác thực lại, việc dùng ứng dụng đều đặn có thể không dời hạn này.
- **Hạn access token:** hết hạn token không nhất thiết là hết phiên. Nếu không làm mới được, ứng dụng có thể yêu cầu xác thực lại.
- **Remember Me** (ghi nhớ đăng nhập) có thể giữ hoặc khôi phục đăng nhập theo chính sách, không có nghĩa lưu mật khẩu hoặc giữ phiên mãi. Tải lại cùng tab, mở lại trình duyệt, chờ không hoạt động và dùng thiết bị khác là các điều kiện khác nhau.
- Đăng xuất trên thiết bị này, đăng xuất khỏi mọi thiết bị và kết thúc phiên ở nhà cung cấp là ba phạm vi khác nhau. Trang cũ khi bấm Quay lại không chứng minh yêu cầu mở mới được chấp nhận.

## Đọc bốn mốc của hai thiết bị

Hai thiết bị A và B dùng chung một tài khoản, nhưng có phiên riêng. Yêu cầu của ví dụ: hết phiên sau 15 phút không có hoạt động hợp lệ; đăng xuất chỉ trên thiết bị hiện tại.

1. **09:00:** A và B đều đã đăng nhập.
2. **09:05:** A đăng xuất. Chưa có kết quả mở lịch của B ở mốc này.
3. **09:06:** A mở lại lịch và thấy màn hình đăng nhập; B mở lịch thành công.
4. **09:22:** B không hoạt động thêm sau 09:06. Đã qua 16 phút, vượt giới hạn 15 phút, nên B phải xác thực lại khi mở lịch.

Khi bàn giao kết quả, ghi thiết bị hoặc hồ sơ trình duyệt, mốc hoạt động hợp lệ cuối, thao tác và kết quả của lần mở mới. Không cần ghi mã phiên hoặc token.

## Tài liệu tham khảo

- [MDN: Cách trình duyệt dùng cookie HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies)
- [NIST SP 800-63B-4: Quản lý phiên xác thực](https://pages.nist.gov/800-63-4/sp800-63b.html#sessmgmt)
- [IETF RFC 6749: Access token và refresh token](https://www.rfc-editor.org/rfc/rfc6749.html#section-1.4)
