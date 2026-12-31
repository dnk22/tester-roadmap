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

**Ảnh chụp kết quả giả lập của buổi kiểm khác — 10 ca.** Bài lập lịch 80 phút chưa thực thi ở Project B (cửa hàng giả lập) yêu cầu TC05–TC08 để tập chọn và sắp ca. Bộ kết quả riêng ở đây yêu cầu TC04, TC05 và TC09 khi xét điều kiện hoàn tất.

Chỉ Pass và Fail được tính là đã chạy; Blocked là bị chặn **trước khi chạy**. Nhóm khác có thể dùng quy ước khác.

**Đã chạy (7 ca):** 6 Pass (đạt), 1 Fail (không đạt). **Chưa thực hiện (3 ca):** 1 Blocked (TC09), 2 Not Run (TC08 và TC10). Ba ca bắt buộc: TC04 đạt, TC05 không đạt, TC09 bị chặn.

- **Tiến độ chạy:** (6 Pass + 1 Fail) / 10 ca theo kế hoạch = **7/10 = 70%**. Không cộng ca bị chặn thành 80%.
- **Pass Rate** (tỷ lệ đạt trong các ca đã chạy theo quy ước trên): 6 Pass / 7 ca có kết quả = **6/7 ≈ 85,7%**. Nếu chưa có Pass hay Fail, tiến độ là 0/10; tỷ lệ đạt chưa tính được (mẫu số 0).
- **Bị chặn trước khi chạy:** 1 Blocked / 10 ca theo kế hoạch = **10%**. **Not Run:** 2 Not Run / 10 ca theo kế hoạch = **20%**.

Pass Rate không đo độ bao phủ hay chất lượng toàn sản phẩm, cũng không quyết định phát hành. Ca chưa chạy chưa có kết quả; ảnh chụp tại một thời điểm không cho thấy xu hướng.

## Đo điều gì thì chọn số liệu đó

Ngoài số ca đã chuẩn bị và đã chạy, nhóm theo dõi công thực tế so với kế hoạch, số lỗi đã ghi và đã xử lý, ưu tiên của lỗi còn mở, rủi ro còn lại. Số đo như thời gian phản hồi phản ánh một đặc tính chất lượng trong điều kiện đã định; chi phí thực tế được so với ngân sách nếu có dữ liệu.

**126 phút** là công chạy dự kiến của mười ca; **80 phút** chỉ là ngân sách bài lập lịch riêng. Không có số liệu công hay thời gian thực tế. TC10 chưa chạy nên chưa có số đo so với ngưỡng hiện phí không quá 2 giây trong thiết lập tham chiếu B05.

**Test Coverage** cho biết số mục đã kiểm trên tổng số mục theo một tiêu chí:

- **B02, các trường hợp trong bảng đầy đủ về phí: 3/4.** TC04: thành viên dưới 500.000 đồng; TC05: không phải thành viên dưới 500.000 đồng; TC06: không phải thành viên từ 500.000 đồng. Thiếu thành viên từ 500.000 đồng. TC05 Fail vẫn được tính; chỉ 2/3 ca phí đã chạy đạt.
- **B03, các chuyển trạng thái hợp lệ của đơn: 1/3.** TC07 đã kiểm thanh toán giả lập (Chờ thanh toán sang Đã thanh toán). TC08 chưa chạy (nhận hàng, Đã thanh toán sang Hoàn tất). TC09 bị chặn (hủy, Chờ thanh toán sang Đã hủy). Không tính thao tác không hợp lệ.

Không cộng hai phép đếm thành tỷ lệ bao phủ chung; cả hai khác tỷ lệ đã chạy 7/10.

## Khi điều kiện thực tế khác kế hoạch

**Vòng phản hồi:** Thu thập và so với kế hoạch; chọn việc, người phụ trách và điều kiện; kiểm tra lại sau điều chỉnh; cập nhật tình trạng bằng bằng chứng mới để tiếp tục theo dõi.

- **TC09:** Thiếu đơn riêng còn Chờ thanh toán nên ca hủy bị chặn, chưa có kết quả. Người chuẩn bị dữ liệu cấp đúng đơn, người phụ trách buổi kiểm thống nhất lịch. Tester xác nhận lại đơn trước khi chạy; không dùng đơn TC07 đã thanh toán để thay.
- **TC05:** Giỏ không phải thành viên, tiền hàng 499.000 đồng hiện phí 0 thay vì 30.000 đồng. Tester chuyển bằng chứng cho nhóm xem xét. Chỉ kiểm lại để xác nhận TC05 khi có đúng bản chứa phần sửa và đủ điều kiện; chọn hồi quy các hành vi có thể bị ảnh hưởng.

Trong lúc chờ, chạy TC08 kiểm nhận hàng nếu đơn TC07 còn truy cập được, đúng trạng thái Đã thanh toán và ưu tiên cho phép. Chỉ cập nhật khi có bằng chứng; báo phần chưa kiểm, điều kiện chưa đạt và rủi ro còn lại cho người có thẩm quyền quyết định phát hành.

## Đọc thêm

- [ISTQB CTFL v4.0.1, §§5.3–5.3.1: Theo dõi, kiểm soát và số liệu kiểm thử](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=53)
- [ISTQB CTFL v4.0.1, §5.1.3: Điều kiện bắt đầu và hoàn tất](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=49)
