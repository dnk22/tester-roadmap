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

## Ước lượng từ số liệu

**Ratio-based Estimation** (ước lượng theo tỷ lệ lịch sử): lấy tỷ lệ công kiểm thử trên công phát triển ở đợt tương đồng nhân với công phát triển dự kiến của đợt mới.

**Ví dụ:** 0,4 giờ công kiểm thử/giờ công phát triển × 30 giờ công phát triển = **12 giờ công kiểm thử**. Giữ đúng chiều tỷ lệ, so phạm vi và cách ghi công giữa hai đợt trước khi áp dụng.

**Extrapolation** (ngoại suy từ phần đã đo của chính đợt này): số phút đã đo trên mỗi ca × số ca tương đương còn lại.

**Ví dụ riêng:** 32 phút ÷ 4 ca = 8 phút/ca; 8 phút/ca × 6 ca = **48 phút thực thi còn lại**. Chỉ dùng khi tốc độ đại diện; không cộng 32 phút đã chạy hay công chuẩn bị, điều tra lỗi. Đây không phải số đo của TC01–TC10: 126 phút ở Project B là dự kiến; kết quả giả lập không ghi thời gian chạy hay thời gian theo lịch.

## Ước lượng từ ba điều kiện

**Three-point Estimation** (ước lượng từ ba điều kiện cho cùng một việc) giữ nguyên phạm vi và đơn vị: O khi thuận lợi, M ở điều kiện khả dĩ nhất, P khi bất lợi. Ví dụ O=4, M=8, P=18 giờ công:

- **Công ước lượng E:** (O + 4 × M + P) ÷ 6 = (4 + 4 × 8 + 18) ÷ 6 = **9 giờ công**.
- **Độ lệch chuẩn ước tính SD:** (P − O) ÷ 6 = (18 − 4) ÷ 6 ≈ **2,33 giờ công**.

SD giúp diễn đạt độ bất định theo mô hình, không bảo đảm một khoảng công hay giờ bàn giao.

## Khi cần làm rõ vì sao ước lượng khác nhau

**Wideband Delphi** (ước lượng độc lập, trao đổi lý do chênh lệch rồi ước lượng lại) giúp nhóm thống nhất mình đang tính cùng việc. Nếu ba người dự kiến 3, 4 và 9 giờ công chuẩn bị dữ liệu mà chỉ người thứ ba tính cả công tạo đơn, đừng lấy trung bình ngay. Nhóm chốt lại phạm vi, ước lượng độc lập lần nữa và lặp khi cần để đạt đồng thuận. **Planning Poker** (biến thể dùng thẻ số để thể hiện ước lượng) phục vụ trao đổi, không phải công thức lấy trung bình; số trên thẻ không mặc định là giờ công.

Khi chia sẻ ước lượng, ghi đơn vị, phần đã tính và điều kiện để con số còn hợp lý. Nếu dữ liệu, mức độ phức tạp hoặc điều kiện thực hiện thay đổi, cập nhật ước lượng trước khi dùng để xếp lịch.

## Đọc thêm

- [ISTQB CTFL v4.0.1, §5.1.4: Bốn kỹ thuật ước lượng công kiểm thử](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=49)
