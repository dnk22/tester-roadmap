---
lessonId: newbie-n01-programs-processes-resources
domainId: newbie
moduleId: newbie-n01
slug: programs-processes-resources
title: "Chương trình, tiến trình và tài nguyên"
locale: vi
version: 1
---

## Đóng cửa sổ, điều gì còn chạy?

- **Chương trình (program)** là tập hợp chỉ dẫn máy tính thực hiện. Máy có thể đã cài chương trình nhưng chưa chạy nó.
- **Tiến trình (process)** là một lần thực thi chương trình do hệ điều hành quản lý. CPU xử lý chỉ dẫn, RAM giữ dữ liệu đang dùng. Khi tiến trình kết thúc, hệ điều hành thu hồi tài nguyên riêng của nó. Chương trình vẫn còn trên máy.
- **Cửa sổ (window)** là phần giao diện bạn thấy. Một ứng dụng có thể dùng nhiều tiến trình. Đếm cửa sổ không cho biết số tiến trình.
- **Tiến trình nền (background process)** có thể làm việc mà không hiện cửa sổ. Khi chờ, nó có thể giữ dữ liệu trong RAM nhưng dùng rất ít CPU.

Sau khi đóng cửa sổ, xem danh sách tiến trình hiện tại sau lần cập nhật tiếp theo. Kiểm tra cả bộ lọc: danh sách chỉ hiện cửa sổ có thể bỏ sót tiến trình nền. Mục lịch sử chỉ cho biết hoạt động đã qua.

## Ba dấu hiệu cần phân biệt

Ví dụ: sau khi bấm Tìm, bạn vẫn phải mở được Mục lục trong lúc chờ.

- **Chờ kết quả:** Mục lục mở ngay, kết quả tìm kiếm hiện sau 11 giây. So với yêu cầu thời gian của ứng dụng để biết có chậm quá mức không.
- **Dấu hiệu treo (hang):** bấm Mục lục, không thấy phản hồi trong 12 giây rồi bảng mới mở. Đây là thời gian chờ bảng mở, không phải thời gian tìm kiếm. Một nút bị khóa theo thiết kế không chứng minh ứng dụng treo.
- **Dấu hiệu ứng dụng gặp sự cố (crash):** cửa sổ biến mất và hệ điều hành báo ứng dụng đã thoát bất ngờ. Ghi nguyên văn thông báo và thao tác trước đó. Nếu chỉ mất cửa sổ, chưa đủ căn cứ kết luận ứng dụng đã thoát.

## Đọc số đo theo hoàn cảnh

Dùng công cụ sẵn có như Task Manager trên Windows, Giám sát hoạt động trên Mac hoặc System Monitor trên GNOME. Chỉ quan sát, không đổi quyền hay buộc dừng tiến trình.

- Ghi thời điểm, đối tượng và đơn vị trước, trong và sau thao tác. Ví dụ: sau 2 giây, CPU **toàn máy** là 56%, RAM **một tiến trình** là 210 MB.
- Công cụ có thể bỏ lỡ một đợt tăng ngắn giữa hai lần cập nhật. Số đo giúp mô tả hoàn cảnh, chưa giải thích nguyên nhân.
- Khi so sánh, giữ cùng máy, phiên bản hệ điều hành và ứng dụng, dữ liệu mẫu và trạng thái ban đầu. Ghi điều mong đợi, điều xảy ra và thời gian. Che thông tin cá nhân trước khi chia sẻ.

## Tài liệu tham khảo

- [Apple: Xem thông tin về các quá trình trên máy Mac](https://support.apple.com/vi-vn/guide/activity-monitor/actmntr1001/mac) hướng dẫn chọn danh sách và xem hoạt động.
- [Microsoft: Công cụ cấu hình hệ thống trong Windows](https://support.microsoft.com/vi-vn/windows/experience/system-configuration-tools-in-windows), mục Trình quản lý Tác vụ, giới thiệu cách theo dõi CPU và bộ nhớ.
