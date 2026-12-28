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

**Operating System (OS)** (hệ điều hành quản lý tài nguyên và cung cấp dịch vụ dùng chung) có các ví dụ như Windows, macOS, Ubuntu (một bản phân phối Linux), Android và iOS.

Khi bạn chọn tệp **Đồ ăn** bằng bộ chọn tài liệu của Android, hệ điều hành cho ứng dụng truy cập tệp đã chọn, không phải mọi tệp trên máy. Ứng dụng thẻ từ đọc 20 dòng, đưa từ và nghĩa lên hai mặt của từng thẻ. Ứng dụng thư dùng cùng tệp để đính kèm. Việc đọc được tệp không đảm bảo nội dung có dạng ứng dụng cần; thiếu cột nghĩa khác với chưa đọc được tệp.

Nhạc vẫn có thể phát khi nhập thẻ: hệ điều hành phân chia thời gian **CPU** (bộ xử lý thực thi chỉ dẫn) và quản lý **RAM** (bộ nhớ giữ dữ liệu đang dùng) cho các **Process** (tiến trình, tức các lần chạy do hệ điều hành quản lý). Một ứng dụng có thể dùng nhiều tiến trình. Hai ứng dụng cùng chạy không nhất thiết chia đôi CPU hay dùng RAM bằng nhau.

## Nhập xong nhưng không thấy thông báo

Ứng dụng báo “Đã thêm 20 thẻ”. Mở bộ thẻ ban đầu trống và đối chiếu đủ 20 từ khác nhau cùng nghĩa với tệp mẫu. Sau đó xem riêng mục của lần nhập trong khu vực thông báo. Nếu thẻ đã đúng, nhập lại có thể tạo thẻ trùng.

**Notification Permission** (quyền gửi thông báo của cả ứng dụng) khác với **Notification Channel** (kênh gom từng loại thông báo để bật hoặc tắt riêng). Khi có hai kênh độc lập, “Nhắc ôn bài” có thể bật còn “Nhập dữ liệu” tắt. Quyền và kênh là thiết lập, không chứng minh ứng dụng đã gửi yêu cầu.

Trong ví dụ Android giả lập, mục báo nhập xong được kỳ vọng khi ứng dụng đã gửi yêu cầu, quyền của ứng dụng được cho phép, kênh Nhập dữ liệu đang bật và các điều kiện cần khác đều thỏa. Nếu thiếu một hoặc nhiều điều kiện trong ba điều trên, không kỳ vọng có mục; 20 thẻ đúng không đổi. Không thấy mục trên máy thật chưa cho biết điều kiện nào chưa thỏa.

Với bản cài mới trên Android 13 trở lên, nếu ứng dụng cũng chọn Android 13 trở lên làm phiên bản mục tiêu, mặc định ứng dụng chưa được quyền gửi thông báo thông thường. Khi nâng cấp hệ điều hành hoặc khôi phục từ bản sao lưu, ứng dụng đủ điều kiện có thể được cấp quyền sẵn, không phải lúc nào cũng vậy. Trên Windows 11, việc không thấy biểu ngữ chưa cho biết trung tâm thông báo có mục hay không; hai cách hiện có thiết lập riêng.

## Kiểm tra khả năng tương thích

**Compatibility** (khả năng ứng dụng hoạt động đúng trong môi trường cần hỗ trợ) không chỉ là cài được. Ghi riêng thiết bị, phiên bản hệ điều hành, phiên bản ứng dụng đang cài và thiết lập liên quan. Bản trên cửa hàng có thể mới hơn bản đang dùng.

Ví dụ: máy A, Android 14, ứng dụng thẻ từ 2.4, tiếng Việt, cỡ hiển thị mặc định. Vào **Đồ ăn → Luyện tập**, mở cùng một thẻ rồi chỉ đổi cỡ chữ hệ thống. Cỡ mặc định hiện đủ “Xem giải thích”, cỡ lớn chỉ còn “Xem giải”. Nếu yêu cầu là thấy trọn nhãn ở cả hai mức, lượt cỡ lớn không đạt. Ghi đường đến nút và phần chữ quan sát được ở mỗi lượt; nhãn bị cắt chưa chỉ ra lỗi nằm ở ứng dụng hay hệ điều hành.

## Tài liệu tham khảo

- [Google: Xem phiên bản Android đang dùng](https://support.google.com/android/answer/7680439?hl=vi)
- [Google: Kiểm soát thông báo trên Android](https://support.google.com/android/answer/9079661?hl=vi)
- [IBM: Hệ điều hành quản lý những gì? (tiếng Anh)](https://www.ibm.com/think/topics/operating-systems)
