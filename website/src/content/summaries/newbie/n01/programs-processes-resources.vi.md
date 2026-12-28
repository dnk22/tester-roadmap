---
lessonId: newbie-n01-programs-processes-resources
domainId: newbie
moduleId: newbie-n01
slug: programs-processes-resources
title: "Chương trình, tiến trình và tài nguyên"
locale: vi
version: 1
---

## Chương trình, tiến trình và cửa sổ

**Program (chương trình chứa chỉ dẫn cho máy)** có thể đã cài mà chưa chạy. **Process (tiến trình, một lần thực thi chương trình do hệ điều hành quản lý)** dùng tài nguyên như **CPU (Central Processing Unit, bộ xử lý thực thi chỉ dẫn)** và **RAM (Random Access Memory, bộ nhớ làm việc giữ tạm dữ liệu đang dùng)**. Khi một tiến trình kết thúc, hệ điều hành thu hồi tài nguyên riêng của nó; tiến trình khác có thể vẫn chạy và chương trình đã cài vẫn còn.

**Window (cửa sổ, phần giao diện nhìn thấy)** không cho biết có bao nhiêu tiến trình. Một ứng dụng có thể dùng nhiều tiến trình; bấm biểu tượng lần nữa không nhất thiết tạo tiến trình mới. Một **Background process (tiến trình nền không cần hiện cửa sổ)** có thể giữ dữ liệu trong RAM dù dùng ít CPU. Trên Mac, đóng cửa sổ cuối không đồng nghĩa thoát ứng dụng.

Dùng Task Manager (Windows), Activity Monitor (Mac) hoặc System Monitor (GNOME) để **quan sát**, không buộc dừng. So sánh danh sách tiến trình đang chạy trước và sau khi đóng cửa sổ. Chờ công cụ cập nhật; bảo đảm bộ lọc hiện cả tiến trình nền. Lịch sử chỉ nói về lúc trước. Tên còn hiện trong danh sách hiện tại không chứng minh đó là chính tiến trình ban đầu.

## Ba lượt thử, ba điều cần ghi

Trợ giúp mẫu 2.4 đã mở ở màn hình tìm kiếm, cùng máy, hệ điều hành và bộ tài liệu. Yêu cầu: đang chờ kết quả vẫn phải mở được Mục lục. **T = 0** là lúc bấm Tìm; các mốc sau tính bằng giây.

| Lượt | Quan sát và cách đọc                                                                                                                                                                        |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A    | T+2: Mục lục mở ngay. T+11: có kết quả. Chờ kết quả 11 giây; cần giới hạn trong yêu cầu để gọi là chậm quá mức.                                                                             |
| B    | Bấm Mục lục ở T+2; T+8 chưa mở; T+14 mới mở. Chờ giao diện 12 giây, dấu hiệu **Hang (giao diện không đáp lại thao tác)** rồi phục hồi. Không biết lúc có kết quả.                           |
| C    | T+4, cửa sổ biến mất và hệ điều hành báo “Trợ giúp mẫu đã thoát bất ngờ”. Thông báo cụ thể là dấu hiệu **Crash (ứng dụng gặp sự cố và thoát bất ngờ)**. Chỉ mất cửa sổ chưa đủ để kết luận. |

Một nút Tìm bị khóa có thể là chủ đích. 12 giây ở B không phải ngưỡng chung để kết luận ứng dụng bị treo.

## Đọc số đo và báo lại

| Mốc của lượt A        | CPU toàn máy | RAM của một tiến trình |
| --------------------- | -----------: | ---------------------: |
| Trước Tìm             |          12% |                 180 MB |
| T+2, Mục lục mở       |          56% |                 210 MB |
| T+12, kết quả đã hiện |          16% |                 195 MB |

56% gồm cả công việc khác của máy; 210 MB không nhất thiết là toàn bộ RAM của ứng dụng. T+12 là mốc đo sau khi có kết quả ở T+11. Các lần đọc rời nhau có thể bỏ lỡ thay đổi giữa chúng và không chỉ ra nguyên nhân.

Ghi máy, phiên bản hệ điều hành và ứng dụng, dữ liệu, trạng thái ban đầu, thao tác, **Expected Result (điều cần xảy ra theo yêu cầu)** và **Actual Result (điều quan sát được khi thử)**. Kèm thời điểm, đối tượng đo, đơn vị và nguyên văn thông báo nếu có. Che dữ liệu riêng trước khi chia sẻ.

## Tài liệu tham khảo

- [Apple: Xem thông tin về các quá trình trên máy Mac](https://support.apple.com/vi-vn/guide/activity-monitor/actmntr1001/mac) hướng dẫn chọn danh sách và xem hoạt động.
- [Microsoft: Công cụ cấu hình hệ thống trong Windows](https://support.microsoft.com/vi-vn/windows/experience/system-configuration-tools-in-windows), mục Trình quản lý Tác vụ, giới thiệu cách theo dõi CPU và bộ nhớ.
