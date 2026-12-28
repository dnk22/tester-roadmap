---
lessonId: newbie-n01-permissions-system-context
domainId: newbie
moduleId: newbie-n01
slug: permissions-system-context
title: "Quyền truy cập và môi trường hệ thống"
locale: vi
version: 1
---

## Một quyền trả lời ba câu hỏi

**Permission (quyền cho biết ai được làm gì với tài nguyên nào)** không phải là quyền chung cho mọi thao tác.

| Lớp            | Ví dụ cần phân biệt                                                                                                           |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Tệp và thư mục | Bạn đọc được lịch gốc nhưng chưa chắc được ghi đè. Lưu bản sao cần quyền tạo tệp ở thư mục đích.                              |
| Hệ điều hành   | Bộ chọn ảnh trên Android có thể chỉ cho ứng dụng đọc ảnh đã chọn. Quyền đó không đồng nghĩa đọc cả thư viện hay dùng máy ảnh. |
| Ứng dụng       | Cùng một tài khoản có thể được gửi tin ở phòng này nhưng chỉ được đọc ở phòng khác.                                           |

**Authentication (xác minh danh tính khi đăng nhập)** khác **Authorization (xác định tài khoản được làm gì)**. Trên Mac, người dùng tiêu chuẩn có thể đổi thiết lập cá nhân; quản trị viên còn có thể quản lý tài khoản trên máy. Quyền quản trị máy không tự cấp quyền trong phòng. **Least privilege (chỉ dùng quyền cần cho việc đang làm)** giữ phép thử đúng vai trò; đổi sang quyền quản trị có thể làm mất hiện tượng cần tái hiện.

## So sánh hai lượt độc lập

Ví dụ giả định: cùng điện thoại mẫu M để dọc, Android 14, ứng dụng 2.4 bản dựng 24, `vi-VN`, người dùng thường trên thiết bị, cùng tài khoản mẫu và cùng phòng bật đính kèm. Mỗi lượt bắt đầu với phòng trống; chỉ vai trò trong phòng thay đổi. Bộ chọn chỉ cho đọc ảnh `mau/lich.png` (120 kB). Cả hai lượt đều xem trước đúng ảnh lúc 09:00, gửi một lần lúc 09:01, rồi mở lại đúng phòng lúc 09:02. Các giờ chỉ để minh họa trình tự.

| Vai trò                                   | Yêu cầu                                         | Điều thấy được                                                                                  |
| ----------------------------------------- | ----------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| **Reader (người chỉ đọc)**                | Nêu rõ Reader không được gửi và không thêm tin. | “Không thể gửi”; mở lại vẫn trống. Chặn gửi đúng, **thiếu lời giải thích theo vai trò**.        |
| **Contributor (người được đóng góp tin)** | Một tin kèm đúng ảnh và tin còn khi mở lại.     | Có 1 tin đúng ảnh sau khi gửi; mở lại vẫn 1 tin đúng ảnh. Kiểm tra đủ hai bước mới có kết luận. |

**Preview (bản xem trước ảnh trong ô soạn)** không chứng minh quyền đọc mọi ảnh, quyền gửi hoặc việc giữ tin sau khi mở lại. “Không thể gửi” tự nó không chứng minh ứng dụng thiếu quyền đọc ảnh.

## Ghi lại để người khác thử được

- Ghi thiết bị, phiên bản hệ điều hành, bản ứng dụng và **Build (bản dựng đã cài)**, **Locale (thiết lập ngôn ngữ và vùng)**, cấu hình liên quan, vai trò, quyền đã cấp, dữ liệu mẫu và trạng thái ban đầu.
- Ghi các bước, **Expected Result (điều cần xảy ra theo yêu cầu)** và **Actual Result (điều quan sát được khi thử)**; kèm nguyên văn thông báo và trạng thái sau khi mở lại. Nếu phải dùng hai tài khoản khác nhau, ghi rõ: chưa thể tách riêng ảnh hưởng của vai trò.
- Dùng dữ liệu mẫu hoặc che dữ liệu riêng, giữ cấu trúc đường dẫn cần thiết. Không chia sẻ mật khẩu, mã thiết bị hay nhật ký thô.

## Tài liệu tham khảo

- [Apple: quyền đọc và ghi đối với tệp, thư mục](https://support.apple.com/vi-vn/guide/mac-help/mchlp1203/mac)
- [Google: quyền của ứng dụng trên Android](https://support.google.com/android/answer/9431959?hl=vi)
- [Google Drive: các vai trò khi chia sẻ tệp](https://support.google.com/drive/answer/2494822?hl=vi)
