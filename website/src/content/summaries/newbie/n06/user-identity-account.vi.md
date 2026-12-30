---
lessonId: "newbie-n06-user-identity-account"
domainId: "newbie"
moduleId: "newbie-n06"
slug: "user-identity-account"
title: "Người dùng, định danh và tài khoản"
locale: "vi"
version: 1
---

## Điều gì dùng để nhận diện?

Người dùng là người thao tác; **Account** (tài khoản) là bản ghi ứng dụng quản lý để gắn thông tin và hoạt động với người dùng. Một người có thể có nhiều tài khoản ở các dịch vụ khác nhau. Tên hiển thị có thể trùng hoặc đổi. Khách chưa có phiên đăng nhập vẫn có thể có giỏ hay mã riêng; việc đồng bộ giỏ và chuyển giỏ vào tài khoản tùy theo yêu cầu sản phẩm.

**Identity** (định danh trong một hệ thống) là thông tin để hệ thống phân biệt người này với người khác. **Identifier** (mã định danh) là một giá trị dùng để chỉ đúng đối tượng, chẳng hạn U17. Cùng mã ở hai hệ thống không đủ để khẳng định đó là cùng một người. Tên đăng nhập giúp chọn bản ghi; email hay số điện thoại có thể dùng để liên hệ, đăng nhập hoặc xác minh nếu ứng dụng quy định.

**Authentication** (xác thực) là bước hệ thống kiểm tra bằng chứng cho thấy người dùng kiểm soát phương thức xác thực đã gắn với tài khoản. Bằng chứng có thể là mật khẩu hoặc mã xác thực, tùy phương thức. Theo NIST, **Credential** (dữ liệu ghi nhận liên kết xác thực) gắn định danh qua mã định danh với ít nhất một phương tiện xác thực do người dùng kiểm soát. Email, tên đăng nhập hay mật khẩu đứng riêng không ghi nhận liên kết đó.

Nhập email để tìm tài khoản khác với xác minh hộp thư. Xác minh cho thấy người thao tác kiểm soát hộp thư lúc đó, không tự xác nhận danh tính ngoài đời.

**Đổi email ở cùng một tài khoản:** Yêu cầu của ví dụ chỉ đổi email liên hệ và tên đăng nhập, không tạo tài khoản mới.

- **Trước:** `truoc@hoso.test`; mã U17; lịch sử có phiếu D10.
- **Sau:** `sau@hoso.test`; vẫn mã U17 và phiếu D10.

Đối chiếu mã và lịch sử trong cùng hệ thống, không dùng tên hiển thị để kết luận dữ liệu đã mất.

## Cách đọc một thay đổi trạng thái

| Trạng thái trong ví dụ | Kỳ vọng theo yêu cầu                                                                                                                   |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Chờ kích hoạt          | Nếu đăng ký cần xác minh, bản ghi đã có nhưng chưa chấp nhận đăng nhập mới; chỉ chuyển sang hoạt động khi đã xác minh và đủ điều kiện. |
| Đang hoạt động         | Có thể không qua bước chờ nếu sản phẩm cho phép. Mỗi lượt đăng nhập vẫn cần xác thực và đáp ứng các điều kiện còn lại.                 |
| Tạm khóa               | Nhánh tùy chọn từ trạng thái hoạt động. Chặn lượt đăng nhập mới trong thời gian khóa; mở lại khi đủ điều kiện.                         |
| Vô hiệu hóa            | Nhánh tùy chọn khác. Không tiếp tục sử dụng tài khoản theo quy định quản trị; chỉ bật lại nếu chính sách cho phép.                     |
| Đã xóa                 | Không tiếp tục truy cập tài khoản theo yêu cầu của ví dụ; xóa không phải bước cuối bắt buộc.                                           |

Quy tắc cho lượt đăng nhập mới không tự cho biết hệ thống xử lý phiên đã mở hay giữ dữ liệu ra sao. Thông báo “Không thể đăng nhập” cũng không đủ để xác định tài khoản có tồn tại hoặc đang ở trạng thái nào.

**Phiếu giả lập P, 14:20:** Tài khoản đang chờ kích hoạt và chưa xác minh kênh liên hệ. Theo yêu cầu, ứng dụng không được cho đăng nhập hay tạo phiên mới, nhưng phiếu ghi nhận ứng dụng đã làm cả hai. Khi ghi lỗi, nêu mã P, thời điểm và kết quả nào trái với yêu cầu. Phiếu không cho biết nguyên nhân, các phiên đã mở còn dùng được không, hay dữ liệu và trạng thái hồ sơ có thay đổi không.

## Tài liệu tham khảo

- [NIST SP 800-63A-4: Ghi danh và tài khoản](https://pages.nist.gov/800-63-4/sp800-63a.html)
- [NIST SP 800-63B-4: Phương thức xác thực và yếu tố](https://pages.nist.gov/800-63-4/sp800-63b.html)
