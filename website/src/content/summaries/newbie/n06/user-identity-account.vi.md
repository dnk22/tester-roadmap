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

Người dùng là người tương tác; tài khoản là bản ghi ở một ứng dụng. Mã định danh giúp tìm đúng bản ghi; thông tin xác thực giúp kiểm tra bằng chứng gắn với tài khoản. Email để chọn tài khoản không chứng minh kiểm soát hộp thư; xác minh hộp thư cũng không tự xác nhận danh tính ngoài đời. Tên hiển thị có thể trùng. Khách chưa có phiên đăng nhập vẫn có thể có giỏ hoặc mã cục bộ.

Trong ca thử đổi email, trước và sau đều là **U17**, lịch sử **D10** vẫn còn vì hợp đồng chỉ đổi liên hệ/tên đăng nhập. Đối chiếu hai mốc bằng mã và lịch sử, không bằng tên hiển thị.

## Cách đọc một thay đổi trạng thái

| Chuyển trạng thái (giả lập) | Kỳ vọng cần xác nhận                                                  |
| --------------------------- | --------------------------------------------------------------------- |
| Đăng ký, chờ rồi hoạt động  | Chỉ kích hoạt sau xác minh nếu thiết kế yêu cầu.                      |
| Tạm khóa rồi mở lại         | Dừng đăng nhập mới trong thời hạn thử; kiểm tra phiên cũ riêng.       |
| Chuyển sang vô hiệu hóa     | Chỉ bật lại theo điều kiện quản trị nếu được hỗ trợ.                  |
| Đã xóa                      | Không truy cập theo mẫu; thời gian giữ dữ liệu/phiên là quy tắc khác. |

Không suy ra trạng thái từ câu “Không thể đăng nhập”. Ghi alias và hành vi theo điều kiện đã cấp, không tìm tài khoản thật.

## Tài liệu tham khảo

- [NIST SP 800-63A-4: Ghi danh và tài khoản](https://pages.nist.gov/800-63-4/sp800-63a.html)
- [NIST SP 800-63B-4: Phương thức xác thực và yếu tố](https://pages.nist.gov/800-63-4/sp800-63b.html)
