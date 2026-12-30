---
lessonId: "foundation-f05-test-monitoring-control"
domainId: "foundation"
moduleId: "foundation-f05"
slug: "test-monitoring-control"
title: "Theo dõi và kiểm soát kiểm thử"
locale: "vi"
version: 1
---

## Đọc tình hình kiểm thử đúng mẫu số

**Test Monitoring** (theo dõi kiểm thử) là thu thập thông tin để so với kế hoạch và điều kiện đã thống nhất. **Test Control** (kiểm soát kiểm thử) dùng thông tin đó để đổi lịch, sắp lại thứ tự ca hoặc gỡ vướng.

Các số dưới đây ghi nhận tình trạng của cửa hàng giả lập Project B tại một thời điểm. Chỉ ca có Pass hoặc Fail được tính là đã chạy. Blocked nghĩa là bị chặn **trước khi chạy** trong ví dụ này; nhóm khác có thể dùng quy ước khác.

**Mười ca theo kế hoạch:** 6 Pass (đạt), 1 Fail (không đạt), 1 Blocked (bị chặn trước khi chạy) và 2 Not Run (chưa chạy, tách khỏi nhóm bị chặn).

- **Tiến độ chạy:** (6 Pass + 1 Fail) / 10 ca theo kế hoạch = **7/10 = 70%**. Cộng ca bị chặn vào số đã chạy sẽ ra 80%, nhưng ca đó chưa được thực hiện.
- **Pass Rate** (tỷ lệ đạt trong các ca đã chạy theo quy ước trên): 6 Pass / 7 ca có kết quả = **6/7 ≈ 85,7%**. Nếu cả 10 ca chưa có Pass hay Fail, tiến độ là 0/10, còn tỷ lệ đạt chưa tính được vì mẫu số bằng 0.
- **Bị chặn trước khi chạy:** 1 Blocked / 10 ca theo kế hoạch = **10%**. **Not Run:** 2 Not Run / 10 ca theo kế hoạch = **20%**.

Tỷ lệ đạt không thay cho độ bao phủ, không cho biết các ca chưa chạy sẽ ra sao, và không quyết định phát hành. Một bảng tại một thời điểm cũng không cho thấy xu hướng.

## Đo điều gì thì chọn số liệu đó

Ngoài số ca đã chuẩn bị và đã chạy, nhóm có thể theo dõi công thực tế so với kế hoạch, lỗi được ghi và đã xử lý, mức ưu tiên của lỗi còn mở và rủi ro còn lại. Thời gian phản hồi trong điều kiện đã định là một số đo chất lượng sản phẩm. Chi phí thực tế có thể so với ngân sách nếu có số liệu.

**126 phút** là công chạy dự kiến của mười ca. **80 phút** là ngân sách của bài chọn ca trước khi chạy. Bảng kết quả không có công hay thời gian thực tế. TC10 chưa chạy nên chưa có số đo để so với ngưỡng hiện phí không quá 2 giây trong thiết lập tham chiếu của B05.

**Test Coverage** cho biết đã kiểm bao nhiêu mục trên tổng số mục theo một tiêu chí. Cùng một bảng giả lập cho hai phép đếm khác nhau:

- **B02, các trường hợp trong bảng đầy đủ về phí: 3/4.** TC04 kiểm thành viên dưới 500.000 đồng, TC05 kiểm khách không phải thành viên dưới 500.000 đồng, TC06 kiểm khách không phải thành viên từ 500.000 đồng. Còn thiếu thành viên từ 500.000 đồng. TC05 đã kiểm dù không đạt; chỉ hai trong ba ca phí đã chạy đạt.
- **B03, các chuyển trạng thái hợp lệ của đơn: 1/3.** TC07 đã kiểm thanh toán giả lập, từ Chờ thanh toán sang Đã thanh toán. TC08 (nhận hàng từ Đã thanh toán sang Hoàn tất) chưa chạy. TC09 (hủy từ Chờ thanh toán sang Đã hủy) bị chặn. Phép đếm không bao gồm các thao tác không hợp lệ.

Không cộng hai phép đếm thành một tỷ lệ bao phủ chung. Cả hai cũng khác phép đếm 7/10 ca đã chạy.

## Khi điều kiện thực tế khác kế hoạch

Nhóm dự kiến có đơn riêng còn Chờ thanh toán trước giờ bắt đầu để chạy TC09. Thực tế chưa có đơn; ghi TC09 bị chặn và chưa thể đánh giá việc hủy. Đó là theo dõi. Để kiểm soát, hỏi người chuẩn bị dữ liệu khi nào có đơn, thống nhất đổi lịch với người phụ trách, rồi kiểm tra lại đơn trước khi chạy. Không dùng đơn TC07 đã thanh toán để kiểm hủy thay cho đơn riêng.

Nếu đơn TC07 còn truy cập được, đúng trạng thái Đã thanh toán và thứ tự ưu tiên cho phép, nhóm có thể chạy TC08 để kiểm nhận hàng trong lúc chờ. TC05 là việc khác: giỏ không phải thành viên, tiền hàng 499.000 đồng hiện phí 0 thay vì 30.000 đồng. Chuyển kết quả để nhóm xem xét lỗi. Khi có đúng bản sửa, kiểm lại TC05 để xác nhận lỗi ban đầu đã hết hay chưa, rồi kiểm hồi quy có chọn lọc những trường hợp có thể bị ảnh hưởng bởi phần sửa.

Sau khi điều chỉnh, theo dõi điều kiện mới và chỉ ghi kết quả khi có bằng chứng. Báo phần chưa kiểm, điều kiện chưa đạt và rủi ro còn lại cho người có quyền quyết định phát hành.

## Đọc thêm

- [ISTQB CTFL v4.0.1, §§5.3–5.3.1: Theo dõi, kiểm soát và số liệu kiểm thử](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=53)
- [ISTQB CTFL v4.0.1, §5.1.3: Điều kiện bắt đầu và hoàn tất](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=49)
