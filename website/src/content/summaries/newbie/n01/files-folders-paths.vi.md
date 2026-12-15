---
lessonId: newbie-n01-files-folders-paths
domainId: newbie
moduleId: newbie-n01
slug: files-folders-paths
title: "Tệp, thư mục và đường dẫn"
locale: vi
version: 1
---

## Tổng quan và mục tiêu

Hai dự án mẫu đều có tệp `mau/anh.jpg`. Người thử thứ nhất thấy ảnh bìa, người thứ hai thấy một biểu đồ. Chuỗi đường dẫn giống nhau nhưng thư mục mốc có thể khác. Bài này giúp bạn:

- Phân biệt tệp, thư mục, phần mở rộng và thông tin mô tả tệp.
- Đọc đường dẫn tuyệt đối và tương đối, kể cả khi quy tắc tên tệp khác nhau giữa các môi trường.
- Ghi rõ kết quả đọc và ghi tệp mà không làm hỏng tệp gốc hay lộ dữ liệu riêng.

## 1. Tên tệp nói được điều gì?

**File (tệp)** chứa dữ liệu; **folder (thư mục)** tổ chức tệp và thư mục con. Trong `ke-hoach.csv.bak`, phần mở rộng cuối là `.bak`. Đổi `mau-toa-do.csv` thành `mau-toa-do.png` chỉ đổi tên nếu không có bước chuyển đổi; điều đó không biến dữ liệu bảng thành ảnh.

**Metadata (thông tin mô tả)** có thể bao gồm kích thước và thời điểm sửa đổi. Dùng các dữ kiện này để đối chiếu bản đang thử; chúng không thay cho việc kiểm tra nội dung thực tế. Tên như `Anh.jpg` và `anh.jpg` có thể được xử lý khác nhau tùy hệ thống tệp và thiết lập. Không giả định chúng luôn cùng một tệp hoặc luôn khác nhau.

## 2. Đường dẫn và thư mục mốc

**Absolute path (đường dẫn tuyệt đối)** định vị từ gốc. Ví dụ dạng Unix: `/du-an/a/mau/anh.jpg`; dạng Windows: `C:\du-an\a\mau\anh.jpg`. Quy ước mỗi nền tảng khác nhau.

**Relative path (đường dẫn tương đối)** được giải theo thư mục mốc. Với mốc `/du-an/a`, `mau/anh.jpg` chỉ đến `/du-an/a/mau/anh.jpg`. Với mốc `/du-an/b`, cùng chuỗi chỉ đến `/du-an/b/mau/anh.jpg`. Khi hai tệp trùng tên, đối chiếu đường dẫn đầy đủ hoặc ghi mốc cùng đường dẫn tương đối.

## 3. Mở được chưa chắc lưu được

Đọc lấy dữ liệu từ nguồn; ghi cần nơi đích phù hợp. Kiểm riêng việc tệp nguồn mở được, thư mục đích tồn tại, tài khoản có quyền ghi và nơi lưu còn chỗ. Không mặc định đoán một nguyên nhân nếu ứng dụng chỉ báo “Không lưu được”.

Ví dụ minh họa: mở `mau/anh.jpg` thành công nhưng xuất `xuat/anh-thu.jpg` báo không tìm thấy vị trí. Ghi mốc dự án, nguồn, đích, bước thao tác và nguyên văn thông báo. Thử lưu **bản sao** ở thư mục mẫu đã biết tồn tại và được phép ghi. Không lưu đè tệp gốc; rút gọn hoặc thay tên người dùng, máy và thư mục riêng bằng giá trị mẫu.

## Ghi nhớ

- Phần mở rộng là dấu hiệu trong tên, không phải bằng chứng về dữ liệu bên trong.
- Đường dẫn tương đối cần mốc; vị trí đầy đủ phân biệt tệp trùng tên.
- Tách nguồn đọc khỏi đích ghi; dùng bản sao và ghi nguyên văn kết quả.

## Tài liệu tham khảo

- [Microsoft Support — Common file name extensions](https://support.microsoft.com/en-us/windows/experience/storage-filemanagement/common-file-name-extensions-in-windows): phần mở rộng thường gặp.
- [Microsoft Learn — File path formats](https://learn.microsoft.com/en-us/dotnet/standard/io/file-path-formats): ví dụ và quy ước đường dẫn Windows.
- [Microsoft Learn — Case sensitivity](https://learn.microsoft.com/en-us/windows/wsl/case-sensitivity): phân biệt hoa thường theo môi trường.
- [Linux man-pages — path_resolution(7)](https://man7.org/linux/man-pages/man7/path_resolution.7.html): gốc và thư mục mốc trên Linux.
