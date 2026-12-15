---
lessonId: newbie-n01-permissions-system-context
domainId: newbie
moduleId: newbie-n01
slug: permissions-system-context
title: "Quyền truy cập và môi trường hệ thống"
locale: vi
version: 1
---

## Tổng quan và mục tiêu

Một tài khoản thử mở ảnh mẫu được, nhưng lưu đè vào thư mục chỉ đọc thì bị từ chối. Lưu bản sao sang thư mục được phép ghi lại thành công. Bài này giúp bạn:

- Phân biệt quyền tệp, quyền hệ điều hành cấp cho ứng dụng và quyền trong ứng dụng.
- Hiểu tài khoản tiêu chuẩn, tài khoản quản trị và quyền tối thiểu.
- Ghi bối cảnh tái hiện và kết quả mong đợi mà không lộ thông tin riêng.

## 1. Ba lớp cần tách khi quan sát

| Lớp                                 | Câu hỏi cần đặt                                                   |
| ----------------------------------- | ----------------------------------------------------------------- |
| Quyền tệp và thư mục                | Tài khoản hiện tại có được đọc nguồn hoặc ghi vào đích này không? |
| Quyền hệ điều hành cấp cho ứng dụng | Ứng dụng có được truy cập thư viện ảnh không?                     |
| Quyền trong ứng dụng                | Tài khoản đã được nhận diện có được sửa tài liệu này không?       |

**Authentication (xác thực)** xác nhận danh tính; **authorization (phân quyền)** quyết định người đó làm được gì. Đăng nhập không mặc nhiên cho phép sửa tài liệu người khác, cũng không đổi quyền ghi thư mục trên thiết bị.

Đọc và ghi là hai thao tác riêng. Ảnh mở được không chứng minh có quyền lưu đè. Việc lưu bản sao ở nơi khác thành công chỉ mô tả kết quả theo từng đích trong lần thử, không chứng minh mọi đích đều ghi được.

## 2. Tài khoản và quyền tối thiểu

Tài khoản tiêu chuẩn dùng cho thao tác thông thường; tài khoản quản trị có thể được phép thay đổi thiết lập hoặc quản lý tài khoản, tùy hệ thống và chính sách. **Least privilege (quyền tối thiểu)** là chỉ dùng quyền cần cho tác vụ. Nếu đang kiểm hành vi của người dùng tiêu chuẩn, giữ nguyên vai trò đó. Thử với quyền rộng hơn ngay sẽ làm thay đổi điều kiện và có thể che mất hành vi cần kiểm.

Dùng tệp và thư mục mẫu đã chuẩn bị. Không đổi quyền hệ thống, không tìm cách vượt từ chối và không dùng dữ liệu thật. Nếu cần kiểm lưu bản sao, chọn đích mẫu đã có quyền ghi.

## 3. Ghi báo cáo mà người khác thử lại được

Ví dụ minh họa: “Tài khoản tiêu chuẩn, ứng dụng thử bản 2.4, hệ điều hành và phiên bản đã ghi. Mở được `mau/anh.jpg`; khi lưu đè vào thư mục mẫu chỉ đọc, ứng dụng báo ‘Không có quyền ghi’ và tệp gốc không đổi. Lưu bản sao ở thư mục mẫu được ghi thì thành công.”

Ghi loại thiết bị, phiên bản hệ điều hành/ứng dụng, ngôn ngữ hoặc thiết lập nếu liên quan, vai trò tài khoản thử, loại quyền, đường dẫn đã ẩn danh, thao tác, thông báo và trạng thái tệp sau đó. Nếu yêu cầu là từ chối lưu đè, kết quả mong đợi nên nêu rõ cả thông báo phù hợp lẫn việc tệp gốc không bị thay đổi. Nếu chỉ thấy “Không lưu được”, đừng đoán quyền: vị trí hoặc dung lượng đích cũng cần được xem riêng.

## Ghi nhớ

- Quyền tệp, quyền cấp cho ứng dụng và quyền trong ứng dụng có thể cho kết quả khác nhau.
- Dùng đúng vai trò và điều kiện đã định; tài khoản quản trị không phải cách sửa mặc định.
- Ghi thao tác, thông báo, môi trường và dữ liệu mẫu đã ẩn danh để tái hiện.

## Tài liệu tham khảo

- [Apple — Change permissions for files and folders](https://support.apple.com/en-gb/guide/mac-help/-mchlp1203/mac): quyền đọc và ghi trên macOS.
- [Google — Change app permissions on Android](https://support.google.com/android/answer/9431959?hl=en): lớp quyền hệ điều hành cấp cho ứng dụng.
- [Microsoft Learn — Local accounts](https://learn.microsoft.com/en-us/windows/security/identity-protection/access-control/local-accounts): tài khoản và vai trò trên Windows.
- [NIST — Least privilege](https://csrc.nist.gov/glossary/term/least_privilege): nguyên tắc quyền tối thiểu.
