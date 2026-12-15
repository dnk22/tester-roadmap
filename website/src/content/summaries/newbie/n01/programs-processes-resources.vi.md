---
lessonId: newbie-n01-programs-processes-resources
domainId: newbie
moduleId: newbie-n01
slug: programs-processes-resources
title: "Chương trình, tiến trình và tài nguyên"
locale: vi
version: 1
---

## Tổng quan và mục tiêu

Sau khi đóng cửa sổ xem ảnh, tiện ích hệ thống vẫn liệt kê một tiến trình liên quan. Đây không tự động là lỗi. Bài này giúp bạn:

- Phân biệt chương trình đã cài với tiến trình đang chạy và cửa sổ hiển thị.
- Quan sát trạng thái, thời điểm và mức sử dụng tài nguyên mà không can thiệp vào hệ thống.
- Phân biệt phản hồi chậm, không phản hồi và thoát bất ngờ bằng bằng chứng.

## 1. Chương trình và tiến trình

**Program (chương trình)** là tập chỉ dẫn phần mềm. Chương trình có thể đã được cài nhưng không có lần chạy đang hoạt động. **Process (tiến trình)** là một thể hiện đang chạy của chương trình, được hệ điều hành quản lý và cấp tài nguyên.

Một ứng dụng có thể vận hành với nhiều tiến trình hoặc nhiều cửa sổ; số cửa sổ không cho biết số tiến trình. Đóng cửa sổ cũng không nhất thiết kết thúc chương trình. Có thể còn tiến trình nền không có cửa sổ. Chỉ ghi tình trạng nhìn thấy tại thời điểm kiểm tra; không kết luận vì sao tiến trình còn tồn tại.

## 2. Quan sát trước, trong và sau thao tác

Có thể đọc Task Manager trên Windows, Activity Monitor trên macOS hoặc tiện ích giám sát tương ứng nếu bản Linux đang dùng có cung cấp. Ghi tên hiển thị, trạng thái quan sát được, khoảng đo CPU/RAM và mốc thao tác. Đối chiếu ứng dụng đang mở sẵn hay vừa được khởi chạy để biết hai lần thử có cùng trạng thái. Không kết thúc tiến trình hệ thống, không yêu cầu quyền quản trị và không chụp thông tin của người khác.

Ví dụ: ghi “Mở ảnh thử ở giây 0; CPU hiển thị 55% ở giây 3; ảnh hiện ở giây 9; thao tác tiếp được ở giây 10.” Đây là bằng chứng theo thứ tự thời gian, không nói CPU 55% là nguyên nhân.

## 3. Chậm, không phản hồi và thoát bất ngờ

| Hiện tượng     | Dữ kiện nên ghi                                                                 |
| -------------- | ------------------------------------------------------------------------------- |
| Chậm           | Kết quả vẫn xuất hiện sau khoảng đo và giao diện tiếp tục nhận thao tác.        |
| Không phản hồi | Cửa sổ còn hiện nhưng không nhận thao tác trong khoảng quan sát đã ghi.         |
| Thoát bất ngờ  | Cửa sổ hoặc tiến trình biến mất ngoài dự kiến; ghi nguyên văn thông báo nếu có. |

Không có một mốc giây chung để phân loại mọi ứng dụng. So với yêu cầu và điều kiện kiểm thử cụ thể. Khi báo thoát bất ngờ, ghi thao tác ngay trước khi thoát, dữ liệu mẫu, bản ứng dụng, hệ điều hành và thông báo thực tế; không gán lỗi bộ nhớ khi chưa kiểm chứng.

## Ghi nhớ

- Chương trình đã cài, tiến trình đang chạy và cửa sổ là ba dữ kiện khác nhau.
- Ghép số liệu tài nguyên với thời điểm và thao tác, không kết luận từ một ảnh chụp.
- Mô tả chậm, không phản hồi hoặc thoát bất ngờ bằng quan sát.

## Tài liệu tham khảo

- [Apple — View information about Mac processes](https://support.apple.com/en-au/guide/activity-monitor/-actmntr1001/mac): đọc danh sách và thông tin tiến trình.
- [Apple — Quit apps on Mac](https://support.apple.com/guide/mac-help/quit-apps-mchl834d18c2/mac): tách đóng cửa sổ khỏi thoát ứng dụng.
- [Microsoft Support — Windows support tools](https://support.microsoft.com/en-us/accessibility/windows/use-a-screen-reader-to-navigate-windows-support-tools): quan sát bằng Task Manager.
- [GNOME System Monitor](https://help.gnome.org/gnome-system-monitor/): ví dụ tiện ích giám sát trên môi trường GNOME.
