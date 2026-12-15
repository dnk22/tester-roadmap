---
lessonId: newbie-n01-cpu-ram-storage
domainId: newbie
moduleId: newbie-n01
slug: cpu-ram-storage
title: "CPU, RAM và bộ nhớ lưu trữ"
locale: vi
version: 1
---

## Tổng quan và mục tiêu

Hai lần mở cùng một bộ ảnh trên cùng máy, một lần mất 3 giây và một lần mất 11 giây. Sự chênh lệch là điều đo được; chưa đủ để nói máy thiếu RAM hay CPU quá chậm. Bài này giúp bạn:

- Phân biệt CPU, RAM và thiết bị lưu trữ theo việc chúng làm.
- Đọc số liệu CPU, bộ nhớ, dung lượng trống và hoạt động đọc/ghi.
- So sánh hai lần thử và tách quan sát khỏi giả thuyết.

## 1. Ba vai trò khi mở và lưu ảnh

**CPU (bộ xử lý trung tâm)** thực thi các chỉ dẫn của chương trình. Khi người dùng mở ảnh, ứng dụng chạy các chỉ dẫn để đọc, xử lý và trình bày ảnh. CPU không phải nơi giữ tệp ảnh sau khi tắt máy.

**RAM (bộ nhớ làm việc)** giữ tạm chỉ dẫn và dữ liệu đang dùng, chẳng hạn ảnh mà ứng dụng đang xử lý. Nội dung RAM thông thường không còn khi mất điện. Ảnh đang chỉnh nhưng chưa lưu không nên được coi là đã có bản lưu.

**Storage (bộ nhớ lưu trữ)**, như SSD hoặc HDD, giữ tệp đã được ghi thành công để sử dụng lại. **Read (đọc)** lấy dữ liệu từ tệp; **write (ghi)** tạo hoặc cập nhật dữ liệu ở nơi lưu. Mở được ảnh gốc và lưu được bản xuất là hai kết quả riêng.

## 2. Dung lượng không phải mức hoạt động

| Quan sát                           | Cách đọc                                                              |
| ---------------------------------- | --------------------------------------------------------------------- |
| CPU sử dụng 55%                    | Mức sử dụng đo tại thời điểm hoặc khoảng đo, không phải tốc độ xử lý. |
| RAM dùng 6/8 GB                    | Đang dùng 6 GB; 8 GB là tổng dung lượng hiển thị.                     |
| Ổ 256 GB, còn 4 GB                 | 256 GB là dung lượng tổng; khoảng 4 GB còn chứa thêm được.            |
| Đang đọc và ghi nhiều khi chép ảnh | Ổ đang hoạt động; không có nghĩa ổ sắp đầy.                           |

Đọc số theo phạm vi mà công cụ hiển thị. Chỉ báo **memory pressure (áp lực bộ nhớ)** trên macOS phản ánh mức độ hệ thống đáp ứng nhu cầu bộ nhớ, không phải ngưỡng cố định của phần trăm RAM. Một lần thấy RAM dùng nhiều mà thao tác vẫn phản hồi bình thường không chứng minh thiếu RAM.

## 3. Ghi bằng chứng theo thời điểm

Để so sánh, giữ cùng máy, ứng dụng, bộ ảnh mẫu và thao tác. Ghi lúc bắt đầu, lúc ảnh sẵn sàng, hoạt động nền quan sát được và các chỉ số lấy quanh cùng thời điểm. Tách những gì đã thấy khỏi điều chưa biết.

Ví dụ minh họa: lần A mở bộ ảnh trong 3 giây. Lần B mất 11 giây, và công cụ cũng hiển thị hoạt động đọc/ghi tăng lúc đó. Hai hiện tượng trùng thời điểm, nhưng chưa chỉ ra nguyên nhân. Có thể lặp lại khi không sao chép tệp nền và ghi các điều kiện khác biệt; không thay nhiều điều kiện cùng lúc rồi gán kết quả cho một điều kiện.

Khi ổ gần đầy và xuất tệp báo lỗi, ghi thao tác, dung lượng trống tại thời điểm đó và thông báo thực tế. Không suy ra ổ hỏng hoặc bảo đảm thao tác sẽ thất bại chỉ vì thấy một con số thấp.

## Ghi nhớ

- CPU thực thi; RAM giữ dữ liệu đang làm việc; ổ lưu tệp đã ghi.
- Dung lượng tổng, dung lượng trống và hoạt động đọc/ghi trả lời các câu hỏi khác nhau.
- Đo cùng thao tác, ghi thời điểm và điều kiện trước khi kết luận.

## Tài liệu tham khảo

- [IBM — What is computer hardware?](https://www.ibm.com/think/topics/hardware): vai trò của linh kiện vật lý.
- [Apple — View CPU activity](https://support.apple.com/guide/activity-monitor/view-cpu-activity-actmntr43452/mac): phạm vi chỉ số CPU trên macOS.
- [Apple — View memory usage](https://support.apple.com/en-euro/guide/activity-monitor/actmntr1004/mac): ý nghĩa của áp lực bộ nhớ.
- [Apple — View disk activity](https://support.apple.com/en-my/guide/activity-monitor/actmntr1005/mac): các phép đo đọc và ghi.
