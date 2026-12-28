---
lessonId: newbie-n01-files-folders-paths
domainId: newbie
moduleId: newbie-n01
slug: files-folders-paths
title: "Tệp, thư mục và đường dẫn"
locale: vi
version: 1
---

## Đọc đường dẫn từ đúng mốc

**File (tệp lưu dữ liệu dưới một tên)** nằm trong **Folder (thư mục chứa tệp hoặc thư mục con)**. **Path (đường dẫn cho biết cần đi qua đâu để tìm mục)** phân biệt hai tệp có cùng tên ở hai nơi.

**Relative path (đường dẫn tương đối, đọc từ thư mục mốc)** `bang/ca.csv` nghĩa là đi vào `bang` rồi tìm `ca.csv`. Khi ứng dụng mẫu đổi **Base directory (thư mục làm điểm xuất phát)**, đoạn đường giữ nguyên nhưng tệp có thể khác:

| Mốc ứng dụng | Địa chỉ đầy đủ          | Giờ thứ Hai |
| ------------ | ----------------------- | ----------- |
| `/lich/ky1`  | `/lich/ky1/bang/ca.csv` | 08:00       |
| `/lich/ky2`  | `/lich/ky2/bang/ca.csv` | 09:00       |

**Absolute path (đường dẫn tuyệt đối, ghi trọn đường đi từ gốc)** `/lich/ky2/bang/ca.csv` vẫn trỏ tới tệp kỳ 2 nếu chỉ đổi mốc ứng dụng trong cây mẫu. Dấu `/` đầu tiên chỉ gốc trên hệ thống kiểu Unix, chẳng hạn Linux. Trên Windows, ví dụ `C:\lich\ky1\bang\ca.csv` bắt đầu từ gốc ổ C. Giữ đúng chữ hoa và chữ thường: `Ca.csv` và `ca.csv` có thể là hai tên, tùy hệ thống và thư mục. Thiếu một thư mục trên đường đi khác với tìm đúng tệp nhưng không được đọc.

## Đuôi tên, định dạng và thông tin mô tả

- **File extension (đuôi tên gợi ý loại dữ liệu):** dấu chấm cuối trong `ca.thu-hai.csv` cho đuôi `.csv`; trình quản lý tệp có thể ẩn đuôi.
- **File format (định dạng tổ chức dữ liệu để phần mềm đọc):** đổi `ca.csv` thành `ca.pdf` không đổi dòng `Thu Hai,09:00`. Xuất PDF đọc dữ liệu lịch rồi ghi theo định dạng PDF.
- **Metadata (thông tin mô tả tệp):** kích thước tính bằng byte, lần sửa mà hệ thống ghi nhận. `Thu Hai,08:00` và `Thu Hai,09:00` có thể cùng kích thước; ngày sửa mới hơn cũng không cho biết đúng kỳ. Mở đúng bản và đối chiếu nội dung.

Đuôi thường gặp: `.txt` văn bản; `.csv` dữ liệu dạng bảng; `.jpg`, `.png` ảnh; `.mp4` thường là video; `.pdf` tài liệu theo trang; `.zip` gói tệp thường được nén.

## Kiểm tra bản vừa ghi và giữ bản cũ

Tạo mới thêm tệp hoặc thư mục. Sao chép sang tên chưa có tạo thêm một bản và giữ bản nguồn. Di chuyển đổi vị trí; đổi tên có thể giữ nguyên thư mục, nhưng cả hai làm đổi đường dẫn. Xóa bỏ mục khỏi vị trí đó. Ghi đè có thể thay nội dung mà giữ tên.

1. Đọc nguồn `/lich/ky2/bang/ca.csv`: ca thứ Hai 09:00.
2. Chọn đích `/lich/xuat/ky2-thu.pdf`. Kiểm tra thư mục tồn tại, ứng dụng được tạo tệp và ổ còn chỗ. Không thay `ky1.pdf` đang ghi 08:00.
3. Mở lại đúng bản mới: PDF kỳ 2 phải ghi 09:00; PDF kỳ 1 và lịch nguồn phải còn nguyên.

Nếu lưu thất bại, ghi riêng kết quả đọc nguồn, nơi lưu, thông báo và những tệp thực sự tìm thấy. “Không lưu được” chưa chỉ ra lỗi ở đường dẫn, quyền ghi hay dung lượng. Phép thử dùng tệp mẫu; khi chia sẻ, che đường dẫn cá nhân.

## Tài liệu tham khảo

- [Microsoft: Đuôi tên tệp phổ biến trong Windows](https://support.microsoft.com/vi-vn/windows/experience/storage-filemanagement/common-file-name-extensions-in-windows) giúp tra loại tệp và cách hiện đuôi.
- [Apple: Thông tin tệp, thư mục và ổ đĩa](https://support.apple.com/vi-vn/guide/mac-help/mchlp1774/mac) hướng dẫn xem đường dẫn, kích thước và chỗ trống trên Mac.
