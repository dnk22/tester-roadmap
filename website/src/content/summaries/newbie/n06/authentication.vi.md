---
lessonId: "newbie-n06-authentication"
domainId: "newbie"
moduleId: "newbie-n06"
slug: "authentication"
title: "Xác thực người dùng"
locale: "vi"
version: 1
---

## Từ định danh đến phiên

Định danh chỉ ra tài khoản. Xác thực kiểm tra người thao tác có kiểm soát phương thức đã gắn với tài khoản hay không. Thành công có thể tạo phiên, không tự cấp mọi quyền.

## Yếu tố và phương thức

Ba loại yếu tố: điều biết (mật khẩu), điều có (thiết bị đã liên kết) và đặc điểm sinh trắc. MFA kết hợp ít nhất hai loại. Hai bí mật thuộc cùng loại không thành MFA. OTP là mã một lần; chỉ nhìn màn hình OTP không đủ biết dùng bao nhiêu yếu tố. Sinh trắc trên thiết bị có thể chỉ mở khóa phương thức; không suy ra máy chủ nhận mẫu vân tay. SSO dùng một phiên xác thực chung để vào các ứng dụng tin cậy, nhưng phiên và quyền của mỗi ứng dụng có thể riêng.

## Ca thử

Tài khoản A yêu cầu mật khẩu và mã từ thiết bị liên kết; quy tắc không tạo phiên nếu mã hết hạn. Mật khẩu đúng nhưng mã hết hạn vẫn chưa đăng nhập. Khôi phục giúp lấy lại quyền dùng tài khoản theo chính sách; đặt lại mật khẩu thay mật khẩu, không tự chứng minh đăng nhập hoặc thu hồi phiên cũ. Ghi bước và trạng thái, không ghi mã hay mật khẩu.

## Tài liệu tham khảo

- [NIST SP 800-63B-4: Phương thức xác thực và yếu tố](https://pages.nist.gov/800-63-4/sp800-63b.html)
- [NIST SP 800-63C-4: Liên kết định danh và đăng nhập một lần](https://pages.nist.gov/800-63-4/sp800-63c.html)
