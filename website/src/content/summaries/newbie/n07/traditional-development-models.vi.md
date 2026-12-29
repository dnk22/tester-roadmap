---
lessonId: "newbie-n07-traditional-development-models"
domainId: "newbie"
moduleId: "newbie-n07"
slug: "traditional-development-models"
title: "Các mô hình phát triển phần mềm truyền thống"
locale: "vi"
version: 1
---

## Waterfall: dùng mốc để bàn giao

**Waterfall** là mô hình phát triển tuần tự. Với báo cáo tháng, nhóm thống nhất định dạng và thời điểm chốt kỳ, rồi dùng yêu cầu đó để thiết kế. Thiết kế là căn cứ làm bản chạy; kết quả kiểm tra bản chạy giúp nhóm quyết định bàn giao. Khi yêu cầu khá ổn định, mốc bàn giao giúp người nhận biết bản nào đang được dùng. Nếu một giả định thay đổi muộn, nhóm có thể phải quay lại sửa những kết quả đã dựa vào nó.

## V-model: nối điều đã định nghĩa với cách kiểm tra

Nhánh trái của chữ V đi từ yêu cầu đến thiết kế và quy tắc chi tiết. Đáy là hiện thực trong chương trình. Nhánh phải đi từ kiểm tra chi tiết đến kết quả người dùng cần. Đọc ngang để nối mỗi đầu ra với câu hỏi kiểm tra tương ứng:

| Điều đã định nghĩa                  | Điều cần kiểm tra                                 |
| ----------------------------------- | ------------------------------------------------- |
| Xuất báo cáo của chi nhánh đã chọn. | Chọn Bắc có nhận đúng báo cáo Bắc không?          |
| Thiết kế truyền mã chi nhánh.       | Mã của chi nhánh Bắc có đến đúng phần nhận không? |
| Quy tắc lọc kỳ báo cáo.             | Báo cáo có chọn đúng các dòng thuộc kỳ không?     |

Mỗi hàng nói về mục đích, không xếp lịch hay ấn định cấp độ kiểm thử. Chẳng hạn, nhóm có thể chuẩn bị bộ dữ liệu và câu hỏi về mã chi nhánh ngay lúc đọc thiết kế. Để biết mã thực sự có đến đúng phần nhận không, cần kiểm tra khi phần chương trình tương ứng đã chạy được. Nhóm có thể dùng mốc bàn giao mà vẫn chuẩn bị kiểm tra sớm; cả hai cách tổ chức đều không thay cho kết quả kiểm tra trên bản chạy.

## R1 sang R2: dùng đúng yêu cầu cho từng bản

**R1** chỉ xuất dữ liệu của chi nhánh đã chọn. **R2** giữ lựa chọn đó và thêm cách xuất tất cả chi nhánh mà người dùng có quyền xem. Nhóm cần xét lựa chọn mới trên màn hình, dữ liệu của các chi nhánh và phạm vi được phép. Trên bản áp dụng R2, báo cáo theo tùy chọn mới không được lẫn dữ liệu ngoài quyền; khi chọn riêng Bắc, báo cáo vẫn phải trả đúng dữ liệu Bắc. Giữ kết quả đã quan sát ở R1 dưới nhãn R1, ngay cả khi chuẩn bị kiểm tra lại lựa chọn cũ trên bản mới.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1: Vòng đời phát triển và kiểm thử](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=25)
- [Winston W. Royce: Managing the Development of Large Software Systems](https://holub.com/goodies/royce.waterfall.pdf)
