---
lessonId: newbie-n01-cpu-ram-storage
domainId: newbie
moduleId: newbie-n01
slug: cpu-ram-storage
title: "CPU, RAM và bộ nhớ lưu trữ"
locale: vi
version: 1
---

## Một phép cộng, ba vai trò

Để biết bảng tính đã lưu hay chưa, hãy phân biệt **dữ liệu đang dùng** với **dữ liệu đã ghi**.

- **Ổ lưu trữ (storage)** giữ tệp sau khi tắt máy bình thường. Ổ cứng HDD dùng đĩa từ quay, ổ thể rắn SSD thường dùng bộ nhớ flash. Đọc là lấy dữ liệu để dùng, ghi là tạo hoặc cập nhật dữ liệu ở nơi lưu. Đây là hai thao tác vào/ra (I/O).
- **RAM** là bộ nhớ làm việc nhanh, cần điện để giữ nội dung. Chương trình có thể dùng lại giá trị trong RAM mà không phải đọc lại tệp sau mỗi lần sửa.
- **CPU** là bộ xử lý trung tâm. Nó lấy, giải mã và thực thi các chỉ dẫn của chương trình, chẳng hạn cộng hai số. Cập nhật một ô trên màn hình cần nhiều chỉ dẫn.

## Tổng mới là 55, sao tệp gốc vẫn là 50?

Tệp **Chi phí** có hai khoản 30 và 20. Ứng dụng tự tính tổng, không tự lưu hay đồng bộ. Sửa 20 thành 25, màn hình hiện 55. Chọn **Lưu thành bản sao**, đóng bảng mẫu mà không lưu thêm vào bản gốc, rồi mở lại từng tệp từ đúng thư mục:

- **Chi phí mới** phải có 30 và 25, tổng 55.
- **Chi phí** phải còn 30 và 20, tổng 50.

Chỉ kiểm bản sao sẽ bỏ sót trường hợp bản gốc bị ghi đè. Mở lại đúng nội dung xác nhận kết quả của tính năng, không cho biết thời điểm dữ liệu thực sự xuống ổ vì hệ thống có thể ghi qua bộ nhớ đệm.

## Đọc số liệu khi máy chậm

Ví dụ, cùng một bảng mở trong 6 giây ở lượt A và 11 giây ở lượt B. Lượt B lâu hơn 5 giây. Muốn kết luận có đạt yêu cầu hay không, cần biết thời gian cho phép.

- **CPU toàn máy 73%** trung bình trong 4 giây đầu: mức sử dụng, không phải tốc độ hay phần dùng riêng của ứng dụng.
- **RAM toàn máy 6,8/8 GB** ở giây thứ 4: một mốc chưa chứng minh ứng dụng giữ bộ nhớ không còn cần dùng (rò rỉ bộ nhớ).
- **Đọc 30 MB/s** trung bình trong 4 giây: khoảng 120 MB trên ổ đó, có thể từ nhiều tác vụ. MB/s đo lượng dữ liệu mỗi giây; MB, GB đo lượng dữ liệu.

**Ghi nhớ:** ghi công cụ, mốc đo, phạm vi và việc khác máy đang làm. Lặp lại cùng thao tác để đối chiếu. Nếu xuất video báo thiếu chỗ, so dung lượng đầu ra dự kiến với chỗ trống ở ổ đích, không phải tổng dung lượng ổ.

## Tài liệu tham khảo

- [Kingston: Bộ nhớ và thiết bị lưu trữ khác nhau thế nào?](https://www.kingston.com/vn/blog/pc-performance/difference-between-memory-storage)
- [AWS: CPU là gì?](https://aws.amazon.com/vi/what-is/cpu/)
- [Apple: Xem mức sử dụng bộ nhớ trên máy Mac](https://support.apple.com/vi-vn/guide/activity-monitor/actmntr1004/mac)
