---
lessonId: newbie-n01-files-folders-paths
domainId: newbie
moduleId: newbie-n01
slug: files-folders-paths
title: "Tệp, thư mục và đường dẫn"
locale: vi
version: 1
---

## Tìm đúng tệp: bắt đầu từ đâu?

**Tệp (file)** lưu dữ liệu dưới một tên. **Thư mục (folder)** chứa tệp và thư mục con. **Đường dẫn (path)** cho biết phải đi qua những thư mục nào để tìm một mục.

- **Tương đối (relative path):** cần biết thư mục mốc mà ứng dụng dùng. Với cùng đoạn `bang/ca.csv`, đổi mốc là có thể mở một lịch khác.
- **Tuyệt đối (absolute path):** đi từ gốc, chẳng hạn `/` trên hệ thống kiểu Unix như Linux hoặc `C:\` trên ổ C của Windows. Ví dụ: `C:\lich\ky1\bang\ca.csv`.

| Mốc trong ứng dụng mẫu | Địa chỉ đầy đủ trên Linux | Giờ trực |
| ---------------------- | ------------------------- | -------- |
| `/lich/ky1`            | `/lich/ky1/bang/ca.csv`   | 8 giờ    |
| `/lich/ky2`            | `/lich/ky2/bang/ca.csv`   | 9 giờ    |

Giữ đúng chữ hoa và chữ thường. Tùy hệ thống và thư mục, `Ca.csv` và `ca.csv` có thể là hai tên khác nhau.

## Phân biệt tên và nội dung

- **Đuôi tệp (file extension):** ở tên đầy đủ `ca.thu-hai.csv`, đuôi là `.csv`. Trình quản lý tệp có thể ẩn đuôi.
- **Định dạng (file format):** cách tổ chức dữ liệu bên trong. Đổi đuôi thành `.pdf` chỉ đổi tên. Muốn có bản PDF, hãy dùng chức năng xuất PDF.
- **Thông tin mô tả (metadata):** kích thước tính bằng byte, thời điểm sửa… Hai lịch cùng kích thước vẫn có thể khác giờ trực. Hãy mở đúng bản để so.

Đuôi thường gặp: `.txt` văn bản, `.csv` dữ liệu dạng bảng, `.jpg` và `.png` ảnh, `.mp4` thường là video, `.pdf` tài liệu theo trang, `.zip` gói tệp thường được nén.

## Đọc nguồn và ghi đích là hai việc

Sao chép sang tên chưa có ở đích tạo thêm một bản và giữ nguyên tệp nguồn. Khi di chuyển hoặc đổi tên, đường dẫn tới tệp thay đổi. Khi xóa, bạn bỏ mục đó khỏi vị trí cũ. Ghi đè có thể thay nội dung mà giữ tên.

1. Mở lịch mẫu kỳ 2, kiểm tra giờ trực là 9 giờ. Chỉ dùng dữ liệu thử.
2. Khi xuất, chọn tên mới để giữ bản cũ. Kiểm tra thư mục đích có tồn tại, cho phép ghi và còn đủ chỗ.
3. Mở lại chính bản vừa xuất, đối chiếu giờ trực và kiểm tra bản gốc vẫn nguyên vẹn.

Nếu lưu thất bại, ghi riêng kết quả mở nguồn, nơi lưu, thông báo và tệp thực tế tìm thấy. Che đường dẫn cá nhân. Đừng đoán nguyên nhân từ một thông báo chung.

## Tài liệu tham khảo

- [Microsoft: Đuôi tên tệp phổ biến trong Windows](https://support.microsoft.com/vi-vn/windows/experience/storage-filemanagement/common-file-name-extensions-in-windows) giúp tra loại tệp và cách hiện đuôi.
- [Apple: Thông tin tệp, thư mục và ổ đĩa](https://support.apple.com/vi-vn/guide/mac-help/mchlp1774/mac) hướng dẫn xem đường dẫn, kích thước và chỗ trống trên Mac.
