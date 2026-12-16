---
lessonId: newbie-n01-permissions-system-context
domainId: newbie
moduleId: newbie-n01
slug: permissions-system-context
title: "Quyền truy cập và môi trường hệ thống"
locale: vi
version: 1
---

## Hỏi đủ ba điều về một quyền

**Ai được làm gì, với tài nguyên nào?** Ví dụ: Mai được xem tệp lịch, nhưng chỉ người tạo lịch được sửa. Cần phân biệt ba nơi quyết định quyền:

| Xét ở đâu?     | Điều cần nhớ                                                                                      |
| -------------- | ------------------------------------------------------------------------------------------------- |
| Tệp và thư mục | Đọc được tệp gốc chưa chắc được ghi đè. Muốn lưu bản sao mới, cần được tạo tệp ở thư mục đích.    |
| Hệ điều hành   | Trên Android, bộ chọn ảnh hệ thống có thể cho ứng dụng đọc riêng ảnh đã chọn thay vì cả thư viện. |
| Trong ứng dụng | Một tài khoản có thể được gửi tin ở phòng này nhưng chỉ được đọc ở phòng khác.                    |

**Xác thực (authentication)** kiểm tra danh tính khi đăng nhập. **Phân quyền (authorization)** quyết định tài khoản ấy được phép làm gì. Thấy ảnh trong ô soạn chỉ cho biết bản xem trước đã hiện, chưa cho biết người dùng được gửi ảnh vào phòng.

Trên máy Mac, người dùng tiêu chuẩn có thể đổi thiết lập cá nhân. Người quản trị còn có thể quản lý tài khoản khác trên máy. Quyền quản trị máy không tự cấp quyền trong phòng. Theo nguyên tắc **quyền tối thiểu**, chỉ dùng quyền cần cho công việc. Khi thử, đổi sang quản trị có thể làm mất hiện tượng cần tái hiện.

## Ghi đủ để người khác thử lại

- **Môi trường:** mẫu máy, phiên bản hệ điều hành, phiên bản và bản dựng ứng dụng, ngôn ngữ, vùng và cấu hình liên quan.
- **Điểm xuất phát:** loại tài khoản, vai trò, quyền đã cấp, dữ liệu mẫu và trạng thái ban đầu. Khi so sánh, giữ các điều kiện khác giống nhau nếu có thể.
- **Thao tác và kết quả:** ghi bước, thời điểm, nơi lưu hoặc phòng đang thử. Tách điều yêu cầu quy định khỏi điều quan sát được, gồm nguyên văn thông báo và trạng thái sau khi mở lại.
- **Bằng chứng:** thay tên riêng bằng tên mẫu, giữ cấu trúc đường dẫn cần thiết. Không gửi mật khẩu, mã thiết bị hay nhật ký thô.

**Ví dụ:** Phòng mẫu phải chặn người chỉ đọc gửi ảnh và giải thích lý do. Mở lại phòng không thấy tin mới, nhưng ứng dụng chỉ báo “Không thể gửi”. Phần còn thiếu là lời giải thích. Chưa có căn cứ để kết luận ứng dụng thiếu quyền đọc ảnh.

## Tài liệu tham khảo

- [Apple: quyền đọc và ghi đối với tệp, thư mục](https://support.apple.com/vi-vn/guide/mac-help/mchlp1203/mac)
- [Google: quyền của ứng dụng trên Android](https://support.google.com/android/answer/9431959?hl=vi)
- [Google Drive: các vai trò khi chia sẻ tệp](https://support.google.com/drive/answer/2494822?hl=vi)
