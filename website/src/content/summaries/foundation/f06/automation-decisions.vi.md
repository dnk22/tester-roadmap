---
lessonId: "foundation-f06-automation-decisions"
domainId: "foundation"
moduleId: "foundation-f06"
slug: "automation-decisions"
title: "Lựa chọn phạm vi kiểm thử tự động"
locale: "vi"
version: 1
---

## Chọn việc theo giá trị và điều kiện thực hiện

- **Giá trị:** Việc đó lặp nhiều, có nhiều dữ liệu hoặc nếu biết kết quả sớm thì nhóm xử lý được rủi ro nào?
- **Điều kiện:** Có thể tạo đúng dữ liệu và trạng thái ban đầu, tính được kết quả mong đợi, quan sát được kết quả thực tế, có quyền dùng công cụ và có người duy trì không?
- **Phán đoán:** Có thể giao phần chuẩn bị, so sánh hoặc đo lường cho công cụ mà vẫn để người kiểm thử khám phá và đánh giá điều chưa có tiêu chí đo.

Ở Project B giả lập, các số lượng 0, 1, 10, 11 giúp kiểm quy tắc chấp nhận số nguyên từ 1 đến 10. Nếu mỗi bản đều phải kiểm lại, nhóm đặt lại được giỏ thử và quan sát được kết quả chấp nhận hay từ chối, đây là phần đáng cân nhắc tự động. Ngược lại, chưa có đơn thử ở trạng thái Pending payment (chờ thanh toán) thì chưa thể quan sát thao tác hủy, dù quy tắc phải sang Cancelled (đã hủy) đã rõ. Công cụ có thể chuẩn bị giỏ để người kiểm thử tập trung đánh giá người mua có hiểu cách hiện phí hay không.

## So tổng công của hai cách

Giả sử trong một đợt phát hành, mỗi lượt chạy **cùng một bộ kiểm phí với cùng phạm vi**. Tất cả số sau là **phút công quy ước**, không phải số đo thực tế.

- Thủ công tốn 8 phút mỗi lượt.
- Tự động tốn 60 phút thiết lập một lần, 12 phút bảo trì cố định tính chung cho cả đợt và 2 phút mỗi lượt.
- Với n lượt, tổng công lần lượt là **8 × n** và **72 + 2 × n**. Mỗi lượt bù 6 phút công cố định nên 72 ÷ 6 = **12 lượt** thì hai cách bằng công.

| Số lượt            | Thủ công (phút công) | Tự động (phút công) |
| ------------------ | -------------------: | ------------------: |
| 10                 |                   80 |                  92 |
| **12 (bằng công)** |               **96** |              **96** |
| 20                 |                  160 |                 112 |

Ví dụ 20 lượt: 8 × 20 = 160; 60 + 12 + 2 × 20 = 112. Cách tự động ít hơn 48 phút công trong mô hình này, và chỉ bắt đầu ít hơn từ 13 lượt. Ngoài thực tế, phân biệt công của tester, thời gian máy chạy và thời gian chờ kết quả. Hãy kiểm lại số lượt dự kiến, công học, phân tích kết quả, độ tin cậy và việc khác nhóm phải hoãn. Điểm bằng công sẽ thay đổi nếu giả định đổi.

## Đọc bằng chứng trước khi đọc nhãn

Quy tắc phí B02 trong Project B: miễn phí nếu là thành viên **hoặc** tiền hàng từ 500.000 đ trở lên; còn lại 30.000 đ. **Assertion** (điều kiện mà phép kiểm tra được đặt để đánh giá) ở các ví dụ sau so mức phí đã đọc với số đã đặt. Các tình huống độc lập, đều là giả lập.

- **Có phép so và có sai lệch:** Khách không là thành viên, tiền hàng 499.000 đ. Phí hiển thị 0 đ, khác số 30.000 đ đã đặt và cũng khác mức theo B02. Phép so Fail; kiểm lại giỏ, bản chạy, ô phí và khả năng tái hiện. Sai lệch đó không chỉ ra nguyên nhân hay số tiền thực thu.
- **Chưa làm được bước cần kiểm:** Thiếu đơn thử ở Pending payment. Chưa hủy đơn và chưa so trạng thái với Cancelled, nên chưa có kết quả về chức năng hủy. Ghi điều cản trở và chỉ chạy lại khi có dữ liệu phù hợp.
- **Lúc Pass, lúc Fail:** Với cùng cấu hình TEST dự kiến, giỏ không thành viên đúng 500.000 đ và assertion chờ 0 đ, cả ba lần đều đến phép so: A1 đọc 0 đ (Pass), A2 đọc 30.000 đ (Fail), A3 đọc 0 đ (Pass). Có dấu hiệu **Flaky Test** (phép kiểm cho kết quả không nhất quán dù điều kiện có vẻ tương đương). Giữ cả ba lần, đối chiếu dữ liệu, môi trường, thời điểm đọc, phép kiểm và hành vi sản phẩm; lần Pass cuối không chứng minh đã sửa.
- **Chỉ các ca đã chạy đều Pass:** Bộ chỉ có khách thành viên với 499.000 đ và khách không là thành viên với đúng 500.000 đ; cả hai hiển thị 0 đ như mong đợi. Bộ không chạy giỏ khách thành viên đúng 500.000 đ và giỏ khách không là thành viên 499.000 đ. Bổ sung theo rủi ro, không suy rằng mọi tổ hợp hoặc mọi phần khác của checkout đã được kiểm.

## Tài liệu đọc thêm

- [ISTQB CTFL v4.0.1, §6.2: Lợi ích và rủi ro của tự động hóa kiểm thử](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=59).
- [ISTQB CT-TAS v1.0, §3.3: Chọn phạm vi phù hợp để tự động hóa](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CT-TAS_Syllabus_v1.0.pdf#page=26).
- [ISTQB CTAL-TAE v2.0, §6.1.2: Đọc kết quả kiểm thử tự động](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTAL-TAE_Syllabus_v2.0.pdf#page=40).
