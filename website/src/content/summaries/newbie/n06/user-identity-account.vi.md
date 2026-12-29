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

**Authentication** (xác thực) kiểm tra bằng chứng về việc kiểm soát phương thức gắn với tài khoản, ví dụ mật khẩu hoặc mã xác thực tùy phương thức. Trong chuẩn NIST, **Credential** (thông tin liên kết định danh với một hoặc nhiều phương thức xác thực) không đồng nghĩa với riêng email, tên đăng nhập hay mật khẩu. Nhập địa chỉ email khác với xác minh: hoàn tất xác minh mới cho thấy người thao tác kiểm soát được hộp thư tại thời điểm đó; không tự xác nhận danh tính ngoài đời.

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

**Phiếu giả lập P, 14:20:** Hồ sơ đang chờ kích hoạt, kênh liên hệ chưa xác minh. Yêu cầu cấm đăng nhập mới trước xác minh: không chấp nhận lượt mới, không tạo phiên mới. Phiếu lại ghi rõ lượt mới được chấp nhận và phiên mới được tạo. Khi ghi sai lệch, nêu mã P, thời điểm, quy định và hai kết quả đó. Phiếu chưa cho biết nguyên nhân, cách hệ thống xử lý phiên đã mở hay dữ liệu và trạng thái hồ sơ có thay đổi không.

## Tài liệu tham khảo

- [NIST SP 800-63A-4: Ghi danh và tài khoản](https://pages.nist.gov/800-63-4/sp800-63a.html)
- [NIST SP 800-63B-4: Phương thức xác thực và yếu tố](https://pages.nist.gov/800-63-4/sp800-63b.html)
