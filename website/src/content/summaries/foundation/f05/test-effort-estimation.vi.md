---
lessonId: "foundation-f05-test-effort-estimation"
domainId: "foundation"
moduleId: "foundation-f05"
slug: "test-effort-estimation"
title: "Ước lượng công việc kiểm thử"
locale: "vi"
version: 1
---

## Chốt phạm vi trước khi tính

**Test Effort Estimation** (ước lượng lượng công việc cần để đạt mục tiêu kiểm thử) có thể tính cả chuẩn bị dữ liệu, thiết kế và viết ca, thực thi, điều tra kết quả, kiểm lại sau khi sửa, báo cáo và tổng kết. **Giờ công** đo lượng việc; **thời gian theo lịch** tính từ lúc bắt đầu đến lúc xong, gồm cả thời gian chờ. Hai giờ công có thể kéo dài qua cả buổi nếu phải đợi bản chạy hoặc dữ liệu.

## Bốn cách, tùy thông tin sẵn có

### Số liệu đã đo

- **Ratio-based Estimation** (ước lượng theo tỷ lệ lịch sử): nếu đợt tương đồng cần 0,4 giờ công kiểm thử cho mỗi giờ công phát triển, thì 30 giờ công phát triển dự kiến tương ứng **0,4 × 30 = 12 giờ công kiểm thử**. Giữ đúng chiều tỷ lệ và kiểm tra hai đợt có phạm vi và cách tính công giống nhau không.
- **Extrapolation** (ngoại suy từ phần đã làm của chính đợt này): trong một mẫu số liệu minh họa riêng, giả sử bốn ca tương đương đã chạy trong 32 phút, tức **32 ÷ 4 = 8 phút/ca**. Sáu ca cùng loại còn lại cần khoảng **8 × 6 = 48 phút thực thi** nếu tốc độ không đổi. Không tính cả 32 phút đã làm, thời gian chuẩn bị hay điều tra lỗi vào 48 phút còn lại. Số đo phải đại diện cho phần chưa làm. Mẫu này tách khỏi TC01–TC10 của Project B: 126 phút là dự kiến, kết quả giả lập không có số đo thời gian chạy hay thời gian theo lịch.

### Nhận định của người có kinh nghiệm

- **Wideband Delphi** (ước lượng độc lập, trao đổi lý do chênh lệch rồi ước lượng lại): ba người dự kiến 3, 4 và 9 giờ công chuẩn bị dữ liệu. Số 9 gồm công tạo đơn, còn hai số kia giả định đơn đã sẵn sàng. Thống nhất phạm vi, sau đó mỗi người ước lượng lại riêng và lặp khi cần để đạt đồng thuận. Không thay bước này bằng trung bình. **Planning Poker** (biến thể thể hiện ước lượng qua thẻ số) cũng có thể làm rõ lý do chênh lệch; số trên thẻ không mặc định là giờ công.
- **Three-point Estimation** (ước lượng từ ba điều kiện cho cùng một việc): giữ nguyên phạm vi và đơn vị, lấy O khi thuận lợi, M ở điều kiện khả dĩ nhất và P khi bất lợi. Chẳng hạn, O=4, M=8, P=18 giờ công, với M có trọng số 4 trong mô hình đang dùng:
  - **E = (O + 4 × M + P) ÷ 6** = (4 + 4 × 8 + 18) ÷ 6 = **9 giờ công**.
  - **SD = (P − O) ÷ 6** = (18 − 4) ÷ 6 ≈ **2,33 giờ công**. Đây là độ lệch chuẩn ước tính theo mô hình, không phải khoảng công được bảo đảm hay lời hẹn bàn giao.

Khi chia sẻ ước lượng, ghi đơn vị, việc đã tính và điều kiện để số đó còn hợp lý. Nếu dữ liệu, mức độ phức tạp hoặc điều kiện thực hiện thay đổi, nhóm cần xem lại ước lượng trước khi dùng để xếp lịch.

## Đọc thêm

- [ISTQB CTFL v4.0.1, §5.1.4: Bốn kỹ thuật ước lượng công kiểm thử](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=49)
