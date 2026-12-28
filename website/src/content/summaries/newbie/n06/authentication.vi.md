---
lessonId: "newbie-n06-authentication"
domainId: "newbie"
moduleId: "newbie-n06"
slug: "authentication"
title: "Xác thực người dùng"
locale: "vi"
version: 1
---

## Chọn tài khoản và xác thực

Tên đăng nhập cho biết người dùng muốn vào tài khoản nào. **Authentication** (xác thực) kiểm tra bằng chứng xem người dùng có kiểm soát phương thức đã gắn với tài khoản đó không. **Authorization** (phân quyền) là quyết định riêng về thao tác và dữ liệu được phép dùng.

Trong hai lượt thử của A, ứng dụng yêu cầu đúng mật khẩu và **OTP** (One-Time Password, mã dùng một lần) từ thiết bị đã liên kết. A chọn cùng một tài khoản và dùng đúng mật khẩu ở cả hai lượt.

| Lượt của A   | OTP từ thiết bị đã liên kết                    | Kết quả xác thực | Điều xảy ra tiếp theo                                                        |
| ------------ | ---------------------------------------------- | ---------------- | ---------------------------------------------------------------------------- |
| Đủ điều kiện | Mã còn hiệu lực; A đáp ứng mọi điều kiện khác. | Thành công.      | Có phiên mới nếu thiết kế yêu cầu.                                           |
| Mã hết hạn   | Mã mẫu đã hết hạn.                             | Bị từ chối.      | Không có phiên mới. Màn hình vẫn ở bước xác thực; cách đi tiếp tùy sản phẩm. |

Phiên là trạng thái giúp ứng dụng nhận biết lượt dùng đã đăng nhập. Mật khẩu đúng chưa đủ nếu còn điều kiện về tài khoản, thiết bị hay xác thực lại.

## Xem ứng dụng kiểm tra loại bằng chứng nào

- **Knowledge** (điều bạn biết): Mật khẩu hoặc mã PIN bí mật.
- **Possession** (điều bạn có): Khả năng kiểm soát thiết bị hay phương thức xác thực đã đăng ký.
- **Inherence** (đặc điểm sinh trắc): Ví dụ vân tay. Thiết bị có thể dùng vân tay để mở khóa phương thức xác thực ngay trên máy; thấy lời nhắc không chứng minh máy chủ nhận dữ liệu vân tay.

**MFA** (Multi-Factor Authentication, xác thực bằng ít nhất hai loại yếu tố khác nhau) dựa vào bằng chứng được kiểm tra, không dựa vào số màn hình. Mật khẩu và PIN ghi nhớ vẫn là một loại. Nếu cùng một thao tác kiểm tra PIN và bằng chứng độc lập về quyền kiểm soát thiết bị đã đăng ký, đó là hai loại.

OTP từ thiết bị đã liên kết có thể là một yếu tố nếu ứng dụng chỉ dùng mã để xác minh quyền kiểm soát thiết bị. Nếu chỉ thấy ô nhập OTP, chưa biết mã chứng minh gì hay có loại yếu tố khác không, bạn chưa thể kết luận có MFA.

## Đăng nhập qua nhà cung cấp

Lịch và Chi phí đều tin cậy nhà cung cấp định danh Công ty. A xác thực tại Công ty khi mở Lịch. Khi A chuyển sang Chi phí, ứng dụng có thể dựa vào phiên Công ty nếu phiên còn hợp lệ và chính sách cho phép. Đó là **SSO** (Single Sign-On, đăng nhập một lần để dùng nhiều ứng dụng có quan hệ tin cậy). Nếu không dùng lại được phiên, A có thể phải xác thực lại.

Lịch và Chi phí có thể mở phiên riêng. Chi phí vẫn tự tìm tài khoản và xét điều kiện truy cập. Tài khoản Chi phí đã bị vô hiệu hóa vẫn có thể bị từ chối. Nút “Đăng nhập qua Công ty” chưa chứng minh có SSO; đăng xuất khỏi Lịch không mặc định đóng phiên Chi phí hay phiên Công ty.

## Khôi phục không phải là đăng nhập

- **Đăng nhập:** Dùng phương thức còn hợp lệ để bắt đầu sử dụng khi đủ điều kiện.
- **Khôi phục:** Làm theo hướng dẫn của sản phẩm khi không dùng được phương thức quen thuộc; có thể cần thêm bằng chứng hoặc hỗ trợ.
- **Đặt lại mật khẩu:** Thay mật khẩu sau khi đáp ứng các điều kiện khôi phục. Nếu bước này đã hoàn tất, vẫn phải xét riêng việc dùng mật khẩu mới, việc chấp nhận mật khẩu cũ và hiệu lực các phiên đã mở. Không mặc định đã đăng nhập hoặc đã đóng tất cả phiên cũ.

Ghi phương thức, bước, trạng thái tài khoản đã biết, phản hồi và dấu hiệu về phiên trong mẫu giả lập. Không ghi dữ liệu bí mật.

## Tài liệu tham khảo

- [NIST SP 800-63B-4: Phương thức xác thực và yếu tố](https://pages.nist.gov/800-63-4/sp800-63b.html)
- [NIST SP 800-63C-4: Liên kết định danh và đăng nhập một lần](https://pages.nist.gov/800-63-4/sp800-63c.html)
