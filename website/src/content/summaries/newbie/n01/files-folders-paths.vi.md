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

Hai người cùng chọn `bang/ca.csv` trong ứng dụng xếp lịch mẫu. Một người thấy ca thứ Hai bắt đầu lúc 8 giờ, người kia thấy 9 giờ. Liệu họ có đang xem cùng một kỳ trực?

Bài này giúp bạn:

- Phân biệt tệp, thư mục, phần mở rộng và thông tin mô tả tệp.
- Đọc đường dẫn tuyệt đối và tương đối, kể cả khi quy tắc tên tệp khác nhau giữa các môi trường.
- Ghi rõ kết quả đọc và ghi tệp mà không làm hỏng tệp gốc hay lộ dữ liệu riêng.

## Bắt đầu từ đâu để tìm ca trực?

**File (tệp)** là nơi lưu dữ liệu dưới một tên, chẳng hạn `ca.csv` chứa các dòng lịch trực. **Folder (thư mục)** giúp sắp xếp tệp và thư mục con. Mỗi kỳ trực có thể có một thư mục riêng, bên trong đều có thư mục con tên `bang` chứa tệp `ca.csv`.

**Path (đường dẫn)** chỉ cách đi tới một tệp hoặc thư mục. Trong ví dụ kiểu Linux, dấu `/` ngăn cách các tên. Đọc `bang/ca.csv` từ trái sang phải: vào thư mục `bang`, rồi tìm tệp `ca.csv` trong đó. Ta còn thiếu một thông tin: tìm `bang` ở đâu?

Ứng dụng mẫu lấy thư mục của kỳ đang chọn làm **base directory (thư mục mốc)**, tức điểm bắt đầu tìm. Hãy lần theo cùng hai bước ở cả hai kỳ:

| Mốc của kỳ  | Vào thư mục con  | Tìm tệp                 |
| ----------- | ---------------- | ----------------------- |
| `/lich/ky1` | `/lich/ky1/bang` | `/lich/ky1/bang/ca.csv` |
| `/lich/ky2` | `/lich/ky2/bang` | `/lich/ky2/bang/ca.csv` |

Vậy `bang/ca.csv` là **relative path (đường dẫn tương đối)**. Mốc thay đổi thì cùng một chỉ dẫn có thể đưa tới bản khác. Có ứng dụng dùng thư mục làm việc, có ứng dụng chọn mốc riêng. Đừng lấy thư mục đang hiện trong cửa sổ quản lý tệp làm mốc nếu chưa kiểm tra.

Muốn chỉ rõ tệp kỳ 2 mà không cần biết kỳ đang chọn, hãy lần từ **root directory (thư mục gốc)**. Dấu `/` đầu tiên trong `/lich/ky2/bang/ca.csv` chỉ gốc. Từ đó, lần lượt vào `lich`, `ky2`, `bang` rồi tìm `ca.csv`. Đây là **absolute path (đường dẫn tuyệt đối)**. Trên Windows, một ví dụ cho kỳ 1 là `C:\lich\ky1\bang\ca.csv`: bắt đầu ở gốc ổ C và dùng dấu `\` để tách các tên.

Đường dẫn đầy đủ cho biết nơi cần tìm trên hệ thống đó. Nếu thiếu thư mục `bang`, các bước tìm đã dừng trước khi đến tệp. Nếu có tệp nhưng thiếu quyền đọc, bạn cũng chưa xem được lịch. Hãy giữ đúng cả chữ hoa và chữ thường: tùy hệ thống và thiết lập thư mục, `Ca.csv` và `ca.csv` có thể được coi là hai tên khác nhau hoặc là cùng một tên.

## Đúng địa chỉ, đã đúng bản chưa?

Tại cùng một địa chỉ, người lập lịch có thể đã thay bản hôm qua bằng bản mới. Khi cần kiểm tra bản đang dùng, hãy phân biệt ba loại thông tin.

**Tên đầy đủ.** Trong `ca.thu-hai.csv`, phần từ dấu chấm cuối là `.csv`. Đây là **file extension (phần mở rộng tên tệp)**, thường gọi là đuôi tệp. Trình quản lý tệp có thể ẩn phần này. Nếu chỉ thấy `ca.thu-hai`, hãy xem tên đầy đủ trong thông tin tệp trước khi ghi nhận.

**Dữ liệu bên trong.** **File format (định dạng tệp)** là cách dữ liệu được tổ chức để phần mềm đọc được. Đuôi tệp gợi ý cách đọc, chẳng hạn:

| Đuôi thường gặp | Dữ liệu thường gặp                                                         |
| --------------- | -------------------------------------------------------------------------- |
| `.txt`          | Văn bản thuần                                                              |
| `.jpg`, `.png`  | Hình ảnh                                                                   |
| `.mp4`          | Video, có thể kèm âm thanh                                                 |
| `.csv`          | Dữ liệu dạng bảng, thường dùng dấu phẩy để tách các giá trị trong một dòng |
| `.pdf`          | Tài liệu dàn theo trang                                                    |
| `.zip`          | Gói chứa tệp hoặc thư mục, thường được nén                                 |

Ví dụ, dòng `Thu Hai,09:00` trong tệp mẫu có hai giá trị: ngày và giờ vào ca. Chỉ đổi tên `ca.csv` thành `ca.pdf` vẫn để nguyên dòng chữ đó, dù biểu tượng có thể đổi. Muốn có tài liệu PDF, ứng dụng cần đọc các giá trị, sắp chúng lên trang và ghi dữ liệu theo định dạng PDF.

**Metadata (thông tin mô tả tệp)** gồm những dữ kiện như kích thước và thời điểm sửa. Kích thước cho biết lượng dữ liệu, tính bằng byte (đơn vị đo dữ liệu). Hai dòng `Thu Hai,08:00` và `Thu Hai,09:00` có thể chiếm cùng số byte dù giờ trực khác nhau. Mốc sửa mới hơn cũng không cho biết lịch thuộc kỳ nào. Hãy mở đúng tệp và đối chiếu chi tiết có ý nghĩa, chẳng hạn giờ vào ca thứ Hai ghi trong lịch đã duyệt.

## Thao tác nào làm thay đổi bản đang có?

- **Tạo** thêm tệp hoặc thư mục mới. **Sao chép** tạo thêm một bản từ dữ liệu có sẵn và giữ bản nguồn tại chỗ. Sửa bản sao riêng sau đó không tự cập nhật bản nguồn.
- **Di chuyển** đưa tệp sang nơi khác, không giữ bản đó ở vị trí cũ. **Đổi tên** ngay trong thư mục cũng làm đường dẫn cũ không còn chỉ tới tệp vừa đổi tên.
- **Xóa** bỏ mục khỏi vị trí đó. **Ghi đè** thay dữ liệu của bản ở đích, nên tên cũ vẫn có thể còn nhưng nội dung cũ đã thay đổi. Không thử hai thao tác này trên dữ liệu thật.

## Kiểm tra lần xuất lịch mà không ghi đè

Giả sử yêu cầu là xuất lịch kỳ 2 thành PDF, giữ nguyên tệp nguồn và bản PDF kỳ 1. Thư mục thử `/lich/xuat` đã có `ky1.pdf` ghi 8 giờ. Nếu chỉ thấy một tệp PDF sau khi bấm Xuất, có thể bạn đang nhìn bản cũ.

1. **Kiểm nguồn.** Dùng dữ liệu mẫu. Mở `/lich/ky2/bang/ca.csv` và xác nhận ca thứ Hai là 9 giờ. Ghi lại nội dung mẫu ban đầu để so lại sau khi xuất.
2. **Chọn đích mới.** Kiểm tra thư mục `/lich/xuat` tồn tại, ứng dụng được phép tạo tệp ở đó và nơi lưu còn đủ chỗ. Chỗ trống là lượng dữ liệu còn có thể ghi thêm, khác với kích thước tệp nguồn. Chọn tên chưa có, chẳng hạn `ky2-thu.pdf`. Nếu được hỏi thay thế bản có sẵn, hãy hủy và chọn tên khác.
3. **Đọc lại kết quả.** Sau khi xuất, mở `/lich/xuat/ky2-thu.pdf` từ thư mục đích thay vì nhìn bản xem trước. Đối chiếu giờ trực với nguồn: mong đợi 9 giờ. Mở lại nguồn và so với nội dung ban đầu; kiểm tra cả `ky1.pdf` vẫn ghi 8 giờ.

Nếu bản mới mở được nhưng ghi 8 giờ, hãy báo rõ sai khác ở dòng thứ Hai. Chưa đủ căn cứ nói ứng dụng đã lấy nhầm tệp kỳ 1. Nếu ứng dụng báo “Không lưu được”, hãy ghi riêng việc mở nguồn thành công, thao tác xuất, đích, nguyên văn thông báo và có tìm thấy bản mới hay không. Quyền đọc nguồn không bảo đảm quyền tạo hay ghi đè ở đích; thông báo chung cũng chưa phân biệt được thiếu quyền, thiếu thư mục hay hết chỗ. Khi chia sẻ, thay tên cá nhân và đường dẫn riêng bằng tên mẫu nhưng giữ khác biệt giữa các vị trí.

## Khi đường dẫn nằm trong bài trình chiếu

Giả sử phần mềm tìm âm thanh theo mốc là thư mục chứa bài trình chiếu. Trước đây bài nằm trong `/lop`, liên kết `am/chao.mp3` dẫn tới `/lop/am/chao.mp3`. Sau khi chỉ chuyển bài sang `/hoi-thao`, phần mềm sẽ tìm ở `/hoi-thao/am/chao.mp3`. Nếu không nghe tiếng, trước khi nghi loa hỏng, hãy kiểm tra xem tệp âm thanh có ở vị trí mới và có đọc được không.

## Ghi nhớ

- Khi hai người mở cùng một đường dẫn tương đối, hãy hỏi cả hai bắt đầu từ đâu.
- Dùng tên và thông tin mô tả để tìm bản cần kiểm, rồi đối chiếu dữ liệu bên trong.
- Tách kết quả đọc nguồn, ghi đích và mở lại bản mới. Giữ bản cũ để so sánh.

## Tài liệu tham khảo

- [Linux man-pages: cách tìm theo đường dẫn](https://man7.org/linux/man-pages/man7/path_resolution.7.html) giải thích điểm bắt đầu và từng bước đi qua thư mục.
- [Microsoft Learn: đường dẫn Windows](https://learn.microsoft.com/en-us/dotnet/standard/io/file-path-formats) minh họa gốc ổ đĩa; [quy tắc chữ hoa và chữ thường](https://learn.microsoft.com/en-us/windows/wsl/case-sensitivity) cho thấy khác biệt theo thư mục.
- [Microsoft Support: phần mở rộng tên tệp](https://support.microsoft.com/en-us/windows/experience/storage-filemanagement/common-file-name-extensions-in-windows) liệt kê các loại tệp thường gặp và giải thích vì sao đổi đuôi không chuyển định dạng.
- [GNOME: thuộc tính tệp](https://help.gnome.org/gnome-help/nautilus-file-properties-basic.html) phân biệt kích thước, thời điểm sửa và chỗ trống. [Sao chép và di chuyển](https://help.gnome.org/gnome-help/files-copy.html) minh họa khi nào bản nguồn còn ở chỗ cũ.
- [Microsoft Learn: các lỗi hệ thống Windows](https://learn.microsoft.com/en-us/windows/win32/debug/system-error-codes--0-499-) giúp phân biệt trường hợp không tìm thấy đường dẫn, bị từ chối truy cập và ổ đĩa đầy.
