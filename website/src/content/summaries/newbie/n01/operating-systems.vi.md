---
lessonId: newbie-n01-operating-systems
domainId: newbie
moduleId: newbie-n01
slug: operating-systems
title: "Hệ điều hành"
locale: vi
version: 1
---

## Phần việc của hệ điều hành và ứng dụng

**Hệ điều hành (OS)** là phần mềm quản lý tài nguyên và cung cấp dịch vụ dùng chung cho ứng dụng. Windows, macOS và Ubuntu là những ví dụ trên máy tính; Android và iOS trên điện thoại.

- Khi bạn chọn một tệp thẻ từ bằng bộ chọn tài liệu của Android, hệ thống cho ứng dụng truy cập tệp đã chọn. Ứng dụng đọc từng từ và nghĩa để tạo thẻ. Thao tác này không cần cấp quyền đọc mọi tệp.
- Nhạc vẫn có thể phát khi nhập thẻ vì hệ điều hành phân chia thời gian xử lý của CPU và quản lý bộ nhớ làm việc (RAM) cho các tiến trình. **Tiến trình** là một chương trình đang chạy. Một ứng dụng có thể dùng nhiều tiến trình.

## Nhập xong nhưng không thấy thông báo

Ứng dụng hiện “Đã thêm 20 thẻ”. Trước khi nhập lại, hãy kiểm tra riêng hai kết quả:

1. **Nội dung:** mở đúng bộ thẻ ban đầu trống. Đối chiếu đủ 20 từ và nghĩa với tệp mẫu. Nhập lại ngay có thể tạo thẻ trùng.
2. **Thông báo hệ thống:** tìm mục của lần nhập này trong khu vực thông báo. Kiểm tra cả quyền thông báo của ứng dụng lẫn kênh “Nhập dữ liệu”. Kênh là một loại thông báo có thể bị tắt riêng dù ứng dụng đã được cấp quyền.

Trên Android 13 trở lên, ứng dụng cài mới nhắm tới Android 13 trở lên mặc định chưa được phép gửi thông báo thông thường. Khi nâng cấp hoặc khôi phục, ứng dụng đủ điều kiện có thể đã được cấp quyền. Quyền bật chưa chứng minh ứng dụng đã gửi yêu cầu.

## Kiểm tra khả năng tương thích

Cài được ứng dụng chưa đủ để biết tính năng hoạt động đúng. Ghi riêng **thiết bị, phiên bản hệ điều hành, phiên bản ứng dụng đang cài** và thiết lập liên quan.

Ví dụ: máy A, Android 14, ứng dụng thẻ từ 2.4, tiếng Việt, cỡ hiển thị mặc định. Mở cùng một thẻ, chỉ đổi cỡ chữ hệ thống. Nút hiện đủ “Xem giải thích” ở cỡ mặc định, chỉ còn “Xem giải” ở cỡ lớn. Nếu cả hai mức đều phải hiện đủ nhãn, lượt cỡ lớn không đạt.

**Ghi nhớ:** mô tả bước làm, kết quả thực tế và điều kiện khác nhau. Nhãn bị cắt chưa cho biết lỗi nằm ở ứng dụng hay hệ điều hành.

## Tài liệu tham khảo

- [Google: Xem phiên bản Android đang dùng](https://support.google.com/android/answer/7680439?hl=vi)
- [Google: Kiểm soát thông báo trên Android](https://support.google.com/android/answer/9079661?hl=vi)
- [IBM: Hệ điều hành quản lý những gì? (tiếng Anh)](https://www.ibm.com/think/topics/operating-systems)
