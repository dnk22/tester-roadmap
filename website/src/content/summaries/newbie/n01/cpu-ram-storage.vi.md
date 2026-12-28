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

- **Storage** (nơi giữ tệp đã ghi) giữ được tệp qua những lần tắt máy bình thường. HDD dùng đĩa từ quay; SSD thường dùng flash, bộ nhớ giữ được dữ liệu khi không có điện. Với tệp, **I/O** (Input/Output: đưa dữ liệu vào hoặc ra) gồm **đọc** để lấy dữ liệu và **ghi** để tạo hoặc cập nhật dữ liệu ở nơi lưu.
- **Random Access Memory (RAM)** (bộ nhớ làm việc nhanh) giữ tạm dữ liệu và chỉ dẫn đang dùng; nội dung cần điện để duy trì. Ứng dụng có thể dùng lại một số trong RAM mà không đọc lại tệp sau mỗi lần sửa.
- **Central Processing Unit (CPU)** (bộ xử lý thực thi chỉ dẫn) lấy chỉ dẫn từ hệ thống bộ nhớ, giải mã và thực thi, chẳng hạn cộng hai số. Nhận thao tác và cập nhật màn hình còn cần những chỉ dẫn khác.

## Tổng mới là 55, sao tệp gốc vẫn là 50?

Bạn mở tệp **Chi phí**, có hai khoản 30 và 20, tổng 50. Ứng dụng tự tính lại nhưng không tự lưu hay đồng bộ. Khi sửa 20 thành 25, bảng đang dùng hiện 55; tệp gốc chưa bị ghi lại, tổng vẫn là 50.

Sau khi chọn **Lưu thành bản sao**, đóng các cửa sổ mẫu mà không lưu thêm vào bản gốc. Mở lại từng tệp ở đúng thư mục: **Chi phí mới** phải có 30 và 25, tổng 55; **Chi phí** phải còn 30 và 20, tổng 50. Chỉ kiểm bản sao sẽ bỏ sót lỗi ghi đè bản gốc. Mở lại thành công xác nhận kết quả của tính năng; do hệ thống có thể ghi qua bộ nhớ đệm, nó không cho biết chính xác lúc dữ liệu xuống ổ vật lý.

## Đọc số liệu khi máy chậm

Cùng máy, cùng tệp, cùng bản ứng dụng đã chạy sẵn. Bấm giờ từ lúc chọn **Mở** đến lúc thao tác được với bảng.

| Phạm vi đo                                        | Lượt A       | Lượt B       |
| ------------------------------------------------- | ------------ | ------------ |
| Thời gian mở                                      | 6 giây       | 11 giây      |
| CPU toàn máy, trung bình 4 giây đầu               | 48%          | 73%          |
| RAM toàn máy ở giây thứ 4, đang dùng/tổng         | 5,6/8 GB     | 6,8/8 GB     |
| Chỗ trống trước khi mở                            | 24 GB        | 24 GB        |
| Đọc và ghi trên ổ theo dõi, trung bình 4 giây đầu | 12 và 1 MB/s | 30 và 9 MB/s |

Lượt B lâu hơn 5 giây; muốn biết 11 giây có đạt không phải biết thời gian cho phép. Phần trăm CPU đo mức sử dụng toàn máy trong 4 giây đầu, không phải tốc độ CPU, mức sử dụng riêng của ứng dụng hay số đo cả 11 giây. MB và GB đo lượng dữ liệu; MB/s đo lượng dữ liệu mỗi giây. 30 MB/s trong 4 giây là khoảng **120 MB đọc trên ổ theo dõi**, không phải kích thước tệp. Con số RAM 6,8/8 GB cũng là số toàn máy tại một mốc.

**Memory Leak** (bộ nhớ đã không còn cần nhưng vẫn bị giữ lại) không thể kết luận qua một lần đo RAM. Quan sát qua nhiều lượt mở, đóng và sau khi công việc kết thúc. **Memory Pressure** (chỉ báo macOS về khả năng đáp ứng nhu cầu bộ nhớ) dựa trên nhiều yếu tố, không chỉ phần trăm RAM. B có tác vụ sao chép tệp trên ổ theo dõi; ghi công cụ, mốc đo, phạm vi và tình trạng tệp vừa mở hay chưa. Lặp lại cùng thao tác sau khi sao chép xong để đối chiếu.

Nếu xuất video báo thiếu chỗ, so **ước tính tệp xuất 6 GB** với **4 GB còn trống** ở ổ đích, không so với tổng sức chứa 256 GB. Ví dụ này thiếu khoảng 2 GB. Không dùng kích thước tệp nguồn thay ước tính đầu ra.

## Tài liệu tham khảo

- [Kingston: Bộ nhớ và thiết bị lưu trữ khác nhau thế nào?](https://www.kingston.com/vn/blog/pc-performance/difference-between-memory-storage)
- [AWS: CPU là gì?](https://aws.amazon.com/vi/what-is/cpu/)
- [Apple: Xem mức sử dụng bộ nhớ trên máy Mac](https://support.apple.com/vi-vn/guide/activity-monitor/actmntr1004/mac)
