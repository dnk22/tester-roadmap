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

A chọn tài khoản. Hệ thống kiểm tra bằng chứng và điều kiện: nếu đạt, xác thực thành công và tạo phiên khi thiết kế yêu cầu. Trong ca thử A cần mật khẩu và OTP từ thiết bị liên kết; mật khẩu đúng, OTP hết hạn làm ca thất bại, không có phiên mới. Xác thực xong vẫn chưa có quyền chung trên dữ liệu.

| Yếu tố             | Ví dụ                                                 |
| ------------------ | ----------------------------------------------------- |
| Điều biết          | Mật khẩu hoặc PIN bí mật.                             |
| Điều có            | Khả năng kiểm soát thiết bị đã liên kết.              |
| Đặc điểm sinh trắc | Vân tay có thể chỉ mở khóa phương thức trên thiết bị. |

MFA dùng ít nhất hai loại yếu tố: mật khẩu + câu trả lời đã nhớ vẫn chỉ là điều biết. OTP là mã một lần; cần biết nó chứng minh điều gì và có yếu tố khác không.

## Đăng nhập qua nhà cung cấp và khôi phục

Lịch và Chi phí cùng tin cậy nhà cung cấp Công ty. Có thể dùng lại phiên tại Công ty khi chuyển ứng dụng (SSO), nhưng phiên, quyền và đăng xuất của Lịch/Chi phí vẫn theo chính sách từng nơi. Cùng có nút “Đăng nhập qua Công ty” chưa chứng minh SSO.

Khôi phục là đường lấy lại quyền dùng tài khoản; đặt lại chỉ đổi mật khẩu khi đủ điều kiện. Không suy ra đã đăng nhập hoặc tất cả phiên cũ bị thu hồi. Ghi bước, trạng thái và kết quả, không ghi mã.

## Tài liệu tham khảo

- [NIST SP 800-63B-4: Phương thức xác thực và yếu tố](https://pages.nist.gov/800-63-4/sp800-63b.html)
- [NIST SP 800-63C-4: Liên kết định danh và đăng nhập một lần](https://pages.nist.gov/800-63-4/sp800-63c.html)
